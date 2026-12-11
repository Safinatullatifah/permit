import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-8 shadow-sm text-center space-y-4">
        <div className="text-4xl font-bold text-slate-900">404</div>
        <h1 className="text-lg font-semibold text-gray-900">
          Halaman Tidak Ditemukan
        </h1>
        <p className="text-sm text-gray-500">
          Halaman atau data izin kerja yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <Link
          href="/sign-in"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
        >
          Kembali ke Halaman Utama
        </Link>
      </div>
    </div>
  )
}
