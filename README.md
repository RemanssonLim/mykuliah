# Kuliahku

Aplikasi web full-stack untuk mengelola **mata kuliah, tugas/PR, jadwal kuliah, pengumuman, dan penilaian**, dengan pembagian peran **mahasiswa · dosen · admin** dan halaman `/admin` yang terproteksi.

> **Status data:** konten awal disusun untuk pengembangan dan bukan data resmi kampus. Profil admin hanya memuat identitas akun; rincian akademik yang tidak berlaku ditampilkan sebagai `—`.

---

## 1. Fitur utama

| Area | Yang bisa dilakukan |
|---|---|
| Mahasiswa | Dashboard progres, filter tugas `Semua / Belum / Proses / Selesai`, detail instruksi, submit berkas **atau** URL, lihat nilai & catatan dosen, jadwal kuliah, kalender agenda, profil |
| Dosen | Kelola mata kuliah (penandaan `Lab` otomatis), broadcast tugas/PR per kelas, atur jadwal kuliah, tracking status mahasiswa per tugas dan penilaian 0–100 + revisi |
| Admin | `/admin`: user, role & permission matrix, 22 kategori, mata kuliah, pengumuman umum, log aktivitas |
| UX | Responsif (360–1440px), loading/empty/error + **Coba Lagi**, debounce search 300ms, konfirmasi hapus, toast, fokus modal & keyboard |

### Kategori

22 kategori tersedia, termasuk `Certification` dari daftar katalog terbaru. Kode semester dipertahankan apa adanya; judul yang sama pada jurusan berbeda tetap menjadi mata kuliah terpisah. Mata kuliah yang berawalan `Lab` ditandai sebagai praktikum.

---

## 2. Arsitektur

```
Browser (React 18 + Vite + TS)
   │  /api  (cookie httpOnly JWT, withCredentials)
   ▼
Express 4 + TypeScript  ──► MySQL 8 (InnoDB, 11 tabel)
   │                        ▲
   └── uploads/  ◄──────────┘  (lampiran tugas dan file submit, endpoint terproteksi)
```

- **Frontend:** React Router v6, TanStack Query v5, react-hook-form + zod, axios, date-fns, lucide-react, sonner.
- **Backend:** Express, `mysql2/promise`, JWT di cookie httpOnly, bcryptjs, multer (memory storage), helmet, CORS, rate limit.
- **RBAC:** `roles` → `role_permissions` ← `permissions`. Permission dicek **dua kali**: di router React dan di setiap endpoint server. `/admin` juga dijaga `requireRole('admin')`.

Dokumen detail ada di [`docs/`](docs/):

- [`01-dataset-analysis.md`](docs/01-dataset-analysis.md) — sumber data, roster, aturan `Lab.`, antrean validasi
- [`02-database.md`](docs/02-database.md) — keputusan skema, ERD Mermaid, contoh INSERT/JSON/CSV
- [`03-rbac-and-flows.md`](docs/03-rbac-and-flows.md) — matriks 28 permission, rute, alur per peran
- [`04-implementation.md`](docs/04-implementation.md) — komponen UI, validasi file, checklist pengujian

---

## 3. Prasyarat

- **Node.js 20 LTS** atau lebih baru (disarankan), npm 10+
- **MySQL 8** — bisa lokal atau lewat Docker
- (Opsional) Docker & Docker Compose

> Catatan: pada mesin tempat kode ini dibuat, Node/npm/MySQL **tidak tersedia**, jadi `npm install`, `typecheck`, `build`, dan migrasi **belum dijalankan**. Jalankan langkah di bawah di lingkungan yang sudah punya toolchain.

---

## 4. Instalasi & menjalankan

```bash
# 1. Salin konfigurasi
cp .env.example .env
# then: edit JWT_SECRET (minimal 32 karakter acak) & kredensial DB bila perlu

# 2. Nyalakan MySQL (opsional jika sudah punya MySQL lokal)
docker compose up -d

# 3. Pasang dependensi
npm install

# 4. Buat skema + data awal (urutan penting)
npm run db:master
npm run db:migrate-profile
npm run db:seed
npm run db:import-course-catalog # impor daftar katalog yang diberikan

# 5. Jalankan API (:4000) dan web (:5173) sekaligus
npm run dev
```

Buka **http://localhost:5173**. Endpoint API ada di **http://localhost:4000/api**, health check di `/health`.

Jika ingin menjalankan terpisah:

```bash
npm run dev:api    # tsx watch server/src/index.ts
npm run dev:web    # vite
```

### Konfigurasi `.env`

| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `4000` | Port API |
| `API_ORIGIN` | `http://localhost:4000` | Target proxy Vite untuk `/api` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `127.0.0.1`, `3306`, `kuliahku`, `kuliahku_secret`, `kuliahku_db` | Koneksi MySQL (sesuai `docker-compose.yml`) |
| `JWT_SECRET` | nilai contoh | **Wajib diganti** di produksi |
| `JWT_EXPIRES_IN` | `7d` | Masa berlaku token |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin yang diizinkan CORS |
| `COOKIE_SECURE` | `false` | Set `true` saat HTTPS |
| `UPLOAD_DIR` | `./uploads` | Folder penyimpanan lampiran tugas dan berkas submit |
| `MAX_FILE_SIZE_MB` | `25` | Batas ukuran upload |

`db:migrate-profile` aman dijalankan ulang dan menambahkan kolom biodata pada database lama.
`db:master` dan `db:seed` memakai query berparameter dan aman dijalankan ulang.
`db:import-course-catalog` aman dijalankan ulang dan menerapkan migrasi kunci mata kuliah.
Katalog lengkap memuat 371 baris (43 baris awal + 329 baris daftar susulan; satu duplikat identik dilewati): 370 baris baru dan 1 sudah ada. 32 mata kuliah tanpa semester memakai penanda `Belum diisi`. SKS default 3, pengampu kosong, dan data katalog ditandai `Perlu validasi`.

---

## 5. Akun awal

Kata sandi akun awal: `Demo12345!`

| Email | Peran | Keterangan |
|---|---|---|
| `admin@kuliahku.local` | admin | Akses penuh `/admin` · profil dummy lengkap (ADM-001 · IT · `20261`) |
| `dosen@kuliahku.local` | dosen | Pengampu mata kuliah dan jadwal kuliah awal |
| `mahasiswa@kuliahku.local` | mahasiswa | Memiliki contoh pengumpulan dan nilai |
| `2532001.dummy@kuliahku.local` | mahasiswa | Remansson Lim · Information Technology · 3TIMA · `20261` |
| `2532002…2532008.dummy@kuliahku.local` | mahasiswa | Erik, Jeremy, Doni, Johan, Mikael, Kevin, Siti — profil dummy lengkap (IT · 3TIMA · `20261`) |

Semua akun mahasiswa asli bersemester `20261` dengan email `@kuliahku.local` dan telepon `0812-0000-xxxx` sesuai data yang Anda berikan.

---

## 6. Script npm

| Script | Fungsi |
|---|---|
| `npm run dev` | API + web bersamaan (`concurrently`) |
| `npm run dev:api` / `npm run dev:web` | Menjalankan salah satu saja |
| `npm run build` | Build produksi frontend ke `dist/` |
| `npm run preview` | Pratinjau hasil build |
| `npm run typecheck` | `tsc --noEmit` untuk frontend **dan** backend |
| `npm run db:master` | Terapkan `database/01-schema.sql` (11 tabel InnoDB) |
| `npm run db:migrate-profile` | Tambah kolom biodata untuk database lama |
| `npm run db:seed` | Role, 28 permission, 22 kategori, mahasiswa, konten awal |
| `npm run db:migrate-course-identity` | Ubah kunci unik menjadi jurusan + nama + semester |
| `npm run db:import-course-catalog` | Import idempoten seluruh daftar katalog yang diberikan |
| `npm run hash <password>` | Cetak hash bcrypt (default `Demo12345!`) |

---

## 7. Validasi upload

Pengumpulan mahasiswa dan lampiran tugas dari dosen menerima **semua jenis berkas** hingga 25 MB per berkas (maksimal 8 lampiran per tugas). URL `http/https` juga didukung untuk pengumpulan.

Server memeriksa ukuran dan nama berkas, lalu menyimpan berkas dengan nama acak. Unduhan dikirim sebagai attachment biner dengan `X-Content-Type-Options: nosniff`, bukan dirender sebagai konten aktif. Semua berkas hanya tersedia lewat endpoint terproteksi, bukan static path publik.

---

## 8. Struktur proyek

```
database/         01-schema.sql · erd.mmd · examples/{courses.csv,courses.json}
docs/             01..04 dokumentasi analisis, DB, RBAC, implementasi
server/src/       app.ts · index.ts · config.ts · db.ts · schemas.ts · queries.ts
                  middleware/{auth,rbac,validate}.ts
                  routes/{auth,meta,courses,tasks,schedules,submissions,announcements,profile,admin}.ts
                  utils/{errors,response,password,files,audit}.ts
                  scripts/{master,migrate-profile,migrate-course-identity,seed,import-course-catalog,course-catalog-additions,hashPassword}.ts
src/              components/ · screens/ · screens/lecturer/ · navigation/
                  services/ · types/ · constants/ · utils/ · styles/global.css
```

---

## 9. Sebelum produksi

1. **Ganti data awal sintetis** dengan data kampus yang sudah diverifikasi sebelum produksi.
2. **Import mata kuliah resmi** per semester.
3. **Ganti `JWT_SECRET`**, set `COOKIE_SECURE=true` di HTTPS, dan sesuaikan `CLIENT_ORIGIN`.
4. **Ganti email/telepon dummy** dengan data kampus yang sebenarnya.
5. Pastikan tidak ada jadwal, dosen, atau nilai rekaan yang tertinggal.

Detail antrean validasi ada di [`docs/01-dataset-analysis.md §1.6`](docs/01-dataset-analysis.md).
