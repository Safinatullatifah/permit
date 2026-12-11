import { NextRequest, NextResponse } from "next/server";
import { PermitStatus, Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import * as XLSX from "xlsx";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawStatus = searchParams.get("status")?.toUpperCase();
    const vendorId = searchParams.get("vendorId");
    const q = searchParams.get("q")?.trim();
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // Map "ARCHIVED" tab alias to PermitStatus.CLOSED and validate enum
    const mappedStatus = rawStatus === "ARCHIVED" ? "CLOSED" : rawStatus;
    const validStatuses: PermitStatus[] = ["OPEN", "CLOSED", "REJECTED", "PENDING"];

    // Build filter
    const whereClause: Prisma.PermitWhereInput = {};

    if (mappedStatus && mappedStatus !== "ALL") {
      if (validStatuses.includes(mappedStatus as PermitStatus)) {
        whereClause.status = mappedStatus as PermitStatus;
      } else {
        return NextResponse.json(
          { message: "Parameter status tidak valid" },
          { status: 400 }
        );
      }
    }

    if (session.user.role === "VENDOR" && session.user.vendorId) {
      whereClause.vendorId = session.user.vendorId;
    } else if (session.user.role === "USER") {
      whereClause.userId = session.user.id;
    } else if (session.user.role === "PIC") {
      whereClause.picId = session.user.id;
    } else if (session.user.role === "LP") {
      whereClause.poNumber = { not: null };
    } else if (vendorId) {
      whereClause.vendorId = vendorId;
    }

    if (q) {
      whereClause.OR = [
        { nomor: { contains: q, mode: "insensitive" } },
        { workName: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { vendor: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    if (startDate && endDate) {
      whereClause.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    // Fetch permits
    const permits = await prisma.permit.findMany({
      where: whereClause,
      include: {
        vendor: { select: { id: true, name: true } },
        user: { select: { id: true, full_name: true } },
        pic: { select: { id: true, full_name: true } },
        jsa: {
          include: {
            _count: { select: { tahapan: true } },
          },
        },
        pinjamEquipment: true,
        permitKhusus: true,
        members: {
          include: {
            quizResult: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform into flat rows for Excel
    const rows = permits.map((p, idx) => {
      const passedInductionCount = p.members.filter(
        (m) => m.quizResult?.isPassed
      ).length;

      return {
        No: idx + 1,
        "Nomor Permit": p.nomor,
        "Nama Pekerjaan": p.workName,
        "Kategori Risiko": p.isHighRisk ? "HIGH RISK" : "STANDAR",
        "Vendor Pelaksana": p.vendor.name,
        "Lokasi Kerja": p.location,
        "Tanggal Mulai": new Date(p.startDate).toLocaleDateString("id-ID"),
        "Tanggal Selesai": new Date(p.endDate).toLocaleDateString("id-ID"),
        "Pemohon (User)": p.user.full_name,
        "PIC Area": p.pic.full_name,
        "Dasar Dokumen": p.poNumber ? `PO: ${p.poNumber}` : `SPK: ${p.spkNumber || "-"}`,
        "Verifikasi PIC Awal":
          p.picVerified === true ? "DISETUJUI" : p.picVerified === false ? "DITOLAK" : "MENUNGGU",
        "Verifikasi LP / SPK": p.poNumber
          ? p.lpVerified === true
            ? "DISETUJUI"
            : p.lpVerified === false
            ? "DITOLAK"
            : "MENUNGGU"
          : p.userVerified === true
          ? "DISETUJUI"
          : p.userVerified === false
          ? "DITOLAK"
          : "MENUNGGU",
        "Approval SHE":
          p.status === "OPEN"
            ? "DISETUJUI (OPEN)"
            : p.status === "REJECTED"
            ? "DITOLAK"
            : "MENUNGGU",
        "Status Permit": p.status,
        "PIC Vendor Lapangan": p.picVendor || "-",
        "Tahapan JSA": p.jsa?._count.tahapan || 0,
        "Izin Khusus": p.permitKhusus.length > 0 ? `${p.permitKhusus.length} Izin Khusus` : "Standar",
        "Alat K3 Dipinjam": p.pinjamEquipment.length,
        "Total Pekerja": p.members.length,
        "Lulus Safety Induction": `${passedInductionCount} / ${p.members.length}`,
        "Tanggal Pengajuan": new Date(p.createdAt).toLocaleDateString("id-ID"),
      };
    });

    // Create Worksheet & Workbook (preserve headers even when empty)
    const PERMIT_HEADERS = [
      "No",
      "Nomor Permit",
      "Nama Pekerjaan",
      "Kategori Risiko",
      "Vendor Pelaksana",
      "Lokasi Kerja",
      "Tanggal Mulai",
      "Tanggal Selesai",
      "Pemohon (User)",
      "PIC Area",
      "Dasar Dokumen",
      "Verifikasi PIC Awal",
      "Verifikasi LP / SPK",
      "Approval SHE",
      "Status Permit",
      "PIC Vendor Lapangan",
      "Tahapan JSA",
      "Izin Khusus",
      "Alat K3 Dipinjam",
      "Total Pekerja",
      "Lulus Safety Induction",
      "Tanggal Pengajuan",
    ];
    const worksheet =
      rows.length > 0
        ? XLSX.utils.json_to_sheet(rows)
        : XLSX.utils.aoa_to_sheet([PERMIT_HEADERS]);

    // Auto-fit column widths
    const columnWidths = PERMIT_HEADERS.map((key) => {
      let maxLen = key.length;
      rows.forEach((r: Record<string, unknown>) => {
        const valStr = String(r[key] ?? "");
        if (valStr.length > maxLen) maxLen = valStr.length;
      });
      return { wch: Math.min(Math.max(maxLen + 2, 10), 45) };
    });
    worksheet["!cols"] = columnWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Permit e-WP");

    // Write to buffer
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    const nowStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const fileName = `Laporan_Permit_eWP_${nowStr}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (error) {
    console.error("GET /api/export/permits error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat mengekspor laporan permit" },
      { status: 500 }
    );
  }
}
