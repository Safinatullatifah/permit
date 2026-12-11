import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { verifyPermitSchema } from "@/lib/validations/permit"
import { notifyRoles, notifyUsers, notifyVendorUsers } from "@/lib/notifications"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(req: Request, context: RouteContext) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await context.params
    const body = await req.json()
    const parsed = verifyPermitSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Payload verifikasi tidak valid" },
        { status: 400 }
      )
    }

    const permit = await prisma.permit.findUnique({
      where: { id },
      include: { jsa: { select: { id: true } } },
    })
    if (!permit) {
      return NextResponse.json({ error: "Permit tidak ditemukan" }, { status: 404 })
    }

    const { action, decision, remark } = parsed.data
    const cleanRemark = remark?.trim() || null

    if (action === "verify-pic-initial") {
      if (session.user.role !== "PIC") {
        return NextResponse.json(
          { error: "Hanya akun dengan role PIC yang dapat melakukan verifikasi awal" },
          { status: 403 }
        )
      }

      if (permit.picId !== session.user.id) {
        return NextResponse.json(
          { error: "Anda bukan PIC Area yang ditugaskan untuk permit ini" },
          { status: 403 }
        )
      }

      if (permit.status !== "PENDING" || permit.picVerified !== null) {
        return NextResponse.json(
          { error: "Permit ini sudah melewati tahap verifikasi awal PIC" },
          { status: 400 }
        )
      }

      const isApproved = decision === "approve"
      const updated = await prisma.permit.update({
        where: { id },
        data: {
          picVerified: isApproved,
          picVerifiedAt: new Date(),
          remarkPic: cleanRemark,
          ...(isApproved ? {} : { status: "REJECTED" }),
        },
        include: {
          vendor: { select: { id: true, name: true } },
          pic: { select: { id: true, full_name: true } },
        },
      })

      if (isApproved) {
        await Promise.all([
          notifyVendorUsers({
            vendorId: updated.vendorId,
            permitId: updated.id,
            title: `Permit ${updated.nomor} Disetujui PIC`,
            message: `${updated.workName} lolos verifikasi awal PIC. Silakan lengkapi JSA, APD, dan daftar pekerja.`,
            type: "PERMIT_VERIFIED",
            link: "/vendor",
            excludeUserId: session.user.id,
          }),
          notifyUsers({
            userIds: [updated.userId],
            permitId: updated.id,
            title: `Verifikasi Awal PIC Disetujui (${updated.nomor})`,
            message: `PIC Area telah menyetujui kesiapan lokasi untuk ${updated.workName}.`,
            type: "PERMIT_VERIFIED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
        ])
      } else {
        await Promise.all([
          notifyUsers({
            userIds: [updated.userId],
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak PIC`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada verifikasi awal PIC.`,
            type: "PERMIT_REJECTED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
          notifyVendorUsers({
            vendorId: updated.vendorId,
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak PIC`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada verifikasi awal PIC.`,
            type: "PERMIT_REJECTED",
            link: "/vendor",
            excludeUserId: session.user.id,
          }),
        ])
      }

      return NextResponse.json({
        message: isApproved
          ? "Verifikasi awal PIC disetujui. Vendor dapat mulai melengkapi berkas."
          : "Permohonan permit ditolak pada tahap verifikasi awal PIC.",
        permit: updated,
      })
    }

    if (action === "verify-lp") {
      if (session.user.role !== "LP") {
        return NextResponse.json(
          { error: "Hanya akun dengan role LP yang dapat melakukan verifikasi aspek legal/PO" },
          { status: 403 }
        )
      }

      if (!permit.poNumber) {
        return NextResponse.json(
          { error: "Permit ini tidak memiliki Nomor PO (alur verifikasi LP hanya untuk permit berbasis PO)" },
          { status: 400 }
        )
      }

      if (permit.picVerified !== true) {
        return NextResponse.json(
          { error: "Permit ini belum disetujui pada tahap verifikasi awal PIC" },
          { status: 400 }
        )
      }

      if (permit.status !== "PENDING" || permit.lpVerified !== null) {
        return NextResponse.json(
          { error: "Permit ini sudah diverifikasi oleh LP atau tidak berstatus PENDING" },
          { status: 400 }
        )
      }

      if (decision === "approve" && !permit.jsa) {
        return NextResponse.json(
          { error: "Vendor belum melengkapi dokumen JSA untuk permit ini" },
          { status: 400 }
        )
      }

      const isApproved = decision === "approve"
      const updated = await prisma.permit.update({
        where: { id },
        data: {
          lpVerified: isApproved,
          lpVerifiedAt: new Date(),
          remarkLp: cleanRemark,
          ...(isApproved ? {} : { status: "REJECTED" }),
        },
        include: {
          vendor: { select: { id: true, name: true } },
          pic: { select: { id: true, full_name: true } },
          user: { select: { id: true, full_name: true } },
        },
      })

      if (isApproved) {
        await Promise.all([
          notifyRoles({
            roles: ["SHE"],
            permitId: updated.id,
            title: `Permit ${updated.nomor} Menunggu Approval SHE`,
            message: `Aspek PO untuk ${updated.workName} telah diverifikasi oleh LP. Siap untuk review SHE.`,
            type: "PERMIT_VERIFIED",
            link: "/she",
            excludeUserId: session.user.id,
          }),
          notifyUsers({
            userIds: [updated.userId],
            permitId: updated.id,
            title: `Verifikasi LP Disetujui (${updated.nomor})`,
            message: `LP telah menyetujui aspek PO untuk ${updated.workName}.`,
            type: "PERMIT_VERIFIED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
        ])
      } else {
        await Promise.all([
          notifyUsers({
            userIds: [updated.userId, updated.picId],
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak LP`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada tahap verifikasi PO oleh LP.`,
            type: "PERMIT_REJECTED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
          notifyVendorUsers({
            vendorId: updated.vendorId,
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak LP`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada tahap verifikasi PO oleh LP.`,
            type: "PERMIT_REJECTED",
            link: "/vendor",
            excludeUserId: session.user.id,
          }),
        ])
      }

      return NextResponse.json({
        message: isApproved
          ? "Verifikasi aspek PO oleh LP berhasil disetujui. Berkas diteruskan ke tahap persetujuan SHE."
          : "Permohonan permit ditolak pada tahap verifikasi aspek legal & PO oleh LP.",
        permit: updated,
      })
    }

    if (action === "verify-user") {
      if (session.user.role !== "PIC") {
        return NextResponse.json(
          { error: "Hanya akun dengan role PIC yang dapat melakukan verifikasi teknis SPK" },
          { status: 403 }
        )
      }

      if (permit.picId !== session.user.id) {
        return NextResponse.json(
          { error: "Anda bukan PIC Area yang ditugaskan untuk permit ini" },
          { status: 403 }
        )
      }

      if (permit.poNumber) {
        return NextResponse.json(
          { error: "Permit ini berbasis PO (alur verifikasi tahap kedua dilakukan oleh LP)" },
          { status: 400 }
        )
      }

      if (permit.picVerified !== true) {
        return NextResponse.json(
          { error: "Permit ini belum disetujui pada tahap verifikasi awal PIC" },
          { status: 400 }
        )
      }

      if (permit.status !== "PENDING" || permit.userVerified !== null) {
        return NextResponse.json(
          { error: "Permit ini sudah diverifikasi akhir oleh PIC atau tidak berstatus PENDING" },
          { status: 400 }
        )
      }

      if (decision === "approve" && !permit.jsa) {
        return NextResponse.json(
          { error: "Vendor belum melengkapi dokumen JSA untuk permit ini" },
          { status: 400 }
        )
      }

      const isApproved = decision === "approve"
      const updated = await prisma.permit.update({
        where: { id },
        data: {
          userVerified: isApproved,
          userVerifiedAt: new Date(),
          remarkUser: cleanRemark,
          ...(isApproved ? {} : { status: "REJECTED" }),
        },
        include: {
          vendor: { select: { id: true, name: true } },
          pic: { select: { id: true, full_name: true } },
          user: { select: { id: true, full_name: true } },
        },
      })

      if (isApproved) {
        await Promise.all([
          notifyRoles({
            roles: ["SHE"],
            permitId: updated.id,
            title: `Permit ${updated.nomor} Menunggu Approval SHE`,
            message: `Verifikasi teknis SPK untuk ${updated.workName} telah disetujui PIC. Siap untuk review SHE.`,
            type: "PERMIT_VERIFIED",
            link: "/she",
            excludeUserId: session.user.id,
          }),
          notifyUsers({
            userIds: [updated.userId],
            permitId: updated.id,
            title: `Verifikasi Teknis PIC Disetujui (${updated.nomor})`,
            message: `PIC telah menyetujui verifikasi teknis SPK untuk ${updated.workName}.`,
            type: "PERMIT_VERIFIED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
        ])
      } else {
        await Promise.all([
          notifyUsers({
            userIds: [updated.userId],
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak PIC`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada verifikasi teknis SPK oleh PIC.`,
            type: "PERMIT_REJECTED",
            link: "/user",
            excludeUserId: session.user.id,
          }),
          notifyVendorUsers({
            vendorId: updated.vendorId,
            permitId: updated.id,
            title: `Permit ${updated.nomor} Ditolak PIC`,
            message: cleanRemark
              ? `Alasan: ${cleanRemark}`
              : `Permohonan ${updated.workName} ditolak pada verifikasi teknis SPK oleh PIC.`,
            type: "PERMIT_REJECTED",
            link: "/vendor",
            excludeUserId: session.user.id,
          }),
        ])
      }

      return NextResponse.json({
        message: isApproved
          ? "Verifikasi teknis akhir (SPK) oleh PIC disetujui. Berkas diteruskan ke tahap persetujuan SHE."
          : "Permohonan permit tipe SPK ditolak pada tahap verifikasi teknis akhir oleh PIC.",
        permit: updated,
      })
    }

    if (action === "verify-she") {
      if (session.user.role !== "SHE") {
        return NextResponse.json(
          { error: "Hanya akun dengan role SHE yang berwenang melakukan persetujuan akhir permit" },
          { status: 403 }
        )
      }

      if (permit.status !== "PENDING") {
        return NextResponse.json(
          { error: "Permit ini tidak dalam status PENDING untuk diverifikasi" },
          { status: 400 }
        )
      }

      // Verifikasi kelengkapan prasyarat alur verifikasi
      if (permit.poNumber) {
        if (permit.picVerified !== true || permit.lpVerified !== true) {
          return NextResponse.json(
            { error: "Permit alur PO harus disetujui terlebih dahulu oleh PIC dan LP sebelum persetujuan SHE" },
            { status: 400 }
          )
        }
      } else {
        if (permit.picVerified !== true || permit.userVerified !== true) {
          return NextResponse.json(
            { error: "Permit alur SPK harus lolos verifikasi awal dan verifikasi teknis PIC sebelum persetujuan SHE" },
            { status: 400 }
          )
        }
      }

      const isApproved = decision === "approve"
      const isHighRiskDecision = isApproved ? Boolean(parsed.data.isHighRisk) : permit.isHighRisk

      const updated = await prisma.permit.update({
        where: { id },
        data: {
          status: isApproved ? "OPEN" : "REJECTED",
          isHighRisk: isHighRiskDecision,
          sheVerifiedAt: new Date(),
          remarkShe: cleanRemark,
        },
        include: {
          vendor: { select: { id: true, name: true } },
          pic: { select: { id: true, full_name: true } },
          user: { select: { id: true, full_name: true } },
        },
      })

      const notifType = isApproved ? "PERMIT_APPROVED" : "PERMIT_REJECTED"
      const sheTitle = isApproved
        ? `Permit ${updated.nomor} Disetujui SHE (OPEN)`
        : `Permit ${updated.nomor} Ditolak SHE`
      const sheMessage = isApproved
        ? `${updated.workName} telah disetujui penuh oleh SHE (${
            isHighRiskDecision ? "Risiko Tinggi" : "Risiko Standar"
          }). Pekerja dapat mengikuti Safety Induction.`
        : cleanRemark
        ? `Alasan penolakan SHE: ${cleanRemark}`
        : `Permohonan ${updated.workName} ditolak oleh tim SHE.`

      await Promise.all([
        notifyUsers({
          userIds: [updated.userId],
          permitId: updated.id,
          title: sheTitle,
          message: sheMessage,
          type: notifType,
          link: "/user",
          excludeUserId: session.user.id,
        }),
        notifyUsers({
          userIds: [updated.picId],
          permitId: updated.id,
          title: sheTitle,
          message: sheMessage,
          type: notifType,
          link: "/pic",
          excludeUserId: session.user.id,
        }),
        notifyVendorUsers({
          vendorId: updated.vendorId,
          permitId: updated.id,
          title: sheTitle,
          message: sheMessage,
          type: notifType,
          link: "/vendor",
          excludeUserId: session.user.id,
        }),
      ])

      return NextResponse.json({
        message: isApproved
          ? `Permit berhasil disetujui penuh oleh SHE (Status: OPEN). Kategori: ${
              isHighRiskDecision ? "Risiko Tinggi (High Risk)" : "Risiko Standar"
            }. Izin kerja siap diberlakukan.`
          : "Permohonan permit kerja ditolak oleh SHE.",
        permit: updated,
      })
    }

    return NextResponse.json({ error: "Aksi verifikasi tidak dikenali" }, { status: 400 })
  } catch (error) {
    console.error("POST /api/permits/[id]/verify error:", error)
    return NextResponse.json(
      { error: "Gagal memproses verifikasi permit" },
      { status: 500 }
    )
  }
}
