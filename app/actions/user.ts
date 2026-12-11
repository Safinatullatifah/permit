"use server"

import prisma from "@/lib/prisma"
import { Prisma, Role } from "@prisma/client"
import { revalidatePath } from "next/cache"
import bcrypt from "bcryptjs"

const PATH = "/she/users"

// CREATE: Tambah User (Internal, Pengawas, PIC, dll)
export async function createUser(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  const fullName = String(formData.get("fullName") ?? "").trim()
  const role = formData.get("role") as Role
  const departmentId = String(formData.get("departmentId") ?? "").trim()

  if (!username || !password || !fullName || !role) {
    return { error: "Username, password, nama lengkap, dan role wajib diisi" }
  }

  try {
    const hashedPassword = bcrypt.hashSync(password, 10)
    const userData: Prisma.UserUncheckedCreateInput = {
      username,
      password: hashedPassword,
      full_name: fullName,
      role,
    }

    if (departmentId) {
      userData.departmentId = departmentId
    }

    await prisma.user.create({
      data: userData,
    })

    revalidatePath(PATH)
    return { success: true, message: `Pengguna "${username}" berhasil ditambahkan.` }
  } catch {
    return { error: "Gagal menyimpan user. Username mungkin sudah digunakan." }
  }
}

// READ: Ambil semua data User beserta relasi Departemennya
export async function getUsers() {
  try {
    return await prisma.user.findMany({
      include: { department: true },
      orderBy: { created_at: "desc" },
    })
  } catch {
    return []
  }
}

// UPDATE: Perbarui data pengguna (password opsional jika tidak diubah)
export async function updateUser(id: string, formData: FormData) {
  const username = String(formData.get("username") ?? "").trim()
  const password = String(formData.get("password") ?? "").trim()
  const fullName = String(formData.get("fullName") ?? "").trim()
  const role = formData.get("role") as Role
  const departmentId = String(formData.get("departmentId") ?? "").trim()

  if (!username || !fullName || !role) {
    return { error: "Username, nama lengkap, dan role wajib diisi" }
  }

  try {
    const updateData: Prisma.UserUncheckedUpdateInput = {
      username,
      full_name: fullName,
      role,
      departmentId: departmentId || null,
    }

    if (password) {
      updateData.password = bcrypt.hashSync(password, 10)
    }

    await prisma.user.update({
      where: { id },
      data: updateData,
    })

    revalidatePath(PATH)
    return { success: true, message: `Data pengguna "${username}" berhasil diperbarui.` }
  } catch {
    return { error: "Gagal memperbarui user. Username mungkin sudah digunakan." }
  }
}

// DELETE: Hapus User
export async function deleteUser(id: string) {
  try {
    await prisma.user.delete({
      where: { id },
    })
    revalidatePath(PATH)
    return { success: true, message: "Pengguna berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus user (mungkin masih terkait dengan data permit)" }
  }
}
