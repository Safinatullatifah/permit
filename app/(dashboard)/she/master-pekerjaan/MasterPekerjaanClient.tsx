"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, Pencil, Plus, Trash2, X } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  createSpecialPermit,
  updateSpecialPermit,
  deleteSpecialPermit,
  createWorkType,
  updateWorkType,
  deleteWorkType,
  createSubWorkType,
  updateSubWorkType,
  deleteSubWorkType,
} from "@/app/actions/master-pekerjaan"

interface SimpleMaster {
  id: string
  name: string
}

interface SubWorkTypeItem {
  id: string
  name: string
  workTypeId: string
  workType: { id: string; name: string }
}

interface MasterPekerjaanClientProps {
  specialPermits: SimpleMaster[]
  workTypes: SimpleMaster[]
  subWorkTypes: SubWorkTypeItem[]
}

export default function MasterPekerjaanClient({
  specialPermits,
  workTypes,
  subWorkTypes,
}: MasterPekerjaanClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  // Section 1: Special Permit
  const [newSpName, setNewSpName] = useState("")
  const [editSpId, setEditSpId] = useState<string | null>(null)
  const [editSpName, setEditSpName] = useState("")

  // Section 2: Work Type
  const [newWtName, setNewWtName] = useState("")
  const [editWtId, setEditWtId] = useState<string | null>(null)
  const [editWtName, setEditWtName] = useState("")

  // Section 3: Sub Work Type
  const [newSubWorkTypeId, setNewSubWorkTypeId] = useState("")
  const [newSubName, setNewSubName] = useState("")
  const [editSubId, setEditSubId] = useState<string | null>(null)
  const [editSubName, setEditSubName] = useState("")
  const [editSubWorkTypeId, setEditSubWorkTypeId] = useState("")
  const [deleteDialog, setDeleteDialog] = useState<{
    title: string
    description: string
    onConfirm: () => void
  } | null>(null)

  const runAction = (
    fn: () => Promise<{ success?: boolean; message?: string; error?: string } | undefined>,
    onSuccess?: () => void
  ) => {
    startTransition(async () => {
      const res = await fn()
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Perubahan berhasil disimpan.")
        onSuccess?.()
        router.refresh()
      }
    })
  }

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Master Data: Pekerjaan &amp; Permit</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola daftar Permit Khusus, Jenis Pekerjaan, dan Sub-Jenis Pekerjaan.
        </p>
      </div>

      {/* SECTION 1: PERMIT KHUSUS */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-800">1. Permit Khusus</h2>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData()
              fd.append("name", newSpName.trim())
              runAction(() => createSpecialPermit(fd), () => setNewSpName(""))
            }}
            className="flex flex-col sm:flex-row gap-3 sm:items-end"
          >
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Tambah Permit Khusus <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newSpName}
                onChange={(e) => setNewSpName(e.target.value)}
                required
                placeholder="Contoh: Hot Work Permit (Pengelasan / Gerinda)"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan</span>
            </button>
          </form>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Nama Permit Khusus
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase w-40">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {specialPermits.map((item) => {
                  const isEditing = editSpId === item.id
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editSpName}
                            onChange={(e) => setEditSpName(e.target.value)}
                            placeholder="Nama permit khusus"
                            className="w-full max-w-md border border-gray-300 rounded-md px-2.5 py-1 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                          />
                        ) : (
                          item.name
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-sm">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => {
                                const fd = new FormData()
                                fd.append("name", editSpName.trim())
                                runAction(
                                  () => updateSpecialPermit(item.id, fd),
                                  () => setEditSpId(null)
                                )
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Simpan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditSpId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Batal</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditSpId(item.id)
                                setEditSpName(item.name)
                              }}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                setDeleteDialog({
                                  title: "Hapus Permit Khusus",
                                  description: `Yakin ingin menghapus permit khusus "${item.name}"?`,
                                  onConfirm: () => runAction(() => deleteSpecialPermit(item.id)),
                                })
                              }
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
                {specialPermits.length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-5 py-6 text-center text-sm text-gray-500">
                      Belum ada data permit khusus.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2: JENIS PEKERJAAN */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-800">2. Jenis Pekerjaan</h2>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData()
              fd.append("name", newWtName.trim())
              runAction(() => createWorkType(fd), () => setNewWtName(""))
            }}
            className="flex flex-col sm:flex-row gap-3 sm:items-end"
          >
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Tambah Jenis Pekerjaan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newWtName}
                onChange={(e) => setNewWtName(e.target.value)}
                required
                placeholder="Contoh: Pekerjaan Sipil, Mekanikal, Elektrikal"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan</span>
            </button>
          </form>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Nama Jenis Pekerjaan
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase w-40">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {workTypes.map((item) => {
                  const isEditing = editWtId === item.id
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editWtName}
                            onChange={(e) => setEditWtName(e.target.value)}
                            placeholder="Nama jenis pekerjaan"
                            className="w-full max-w-md border border-gray-300 rounded-md px-2.5 py-1 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                          />
                        ) : (
                          item.name
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-sm">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => {
                                const fd = new FormData()
                                fd.append("name", editWtName.trim())
                                runAction(
                                  () => updateWorkType(item.id, fd),
                                  () => setEditWtId(null)
                                )
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Simpan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditWtId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Batal</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditWtId(item.id)
                                setEditWtName(item.name)
                              }}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                setDeleteDialog({
                                  title: "Hapus Jenis Pekerjaan",
                                  description: `Yakin ingin menghapus jenis pekerjaan "${item.name}"?`,
                                  onConfirm: () => runAction(() => deleteWorkType(item.id)),
                                })
                              }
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
                {workTypes.length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-5 py-6 text-center text-sm text-gray-500">
                      Belum ada data jenis pekerjaan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: SUB-JENIS PEKERJAAN */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-800">3. Sub-Jenis Pekerjaan</h2>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const fd = new FormData()
              fd.append("workTypeId", newSubWorkTypeId)
              fd.append("name", newSubName.trim())
              runAction(() => createSubWorkType(fd), () => {
                setNewSubName("")
                setNewSubWorkTypeId("")
              })
            }}
            className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Pilih Induk (Jenis Pekerjaan) <span className="text-red-500">*</span>
              </label>
              <select
                value={newSubWorkTypeId}
                onChange={(e) => setNewSubWorkTypeId(e.target.value)}
                required
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm bg-white focus:ring-2 focus:ring-slate-900 outline-none"
              >
                <option value="">- Pilih Jenis Pekerjaan -</option>
                {workTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Nama Sub-Jenis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
                required
                placeholder="Contoh: Pengecoran Beton, Pengelasan Pipa"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-1.5 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Simpan</span>
            </button>
          </form>

          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Sub-Jenis
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                    Induk (Jenis Pekerjaan)
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase w-40">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {subWorkTypes.map((item) => {
                  const isEditing = editSubId === item.id
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3 text-sm font-medium text-gray-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editSubName}
                            onChange={(e) => setEditSubName(e.target.value)}
                            placeholder="Nama sub-jenis"
                            className="w-full border border-gray-300 rounded-md px-2.5 py-1 text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                          />
                        ) : (
                          item.name
                        )}
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-500">
                        {isEditing ? (
                          <select
                            value={editSubWorkTypeId}
                            onChange={(e) => setEditSubWorkTypeId(e.target.value)}
                            className="border border-gray-300 rounded-md px-2.5 py-1 text-xs bg-white focus:ring-2 focus:ring-slate-900 outline-none"
                          >
                            {workTypes.map((wt) => (
                              <option key={wt.id} value={wt.id}>
                                {wt.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                            {item.workType.name}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-sm">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() => {
                                const fd = new FormData()
                                fd.append("name", editSubName.trim())
                                fd.append("workTypeId", editSubWorkTypeId)
                                runAction(
                                  () => updateSubWorkType(item.id, fd),
                                  () => setEditSubId(null)
                                )
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 text-xs cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Simpan</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditSubId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Batal</span>
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditSubId(item.id)
                                setEditSubName(item.name)
                                setEditSubWorkTypeId(item.workTypeId)
                              }}
                              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              disabled={isPending}
                              onClick={() =>
                                setDeleteDialog({
                                  title: "Hapus Sub-Jenis Pekerjaan",
                                  description: `Yakin ingin menghapus sub-jenis "${item.name}"?`,
                                  onConfirm: () => runAction(() => deleteSubWorkType(item.id)),
                                })
                              }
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
                {subWorkTypes.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-6 text-center text-sm text-gray-500">
                      Belum ada data sub-jenis pekerjaan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteDialog)}
        onOpenChange={(open) => {
          if (!open) setDeleteDialog(null)
        }}
        title={deleteDialog?.title || "Konfirmasi Hapus"}
        description={deleteDialog?.description || ""}
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={() => deleteDialog?.onConfirm()}
      />
    </div>
  )
}
