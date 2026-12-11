"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Pencil, Search, Trash2, UserPlus, Users, X } from "lucide-react"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { createUser, deleteUser, updateUser } from "@/app/actions/user"

interface DepartmentOption {
  id: string
  name: string
}

interface UserItem {
  id: string
  username: string
  full_name: string
  role: string
  departmentId: string | null
  department: { id: string; name: string } | null
}

const ROLE_OPTIONS = [
  { value: "USER", label: "USER — Pemohon Internal" },
  { value: "PIC", label: "PIC — Verifikator Area" },
  { value: "SHE", label: "SHE — Tim K3 / Pengawas" },
  { value: "LP", label: "LP — Legal & Procurement" },
  { value: "SECURITY", label: "SECURITY — Petugas Gerbang" },
  { value: "VENDOR", label: "VENDOR — Kontraktor" },
]

function getRoleBadgeClass(role: string) {
  switch (role) {
    case "SHE":
      return "bg-rose-100 text-rose-800 border-rose-200"
    case "PIC":
      return "bg-blue-100 text-blue-800 border-blue-200"
    case "LP":
      return "bg-amber-100 text-amber-800 border-amber-200"
    case "SECURITY":
      return "bg-purple-100 text-purple-800 border-purple-200"
    case "VENDOR":
      return "bg-emerald-100 text-emerald-800 border-emerald-200"
    default:
      return "bg-slate-100 text-slate-800 border-slate-200"
  }
}

export default function UserCrudClient({
  users,
  departments,
}: {
  users: UserItem[]
  departments: DepartmentOption[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  // Create form state
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState("USER")
  const [departmentId, setDepartmentId] = useState("")

  // Filter state
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("ALL")

  // Edit modal state
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [editUsername, setEditUsername] = useState("")
  const [editPassword, setEditPassword] = useState("")
  const [editFullName, setEditFullName] = useState("")
  const [editRole, setEditRole] = useState("USER")
  const [editDepartmentId, setEditDepartmentId] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password || !fullName.trim()) {
      toast.error("Username, password, dan nama lengkap wajib diisi")
      return
    }

    const fd = new FormData()
    fd.append("username", username.trim())
    fd.append("password", password)
    fd.append("fullName", fullName.trim())
    fd.append("role", role)
    fd.append("departmentId", departmentId)

    startTransition(async () => {
      const res = await createUser(fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Pengguna berhasil ditambahkan.")
        setUsername("")
        setPassword("")
        setFullName("")
        setRole("USER")
        setDepartmentId("")
        router.refresh()
      }
    })
  }

  const openEditModal = (user: UserItem) => {
    setEditingUser(user)
    setEditUsername(user.username)
    setEditPassword("")
    setEditFullName(user.full_name)
    setEditRole(user.role)
    setEditDepartmentId(user.departmentId || "")
  }

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    if (!editUsername.trim() || !editFullName.trim()) {
      toast.error("Username dan nama lengkap wajib diisi")
      return
    }

    const fd = new FormData()
    fd.append("username", editUsername.trim())
    fd.append("password", editPassword)
    fd.append("fullName", editFullName.trim())
    fd.append("role", editRole)
    fd.append("departmentId", editDepartmentId)

    startTransition(async () => {
      const res = await updateUser(editingUser.id, fd)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Data pengguna berhasil diperbarui.")
        setEditingUser(null)
        router.refresh()
      }
    })
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    const target = deleteTarget
    startTransition(async () => {
      const res = await deleteUser(target.id)
      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success(res?.message || "Pengguna berhasil dihapus.")
        router.refresh()
      }
    })
  }

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.full_name.toLowerCase().includes(q) ||
      (u.department?.name.toLowerCase().includes(q) ?? false)
    return matchesRole && matchesSearch
  })

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Master Data: Pengguna Sistem</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola akun pengguna internal, PIC Area, Pengawas K3, LP, Security, dan Vendor.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold w-fit">
          <Users className="w-4 h-4" />
          <span>Total: {users.length} Pengguna</span>
        </div>
      </div>

      {/* Form Tambah User */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-100">
          <UserPlus className="w-5 h-5 text-slate-800" />
          <h2 className="text-base font-semibold text-gray-800">
            Tambah Pengguna Baru
          </h2>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="create-username" className="block text-xs font-medium text-gray-700 mb-1.5">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                id="create-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: budi_santoso"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="create-password" className="block text-xs font-medium text-gray-700 mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                id="create-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password awal (min. 6 karakter)"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="create-fullname" className="block text-xs font-medium text-gray-700 mb-1.5">
                Nama Lengkap <span className="text-red-500">*</span>
              </label>
              <input
                id="create-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
              />
            </div>

            <div>
              <label htmlFor="create-role" className="block text-xs font-medium text-gray-700 mb-1.5">
                Role / Peran <span className="text-red-500">*</span>
              </label>
              <select
                id="create-role"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm bg-white focus:ring-2 focus:ring-slate-900 outline-none transition"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="create-dept" className="block text-xs font-medium text-gray-700 mb-1.5">
                Departemen
              </label>
              <select
                id="create-dept"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm bg-white focus:ring-2 focus:ring-slate-900 outline-none transition"
              >
                <option value="">- Pilih Departemen (Opsional) -</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isPending}
                className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition text-sm font-medium cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isPending ? "Menyimpan..." : "Simpan Pengguna"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Filter & Tabel Daftar Pengguna */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-gray-50/50">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari username, nama, atau departemen..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-slate-900 outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="role-filter" className="text-xs font-medium text-gray-600">
              Filter Role:
            </label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-xs font-medium bg-white focus:ring-2 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">Semua Role ({users.length})</option>
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Nama Lengkap
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Departemen
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/70 transition">
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm font-mono font-medium text-gray-900">
                    {user.username}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm text-gray-700 font-medium">
                    {user.full_name}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRoleBadgeClass(
                        user.role
                      )}`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-sm text-gray-500">
                    {user.department?.name || "-"}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-right text-sm font-medium">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setDeleteTarget(user)}
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">
                    Tidak ada data pengguna yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit User */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-slate-50">
              <div>
                <h3 className="text-base font-semibold text-gray-900">Edit Data Pengguna</h3>
                <p className="text-xs text-gray-500 mt-0.5">{editingUser.username}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Contoh: budi_santoso"
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                  Password Baru <span className="text-gray-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Kosongkan jika tidak ingin mengubah password"
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Role / Peran <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm bg-white focus:ring-2 focus:ring-slate-900 outline-none"
                  >
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Departemen
                  </label>
                  <select
                    value={editDepartmentId}
                    onChange={(e) => setEditDepartmentId(e.target.value)}
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm bg-white focus:ring-2 focus:ring-slate-900 outline-none"
                  >
                    <option value="">- Tanpa Departemen -</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                >
                  {isPending ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Hapus Pengguna"
        description={`Yakin ingin menghapus pengguna "${deleteTarget?.full_name}" (${deleteTarget?.username})? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
