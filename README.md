# Electronic Work Permit (e-WP)

Sistem Manajemen Izin Kerja Elektronik & Keselamatan Industri Terpadu berbasis **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM v6**, dan **PostgreSQL**.

## Tech Stack

- **Framework**: Next.js 15.5 (App Router, Server Components, Route Handlers, Server Actions)
- **Bahasa**: TypeScript 5
- **Database & ORM**: PostgreSQL + Prisma ORM v6 (`prisma/schema.prisma`)
- **Autentikasi**: NextAuth v5 (`lib/auth.ts`) + Middleware proteksi rute (`middleware.ts`)
- **Validasi**: Zod (`lib/validations/*`) & React Hook Form
- **UI & Styling**: Tailwind CSS v4, Lucide Icons, Radix/Base UI primitives
- **QR & Export**: `qrcode`, `html5-qrcode`, `xlsx`
- **Testing**: Node Test Runner + `tsx` (`tests/*.test.ts`)

## Struktur Proyek

```text
app/
├── (auth)/sign-in/           # Halaman login terpusat
├── (dashboard)/
│   ├── user/                 # Dashboard Pemohon Internal & Buat Permit
│   ├── pic/                  # Verifikasi Awal & Verifikasi Teknis SPK oleh PIC Area
│   ├── vendor/               # Portal Vendor (JSA, Izin Khusus, APD, Alat, Pekerja)
│   ├── lp/                   # Verifikasi Aspek Legal / PO oleh LP
│   ├── she/                  # Approval Akhir SHE, Master Data, Materi & Kuis K3
│   ├── security/             # Pos Security (Scan QR Check-In/Out & Live Monitoring)
│   └── permits/[id]/chat/    # Ruang Obrolan Interaktif per Permit
├── induction/[permitId]/[memberId]/  # Portal Publik Safety Induction & Kuis K3 Pekerja
├── verify-certificate/[certNumber]/  # Halaman Publik Verifikasi e-Certificate K3
└── api/                      # REST Route Handlers (permits, verify, jsa, chat, notifications, export, security)
```

## Setup & Instalasi

1. **Install dependensi**:
   ```bash
   npm install
   ```

2. **Konfigurasi Environment (`.env`)**:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
   AUTH_SECRET="your-random-secret"
   ```

3. **Push Skema Database & Seed Data Awal**:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **Jalankan Server Development**:
   ```bash
   npm run dev
   ```

## Akun Login Bawaan (Seeder)

Semua akun hasil `npx prisma db seed` menggunakan password **`password123`**:

| Role | Username | Keterangan |
| :--- | :--- | :--- |
| `SHE` | `admin_she` | Administrator SHE |
| `SHE` | `pengawas_k3` | Agus Wijaya (Pengawas Kerja) |
| `USER` | `user_internal` | Pemohon Internal Produksi |
| `PIC` | `pic_area` | Budi Santoso (PIC Area) |
| `LP` | `lp_legal` | Tim Legal & Procurement |
| `SECURITY` | `security_pos` | Petugas Pos Security |
| `VENDOR` | `vendor_karya` | PT Karya Teknik Mandiri (Vendor) |

## Alur Verifikasi Permit

1. **Inisiasi (`USER`)**: Membuat permohonan permit (wajib memiliki Nomor PO atau Nomor SPK). Status awal: `PENDING`.
2. **Verifikasi Awal (`PIC`)**: PIC Area memeriksa kesiapan lokasi (`picVerified`).
3. **Pengisian Berkas (`VENDOR`)**: Mengisi JSA 3-level (`Tahapan -> Bahaya -> Pengendalian`), daftar peralatan, Izin Kerja Khusus, APD, peminjaman alat K3, dan daftar pekerja.
4. **Verifikasi Lapis Kedua**:
   - **Alur PO**: Diverifikasi oleh `LP` (`lpVerified`).
   - **Alur SPK**: Verifikasi teknis akhir oleh `PIC` (`userVerified`).
5. **Approval Akhir (`SHE`)**: Menentukan kategori risiko (`isHighRisk`) dan menyetujui (`OPEN`) atau menolak (`REJECTED`).
6. **Re-Approve**: Permit berstatus `REJECTED` dapat direvisi dan diajukan ulang ke `PENDING`.
7. **Induksi K3 & Security Gate**: Pekerja menyelesaikan Safety Induction & Kuis K3 untuk memperoleh e-Certificate ber-QR Code, lalu dipindai oleh `SECURITY` saat Check-In dan Check-Out.

## Perintah Pengujian & Kualitas Kode

```bash
npm test          # Menjalankan unit test (tests/*.test.ts)
npx tsc --noEmit  # Pemeriksaan tipe TypeScript
npm run lint      # Pemeriksaan ESLint
npm run build     # Build produksi Next.js
```
