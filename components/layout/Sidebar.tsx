"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname()

  // Menentukan menu berdasarkan role pengguna
  const getMenuLinks = () => {
    switch (role) {
      case "USER":
        return [
          { name: "Dashboard User", href: "/user" },
          { name: "Buat Permit", href: "/user/create" },
        ]
      case "VENDOR":
        return [{ name: "Portal Vendor", href: "/vendor" }]
      case "PIC":
        return [{ name: "Verifikasi Area", href: "/pic" }]
      case "LP":
        return [{ name: "Verifikasi Legal/PO", href: "/lp" }]
      case "SHE":
        return [
          { name: "Approval Akhir SHE", href: "/she" },
          { name: "Monitoring Pekerja", href: "/security/monitoring" },
          { name: "Master Departemen", href: "/she/master" },
          { name: "Master Pengguna", href: "/she/users" },
          { name: "Master Pekerjaan", href: "/she/master-pekerjaan" },
          { name: "Aspek Keselamatan", href: "/she/master-keselamatan" },
          { name: "Materi K3", href: "/she/materi" },
          { name: "Bank Soal Kuis K3", href: "/she/kuis" },
        ]
      case "SECURITY":
        return [
          { name: "Pos Gerbang (Scan QR)", href: "/security" },
          { name: "Monitoring Pekerja Aktif", href: "/security/monitoring" },
        ]
      default:
        return []
    }
  }

  const links = getMenuLinks()

  const isLinkActive = (href: string) => {
    if (href === "/she" || href === "/user" || href === "/security") {
      return pathname === href
    }
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 hidden md:flex flex-col shrink-0">
      <div className="h-16 flex items-center px-6 font-bold text-xl text-white border-b border-slate-800">
        e-WP System
      </div>
      <nav className="flex-1 py-4 px-3">
        <ul className="space-y-1">
          {links.map((link) => {
            const active = isLinkActive(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`flex items-center px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-slate-800 text-white font-semibold border-l-4 border-blue-500"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
