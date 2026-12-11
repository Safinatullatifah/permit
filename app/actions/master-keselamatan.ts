"use server"

import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"

const PATH = "/she/master-keselamatan"

// ==========================================
// 1. MASTER APD
// ==========================================
export async function getApds() {
  try {
    return await prisma.masterApd.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createApd(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama APD wajib diisi" }
  try {
    await prisma.masterApd.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Master APD berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan Master APD" }
  }
}

export async function updateApd(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama APD wajib diisi" }
  try {
    await prisma.masterApd.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Master APD berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui Master APD" }
  }
}

export async function deleteApd(id: string) {
  try {
    await prisma.masterApd.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Master APD berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus Master APD" }
  }
}

// ==========================================
// 2. MASTER CEK KESELAMATAN
// ==========================================
export async function getSafetyChecks() {
  try {
    return await prisma.masterSafetyCheck.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createSafetyCheck(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Item cek keselamatan wajib diisi" }
  try {
    await prisma.masterSafetyCheck.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Item cek keselamatan berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan cek keselamatan" }
  }
}

export async function updateSafetyCheck(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Item cek keselamatan wajib diisi" }
  try {
    await prisma.masterSafetyCheck.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Item cek keselamatan berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui cek keselamatan" }
  }
}

export async function deleteSafetyCheck(id: string) {
  try {
    await prisma.masterSafetyCheck.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Item cek keselamatan berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus cek keselamatan" }
  }
}

// ==========================================
// 3. MASTER BARANG PINJAM
// ==========================================
export async function getBorrowedItems() {
  try {
    return await prisma.masterBorrowedItem.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createBorrowedItem(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama barang pinjam wajib diisi" }
  try {
    await prisma.masterBorrowedItem.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Barang pinjam berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan barang pinjam" }
  }
}

export async function updateBorrowedItem(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama barang pinjam wajib diisi" }
  try {
    await prisma.masterBorrowedItem.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Barang pinjam berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui barang pinjam" }
  }
}

export async function deleteBorrowedItem(id: string) {
  try {
    await prisma.masterBorrowedItem.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Barang pinjam berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus barang pinjam" }
  }
}

// ==========================================
// 4. MASTER SAMBUNGAN ELEKTRIKAL
// ==========================================
export async function getElectricals() {
  try {
    return await prisma.masterElectrical.findMany({ orderBy: { created_at: "desc" } })
  } catch {
    return []
  }
}

export async function createElectrical(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama sambungan elektrikal wajib diisi" }
  try {
    await prisma.masterElectrical.create({ data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Sambungan elektrikal berhasil ditambahkan." }
  } catch {
    return { error: "Gagal menyimpan sambungan elektrikal" }
  }
}

export async function updateElectrical(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  if (!name) return { error: "Nama sambungan elektrikal wajib diisi" }
  try {
    await prisma.masterElectrical.update({ where: { id }, data: { name } })
    revalidatePath(PATH)
    return { success: true, message: "Sambungan elektrikal berhasil diperbarui." }
  } catch {
    return { error: "Gagal memperbarui sambungan elektrikal" }
  }
}

export async function deleteElectrical(id: string) {
  try {
    await prisma.masterElectrical.delete({ where: { id } })
    revalidatePath(PATH)
    return { success: true, message: "Sambungan elektrikal berhasil dihapus." }
  } catch {
    return { error: "Gagal menghapus sambungan elektrikal" }
  }
}
