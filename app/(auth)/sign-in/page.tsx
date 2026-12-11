import { Suspense } from "react"
import { FileCheck2, HardHat, QrCode, ShieldCheck } from "lucide-react"
import SignInForm from "./SignInForm"

export default function SignInPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-gray-50">
      {/* Left Brand & Context Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-12 relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight block leading-none">
              e-WP System
            </span>
            <span className="text-xs text-slate-400">Electronic Work Permit</span>
          </div>
        </div>

        <div className="relative z-10 space-y-8 max-w-md">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-blue-300 border border-slate-700">
              Safety, Health &amp; Environment
            </span>
            <h1 className="text-3xl font-bold leading-tight tracking-tight">
              Manajemen Izin Kerja &amp; Keselamatan Industri Terpadu
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Digitalisasi penuh siklus izin kerja kontraktor, analisis bahaya JSA, induksi K3 online, hingga pengawasan gerbang pabrik secara real-time.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-blue-400">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Verifikasi Berjenjang PO &amp; SPK</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Persetujuan terstruktur antara User, PIC Area, LP, dan tim SHE.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-emerald-400">
                <HardHat className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">JSA &amp; Sertifikasi Induksi K3</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Kelengkapan APD, kuis K3 interaktif, dan penerbitan e-Certificate digital.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 text-amber-400">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Kontrol Gerbang &amp; Live Monitoring</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pemindaian QR Code presensi masuk/keluar oleh pos Security.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          &copy; {new Date().getFullYear()} e-WP System &bull; Industrial Safety Management
        </div>
      </div>

      {/* Right Login Card Panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-gray-900">e-WP System</span>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                Masuk ke Akun Anda
              </h2>
              <p className="text-sm text-gray-500">
                Silakan masukkan kredensial internal atau akun vendor untuk melanjutkan.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="text-sm text-center text-gray-500 py-6">
                  Memuat form login...
                </div>
              }
            >
              <SignInForm />
            </Suspense>
          </div>

          <p className="text-center text-xs text-gray-400">
            Hubungi Administrator SHE jika Anda mengalami kendala akses akun.
          </p>
        </div>
      </div>
    </div>
  )
}
