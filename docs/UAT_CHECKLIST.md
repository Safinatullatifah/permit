# User Acceptance Test (UAT) Checklist — Sistem e-WP

Dokumen ini digunakan untuk memverifikasi seluruh alur fungsional aplikasi Electronic Work Permit (e-WP) sebelum rilis/serah terima.

## 1. Autentikasi & Proteksi Rute
- [ ] Login dengan masing-masing role (`USER`, `PIC`, `VENDOR`, `LP`, `SHE`, `SECURITY`) di `/sign-in` mengarahkan ke dashboard role terkait.
- [ ] Akses langsung ke rute dashboard tanpa login diarahkan kembali ke `/sign-in`.
- [ ] Akun `VENDOR` hanya dapat melihat dan mengakses permit milik perusahaannya sendiri.

## 2. Modul Master Data (`SHE`)
- [ ] CRUD Departemen dan akun Pengguna Internal berjalan di `/she/users`.
- [ ] CRUD Master Permit Khusus, Jenis Pekerjaan, dan Sub-Jenis Pekerjaan berjalan di `/she/master-pekerjaan`.
- [ ] CRUD Master APD, Cek Keselamatan, Barang Pinjam, dan Sambungan Elektrikal berjalan di `/she/master-keselamatan`.
- [ ] Upload materi K3 (PDF/Video/Gambar) di `/she/materi-k3` dan manajemen bank soal kuis di `/she/quizzes` berjalan normal.

## 3. Modul Manajemen Permit & Multi-Role Verifikasi
- [ ] **Create Permit (`USER`)**: Form menolak submit jika PO dan SPK keduanya kosong, atau jika `endDate < startDate`. Nomor permit otomatis berformat `WP-YYYYMMDD-XXXX`.
- [ ] **Verifikasi Awal (`PIC`)**: PIC dapat menyetujui (`picVerified = true`) atau menolak dengan catatan (`remarkPic`).
- [ ] **Alur PO (`LP`)**: Permit bernomor PO muncul di `/lp` setelah disetujui PIC dan dapat diverifikasi oleh LP.
- [ ] **Alur SPK (`PIC`)**: Permit bernomor SPK (tanpa PO) melewati verifikasi teknis akhir oleh PIC (`verify-user`).
- [ ] **Approval Akhir (`SHE`)**: SHE dapat menetapkan `isHighRisk` dan menyetujui (`OPEN`) atau menolak (`REJECTED`).
- [ ] **Re-Approve (`USER` / `SHE`)**: Permit berstatus `REJECTED` dapat direvisi dan di-reset ke `PENDING`.
- [ ] **Dashboard Tabs & Pagination**: Tab `Open`, `Pending`, `Rejected`, `Archived`, pencarian, sorting, dan pagination berjalan akurat.

## 4. Modul Vendor: JSA, Permit Khusus, APD, Alat & Pekerja
- [ ] **JSA (`/vendor`)**: Pengisian hierarki `Tahapan -> Bahaya -> Pengendalian`, daftar alat kerja, dan pilihan sambungan elektrikal tersimpan ke database.
- [ ] **Izin Khusus & APD**: Checklist cek keselamatan, upload dokumen bukti, dan pilihan APD tersimpan.
- [ ] **Peminjaman Alat K3**: Vendor dapat memilih alat K3 pabrik yang dipinjam.
- [ ] **Daftar Pekerja (`MemberPermit`)**: Vendor dapat mendaftarkan pekerja beserta status kesehatan (`isHealthy`) dan membuka tautan `/induction/[permitId]/[memberId]`.

## 5. Modul Safety Induction & e-Certificate K3
- [ ] Pekerja dapat membuka halaman publik `/induction/[permitId]/[memberId]` dan melihat materi K3.
- [ ] Pekerja mengerjakan kuis pilihan ganda; skor dihitung otomatis dan status kelulusan tersimpan ke `QuizResult`.
- [ ] Pekerja yang lulus mendapatkan e-Certificate dengan QR Code unik yang dapat diverifikasi di `/verify-certificate/[certNumber]`.

## 6. Modul Security Gate & Live Monitoring
- [ ] Petugas Security dapat memindai QR Code (atau memasukkan kode manual) di `/security` untuk memvalidasi status permit `OPEN`, validitas sertifikat, dan status kesehatan pekerja.
- [ ] Aksi **Check-In** (`jamMasuk`) dan **Check-Out** (`jamKeluar`) tercatat ke tabel `MemberRecord`.
- [ ] Halaman `/security/monitoring` menampilkan pekerja vendor yang sedang berada di dalam pabrik secara live beserta fitur Check-Out massal dan cetak Roll Call darurat.

## 7. Modul Komunikasi, Notifikasi & Export Excel
- [ ] **In-App Chat**: Ruang diskusi di modal detail permit maupun `/permits/[id]/chat` dapat mengirim pesan teks & lampiran serta menampilkan read receipts.
- [ ] **Notifikasi Sistem**: `NotificationBell` menampilkan notifikasi otomatis saat permit dibuat, diverifikasi, JSA disubmit, disetujui/ditolak, atau ada pesan chat baru; klik "Lihat Detail" mengarah ke halaman yang valid.
- [ ] **Export Excel (`.xlsx`)**:
  - Tombol **Export Excel** pada dashboard permit mengunduh `Laporan_Permit_eWP_YYYYMMDD.xlsx` sesuai tab status & pencarian aktif (termasuk tab `Archived` -> `CLOSED`).
  - Tombol **Export Presensi (.xlsx)** pada halaman monitoring mengunduh `Rekap_Presensi_Pekerja_eWP_YYYYMMDD.xlsx`.

---

**Hasil Pengujian UAT:**
- Tanggal Pengujian: `____ / ____ / 2026`
- Penguji (QA / SHE / PIC): `____________________`
- Status Akhir: `[ ] Lulus` / `[ ] Perlu Perbaikan`
