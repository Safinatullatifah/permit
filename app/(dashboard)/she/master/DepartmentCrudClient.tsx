"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, Pencil, Plus, Trash2, X } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  createDepartment,
  deleteDepartment,
  updateDepartment,
} from "@/app/actions/department"

interface DepartmentItem {
  id: string
  name: string
  isActive: boolean
}

export default function DepartmentCrudClient({
  departments,
}: {
  departments: DepartmentItem[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editActive, setEditActive] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<DepartmentItem | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      toast.error("Nama departemen wajib diisi")
      return
    }
    const fd = new FormData()
    fd.append("name", newName.trim())

    startTransition(async () => {
      const res = await createDepartment(fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Departemen berhasil ditambahkan.")
        setNewName("")
        router.refresh()
      }
    })
  }

  const startEdit = (dept: DepartmentItem) => {
    setEditingId(dept.id)
    setEditName(dept.name)
    setEditActive(dept.isActive)
  }

  const handleUpdate = (id: string) => {
    if (!editName.trim()) {
      toast.error("Nama departemen wajib diisi")
      return
    }
    const fd = new FormData()
    fd.append("name", editName.trim())
    fd.append("isActive", String(editActive))

    startTransition(async () => {
      const res = await updateDepartment(id, fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Departemen berhasil diperbarui.")
        setEditingId(null)
        router.refresh()
      }
    })
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const target = deleteTarget
    startTransition(async () => {
      const res = await deleteDepartment(target.id)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Departemen berhasil dihapus.")
        router.refresh()
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Master Data: Departemen</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola daftar departemen internal pabrik (Tambah, Edit, Status, dan Hapus).
        </p>
      </div>

      {/* Form Tambah Departemen */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-base font-semibold mb-4 text-gray-800">Tambah Departemen Baru</h2>
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <label htmlFor="dept-name" className="block text-xs font-medium text-gray-700 mb-1.5">
              Nama Departemen <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="dept-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              placeholder="Contoh: Maintenance, Produksi, Warehouse"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Simpan</span>
          </button>
        </form>
      </div>

      {/* Tabel Daftar Departemen */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-16">
                No
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Nama Departemen
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-36">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider w-40">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {departments.map((dept, index) => {
              const isEditing = editingId === dept.id
              return (
                <tr key={dept.id} className="hover:bg-gray-50/70 transition">
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm text-gray-500">
                    {index + 1}
                  </td>
                  <td className="px-6 py-3.5 text-sm font-medium text-gray-900">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Nama departemen"
                        className="w-full max-w-sm border border-gray-300 rounded-md px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                      />
                    ) : (
                      dept.name
                    )}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm">
                    {isEditing ? (
                      <select
                        value={editActive ? "true" : "false"}
                        onChange={(e) => setEditActive(e.target.value === "true")}
                        className="border border-gray-300 rounded-md px-2 py-1 text-xs bg-white focus:ring-2 focus:ring-slate-900 outline-none"
                      >
                        <option value="true">Aktif</option>
                        <option value="false">Non-aktif</option>
                      </select>
                    ) : (
                      <span
                        className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          dept.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {dept.isActive ? "Aktif" : "Non-aktif"}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-right text-sm font-medium">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleUpdate(dept.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Simpan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Batal</span>
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(dept)}
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setDeleteTarget(dept)}
                          className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {departments.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-gray-500">
                  Belum ada data departemen. Silakan tambahkan pada form di atas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Hapus Departemen"
        description={`Yakin ingin menghapus departemen "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
