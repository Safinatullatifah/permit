"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

const PATH = "/she/master"

// CREATE: Tambah departemen baru
export async function createDepartment(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()

  if (!name) return { error: "Nama departemen wajib diisi" }

  try {
    await prisma.department.create({
      data: { name },
    })
    revalidatePath(PATH)
    return { success: true, message: "Departemen berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan departemen" }
  }
}

// READ: Ambil semua data departemen
export async function getDepartments() {
  try {
    return await prisma.department.findMany({
      orderBy: { createdAt: "desc" },
    })
  } catch {
    return []
  }
}

// UPDATE: Perbarui nama dan status departemen
export async function updateDepartment(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const isActiveRaw = formData.get("isActive")
  const isActive = isActiveRaw === null ? true : isActiveRaw === "true"

  if (!name) return { error: "Nama departemen wajib diisi" }

  try {
    await prisma.department.update({
      where: { id },
      data: { name, isActive },
    })
    revalidatePath(PATH)
    return { success: true, message: "Departemen berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui departemen" }
  }
}

// DELETE: Hapus departemen
export async function deleteDepartment(id: string) {
  try {
    await prisma.department.delete({
      where: { id },
    })
    revalidatePath(PATH)
    return { success: true, message: "Departemen berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus departemen (mungkin masih digunakan oleh user)" }
  }
}
