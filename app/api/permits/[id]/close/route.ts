import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { notifyUsers, notifyVendorUsers } from "@/lib/notifications"

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function POST(_req: Request, context: RouteContext) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "SHE") {
      return NextResponse.json(
        { error: "Hanya akun dengan role SHE yang berwenang menutup izin kerja" },
        { status: 403 }
      )
    }

    const { id } = await context.params
    const permit = await prisma.permit.findUnique({ where: { id } })
    if (!permit) {
      return NextResponse.json({ error: "Permit tidak ditemukan" }, { status: 404 })
    }

    if (permit.status !== "OPEN") {
      return NextResponse.json(
        { error: "Hanya permit berstatus OPEN yang dapat ditutup (CLOSED)" },
        { status: 400 }
      )
    }

    const updated = await prisma.permit.update({
      where: { id },
      data: { status: "CLOSED" },
    })

    await Promise.all([
      notifyUsers({
        userIds: [updated.userId, updated.picId],
        permitId: updated.id,
        title: `Permit ${updated.nomor} Ditutup (CLOSED)`,
        message: `Izin kerja "${updated.workName}" telah resmi ditutup dan diarsipkan oleh tim SHE.`,
        type: "INFO",
        link: "/user",
        excludeUserId: session.user.id,
      }),
      notifyVendorUsers({
        vendorId: updated.vendorId,
        permitId: updated.id,
        title: `Permit ${updated.nomor} Ditutup (CLOSED)`,
        message: `Izin kerja "${updated.workName}" telah resmi ditutup dan diarsipkan oleh tim SHE.`,
        type: "INFO",
        link: "/vendor",
        excludeUserId: session.user.id,
      }),
    ])

    return NextResponse.json({
      message: `Permit ${updated.nomor} berhasil ditutup dan diarsipkan (CLOSED).`,
      permit: updated,
    })
  } catch (error) {
    console.error("POST /api/permits/[id]/close error:", error)
    return NextResponse.json(
      { error: "Gagal menutup izin kerja" },
      { status: 500 }
    )
  }
}
