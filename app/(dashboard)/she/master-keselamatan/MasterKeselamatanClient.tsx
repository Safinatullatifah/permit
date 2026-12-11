"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, Pencil, Plus, Trash2, X } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  createApd,
  updateApd,
  deleteApd,
  createSafetyCheck,
  updateSafetyCheck,
  deleteSafetyCheck,
  createBorrowedItem,
  updateBorrowedItem,
  deleteBorrowedItem,
  createElectrical,
  updateElectrical,
  deleteElectrical,
} from "@/app/actions/master-keselamatan"

interface SafetyItem {
  id: string
  name: string
}

type ActionResult = Promise<{ success?: boolean; message?: string; error?: string } | undefined>

interface SafetyCategoryCardProps {
  title: string
  data: SafetyItem[]
  placeholder: string
  onCreate: (fd: FormData) => ActionResult
  onUpdate: (id: string, fd: FormData) => ActionResult
  onDelete: (id: string) => ActionResult
}

function SafetyCategoryCard({
  title,
  data,
  placeholder,
  onCreate,
  onUpdate,
  onDelete,
}: SafetyCategoryCardProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [newName, setNewName] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<SafetyItem | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      toast.error("Nama item wajib diisi")
      return
    }
    const fd = new FormData()
    fd.append("name", newName.trim())

    startTransition(async () => {
      const res = await onCreate(fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Item berhasil ditambahkan.")
        setNewName("")
        router.refresh()
      }
    })
  }

  const handleUpdate = (id: string) => {
    if (!editName.trim()) {
      toast.error("Nama item wajib diisi")
      return
    }
    const fd = new FormData()
    fd.append("name", editName.trim())

    startTransition(async () => {
      const res = await onUpdate(id, fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Item berhasil diperbarui.")
        setEditingId(null)
        router.refresh()
      }
    })
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const target = deleteTarget
    startTransition(async () => {
      const res = await onDelete(target.id)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Item berhasil dihapus.")
        router.refresh()
      }
    })
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col h-full">
      <h2 className="text-base font-semibold text-gray-800 border-b border-gray-200 pb-2.5 mb-4">
        {title}
      </h2>

      <form onSubmit={handleCreate} className="flex gap-2 mb-4">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
          placeholder={placeholder}
          className="flex-1 border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-1 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-sm font-medium cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Simpan</span>
        </button>
      </form>

      <div className="overflow-y-auto flex-1 max-h-72 border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">
                Item
              </th>
              <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase w-36">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {data.map((item) => {
              const isEditing = editingId === item.id
              return (
                <tr key={item.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-2.5 text-sm text-gray-900">
                    {isEditing ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Nama item"
                        className="w-full border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right text-sm whitespace-nowrap">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleUpdate(item.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 text-xs cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Simpan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id)
                            setEditName(item.name)
                          }}
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
            {data.length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-xs text-gray-500">
                  Belum ada data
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
        title="Hapus Item"
        description={`Yakin ingin menghapus "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default function MasterKeselamatanClient({
  apds,
  safetyChecks,
  borrowedItems,
  electricals,
}: {
  apds: SafetyItem[]
  safetyChecks: SafetyItem[]
  borrowedItems: SafetyItem[]
  electricals: SafetyItem[]
}) {
  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Master Data: Aspek Keselamatan</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola katalog APD wajib, item cek keselamatan, barang pinjam K3, dan sambungan elektrikal.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SafetyCategoryCard
          title="1. Master APD"
          data={apds}
          placeholder="Contoh: Helm Safety, Full Body Harness"
          onCreate={createApd}
          onUpdate={updateApd}
          onDelete={deleteApd}
        />
        <SafetyCategoryCard
          title="2. Cek Keselamatan"
          data={safetyChecks}
          placeholder="Contoh: Cek Gas Beracun (O2 & LEL)"
          onCreate={createSafetyCheck}
          onUpdate={updateSafetyCheck}
          onDelete={deleteSafetyCheck}
        />
        <SafetyCategoryCard
          title="3. Barang Pinjam"
          data={borrowedItems}
          placeholder="Contoh: Blower Ventilasi, Tripod Rescue"
          onCreate={createBorrowedItem}
          onUpdate={updateBorrowedItem}
          onDelete={deleteBorrowedItem}
        />
        <SafetyCategoryCard
          title="4. Sambungan Elektrikal"
          data={electricals}
          placeholder="Contoh: Stop Kontak Industri 3-Phase"
          onCreate={createElectrical}
          onUpdate={updateElectrical}
          onDelete={deleteElectrical}
        />
      </div>
    </div>
  )
}
