"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { toast } from "sonner"
import { Eye, EyeOff, Loader2, Lock, LogIn, User } from "lucide-react"

function getDefaultRouteByRole(role?: string): string {
  switch (role) {
    case "USER":
      return "/user"
    case "PIC":
      return "/pic"
    case "LP":
      return "/lp"
    case "VENDOR":
      return "/vendor"
    case "SECURITY":
      return "/security"
    case "SHE":
      return "/she"
    default:
      return "/user"
  }
}

export default function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [username, setUsername] = useState("admin_she")
  const [password, setPassword] = useState("password123")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const hasShownLogoutToast = useRef(false)

  useEffect(() => {
    if (searchParams.get("loggedOut") === "1" && !hasShownLogoutToast.current) {
      hasShownLogoutToast.current = true
      toast.success("Anda berhasil keluar dari sistem.", { id: "logout-success" })
      router.replace("/sign-in", { scroll: false })
    }
  }, [searchParams, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    setIsLoading(true)
    try {
      const result = await signIn("credentials", {
        username: username.trim(),
        password,
        redirect: false,
      })

      if (!result || result.error) {
        toast.error("Login gagal. Periksa kembali username dan password Anda.")
        return
      }

      const sessionRes = await fetch("/api/auth/session")
      const sessionData = await sessionRes.json().catch(() => null)
      const role = sessionData?.user?.role as string | undefined
      const targetRoute = getDefaultRouteByRole(role)

      toast.success(
        sessionData?.user?.name
          ? `Selamat datang, ${sessionData.user.name}!`
          : "Login berhasil! Mengalihkan ke dashboard..."
      )

      router.push(targetRoute)
      router.refresh()
    } catch {
      toast.error("Terjadi kesalahan jaringan saat mencoba masuk.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="username" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
          Username
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            name="username"
            id="username"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username Anda"
            className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-xs font-semibold text-gray-700 uppercase tracking-wide">
          Password
        </label>
        <div className="relative">
          <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password Anda"
            className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded cursor-pointer"
            aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white font-semibold text-sm py-2.5 px-4 rounded-xl hover:bg-slate-800 disabled:opacity-60 shadow-sm transition cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memproses...</span>
          </>
        ) : (
          <>
            <LogIn className="w-4 h-4" />
            <span>Masuk ke Sistem</span>
          </>
        )}
      </button>
    </form>
  )
}
