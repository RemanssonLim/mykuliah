# 4. UI/UX, Komponen `src/`, & Rencana Implementasi

## 4.1 Design tokens

Semua warna/spacing/font di `src/styles/global.css` sebagai CSS custom properties. Font utama **Poppins**, fallback **Open Sans** → sans-serif. Palet: indigo `#4F46E5` (primary), cyan `#06B6D4` (accent), abu `#F6F7FB` (background). Radius 8–18px, shadow lembut, kontras teks minimal 4.5:1.

Layout: sidebar 260px (collapse 76px, drawer < 900px) + topbar + konten `max-width: 1280px`. Tanpa overflow horizontal; tabel dibungkus container `overflow-x: auto`.

## 4.2 Struktur `src/`

```
src/
├── components/   AppButton, AppInput, Card, Sidebar, Topbar, StatusBadge,
│                 FilterBar, Modal, ConfirmDialog, FileDropzone, EmptyState,
│                 ErrorState, LoadingState, ProgressBar, AgendaCalendar
├── screens/      LoginScreen, HomeScreen, TasksScreen, DetailScreen,
│                 ScheduleScreen, CoursesScreen, ProfileScreen,
│                 AnnouncementsScreen, AdminScreen, NotFoundScreen,
│                 lecturer/ (Courses, Tasks, Schedule, Grading)
├── navigation/   routes.ts, AppNavigator.tsx, RequireAuth.tsx
├── services/     api.ts, authService.ts, itemService.ts
├── types/        index.ts
├── constants/    colors.ts, config.ts
├── utils/        format.ts, storage.ts
└── styles/       global.css
```

## 4.3 State & interaksi

- `@tanstack/react-query` untuk cache + refetch; `sonner` untuk toast.
- Setiap daftar punya tiga state: **loading** (skeleton), **empty** (ilustrasi + ajakan), **error** (pesan + tombol **Coba Lagi**).
- Tombol submit/delete disabled saat proses; konfirmasi `ConfirmDialog` sebelum hapus.
- Form: `react-hook-form` + `zod`, pesan error di bawah field, label `<label htmlFor>`.
- Pencarian: debounce 300ms + tombol hapus keyword (`X`).
- Modal/dropdown/tooltip tertutup dengan `Escape`; fokus dikembalikan ke trigger.
- Drag & drop: `onDragEnter/Over/Leave/Drop`, klik untuk browse, keyboard `Enter/Spasi` pada dropzone.

## 4.4 Validasi file & URL (server)

- Semua ekstensi/format berkas diterima (tanpa whitelist) untuk pengumpulan maupun lampiran tugas.
- Ukuran maksimal `MAX_FILE_SIZE_MB` (default 25 MB) per berkas, dibatasi oleh `multer` **dan** dicek ulang setelah upload; maksimal 8 lampiran per tugas.
- Nama file disanitasi; file disimpan dengan nama generated, bukan nama asli. Ekstensi disimpan di `file_ext` (`VARCHAR(24)`).
- URL: hanya `http`/`https`, host wajib ada, panjang ≤ 500, blokir `javascript:`/`data:`.
- File disajikan lewat endpoint `/api/submissions/:id/file` yang mengecek kepemilikan/permission — bukan static path publik.
- Unduhan memakai `application/octet-stream`/MIME aman + `X-Content-Type-Options: nosniff` dan `Content-Disposition: attachment`.

## 4.5 Checklist pengujian

**Backend**
- [ ] Login password salah ditolak; password tersimpan sebagai bcrypt.
- [ ] Cookie httpOnly; logout menghapus cookie.
- [ ] Request tanpa token → 401; role salah → 403.
- [ ] Mahasiswa tidak bisa `POST /courses` atau akses `/api/admin/*`.
- [ ] Query parameterisasi: input `' OR 1=1 --` tidak merusak query.
- [ ] Upload `.exe` ditolak; file > batas ditolak; URL `javascript:` ditolak.
- [ ] Nilai di luar 0–100 ditolak.
- [ ] Soft delete tidak menghilangkan baris dari DB.

**Frontend**
- [ ] Responsive 360px, 768px, 1440px tanpa scroll horizontal.
- [ ] Filter status & matkul berfungsi bersamaan.
- [ ] Empty/error/loading tampil benar; tombol Coba Lagi bekerja.
- [ ] Submit disable saat loading; toast sukses/gagal muncul.
- [ ] Konfirmasi hapus muncul; batal tidak menghapus.
- [ ] Navigasi keyboard & fokus modal berfungsi.
- [ ] Data NIM 2532002–2532008 menampilkan badge "Perlu validasi".

**Data**
- [ ] 22 kategori ada, termasuk `Certification` dan dua kategori katalog tambahan.
- [ ] Nama `Lab.` tidak berubah; semester `20261`/`20252` utuh.
- [ ] Tidak ada nilai/jadwal rekaan untuk 8 NIM asli.
