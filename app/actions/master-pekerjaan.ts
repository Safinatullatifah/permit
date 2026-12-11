"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

const PATH = "/she/master-pekerjaan"

// ==========================================
// 1. MASTER PERMIT KHUSUS
// ==========================================
export async function getSpecialPermits() {
  try {
    return await prisma.specialPermit.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createSpecialPermit(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama permit khusus wajib diisi" }
  try {
    await prisma.specialPermit.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Permit khusus berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan permit khusus" }
  }
}

export async function updateSpecialPermit(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama permit khusus wajib diisi" }
  try {
    await prisma.specialPermit.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Permit khusus berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui permit khusus" }
  }
}

export async function deleteSpecialPermit(id: string) {
  try {
    await prisma.specialPermit.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Permit khusus berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus permit khusus" }
  }
}

// ==========================================
// 2. MASTER JENIS PEKERJAAN
// ==========================================
export async function getWorkTypes() {
  try {
    return await prisma.workType.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createWorkType(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama jenis pekerjaan wajib diisi" }
  try {
    await prisma.workType.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Jenis pekerjaan berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan jenis pekerjaan" }
  }
}

export async function updateWorkType(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama jenis pekerjaan wajib diisi" }
  try {
    await prisma.workType.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Jenis pekerjaan berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui jenis pekerjaan" }
  }
}

export async function deleteWorkType(id: string) {
  try {
    await prisma.workType.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Jenis pekerjaan berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus jenis pekerjaan (mungkin masih memiliki sub-jenis)" }
  }
}

// ==========================================
// 3. MASTER SUB-JENIS PEKERJAAN
// ==========================================
export async function getSubWorkTypes() {
  try {
    return await prisma.subWorkType.findMany({
      include: { workType: true },
      orderBy: { created_at: "desc" },
    })
  } catch {
    return []
  }
}

export async function createSubWorkType(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const workTypeId = String(formData.get("workTypeId") ?? "").trim()

  if (!name || !workTypeId) return { error: "Semua kolom wajib diisi" }
  try {
    await prisma.subWorkType.create({
      data: {
        name,
        workType: { connect: { id: workTypeId } },
      },
    })
    revalidatePath(PATH)
    return { success: true, message: "Sub-jenis pekerjaan berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan sub-jenis pekerjaan" }
  }
}

export async function updateSubWorkType(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const workTypeId = String(formData.get("workTypeId") ?? "").trim()

  if (!name || !workTypeId) return { error: "Semua kolom wajib diisi" }
  try {
    await prisma.subWorkType.update({
      where: { id },
      data: {
        name,
        workTypeId,
      },
    })
    revalidatePath(PATH)
    return { success: true, message: "Sub-jenis pekerjaan berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui sub-jenis pekerjaan" }
  }
}

export async function deleteSubWorkType(id: string) {
  try {
    await prisma.subWorkType.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Sub-jenis pekerjaan berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus sub-jenis pekerjaan" }
  }
}
