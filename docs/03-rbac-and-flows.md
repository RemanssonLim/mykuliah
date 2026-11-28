# 3. Alur Fitur, Rute `/admin`, & RBAC

## 3.1 Matriks permission

Kode permission disimpan di `permissions`, dipetakan ke role di `role_permissions`, dan **dicek ulang di backend** setiap request (bukan hanya disembunyikan di UI).

| Permission | mahasiswa | dosen | admin |
|---|---|---|---|
| `course.view` | ✅ | ✅ | ✅ |
| `course.create` | — | ✅ | ✅ |
| `course.update` | — | ✅ | ✅ |
| `course.delete` | — | — | ✅ |
| `task.view` | ✅ | ✅ | ✅ |
| `task.create` / `update` / `delete` | — | ✅ | ✅ |
| `task.submit` | ✅ | — | — |
| `task.grade` | — | ✅ | ✅ |
| `schedule.view` | ✅ | ✅ | ✅ |
| `schedule.create` / `update` / `delete` | — | ✅ | ✅ |
| `submission.view_own` | ✅ | — | — |
| `submission.view_all` | — | ✅ | ✅ |
| `announcement.view` | ✅ | ✅ | ✅ |
| `announcement.create` | — | ✅ | ✅ |
| `announcement.delete` | — | — | ✅ |
| `profile.view` / `profile.update_contact` | ✅ | ✅ | ✅ |
| `user.view` / `create` / `update` / `delete` | — | — | ✅ |
| `role.manage` | — | — | ✅ |
| `category.manage` | — | — | ✅ |
| `log.view` | — | — | ✅ |

Total 28 permission. Admin mendapat semua permission.

## 3.2 Rute aplikasi

| Rute | Diakses oleh | Guard |
|---|---|---|
| `/` | semua | redirect ke `/beranda` |
| `/login` | semua (publik) | redirect ke `/beranda` jika sudah login |
| `/beranda` | semua role | `RequireAuth` |
| `/tugas`, `/tugas/:id` | mahasiswa, dosen, admin | `RequireAuth` + `task.view` |
| `/praktikum` | semua role | `RequireAuth` + `schedule.view` |
| `/matkul` | semua role | `RequireAuth` + `course.view` |
| `/pengumuman` | semua role | `RequireAuth` + `announcement.view` |
| `/profil` | semua role | `RequireAuth` + `profile.view` |
| `/dosen/*` | dosen, admin | `RequireAuth` + `RequirePermission` |
| `/admin` | **admin saja** | `RequireAuth` + `RequireRole('admin')` + `role.manage` |

Rute `/admin` dijaga dua lapis: di router React (`RequireRole`) **dan** di setiap endpoint `/api/admin/*` (`requireRole('admin')`). Backend tetap menolak meskipun UI berhasil dimanipulasi.

## 3.3 Alur per peran

### Mahasiswa
1. Login → `/beranda`: ringkasan jumlah mata kuliah, tugas per status, deadline terdekat, kalender agenda.
2. `/tugas` → filter `Semua / Belum / Proses / Selesai`, filter mata kuliah, pencarian debounce, toggle kartu/daftar.
3. Klik **Lihat Detail…** → `/tugas/:id`: instruksi, deadline, lampiran dosen, status, nilai & feedback (jika sudah dinilai).
4. **Kirim/Submit** → dropzone file **atau** URL (Google Drive/GitHub). Validasi ekstensi, MIME, ukuran di server. Tombol disabled saat mengirim; toast sukses/gagal.
5. `/praktikum` → jadwal kuliah, waktu, ruang, dan kelas.
6. `/profil` → data diri (termasuk badge "Perlu validasi" untuk NIM 2532002–2532008), edit kontak yang diizinkan, statistik tugas.

### Dosen
1. `/dosen/matkul` → tambah/kelola mata kuliah & penandaan `Lab.` otomatis dari nama.
2. `/dosen/tugas` → broadcast tugas/PR/jobsheet ke matkul + `target_class`, atur deadline.
3. `/dosen/jadwal` → atur pertemuan, hari, waktu, ruang, dan kelas.
4. `/dosen/penilaian` → pilih jurusan lalu mata kuliah; pilih tugas dari daftar tracking untuk melihat roster dan status pengumpulan. Berkas, tautan, dan aksi penilaian tersedia langsung pada baris mahasiswa. Beri nilai 0–100 + feedback, atau minta revisi.
5. `/dosen/pengumuman` → kirim pengumuman per kelas/matkul.

### Admin (`/admin`)
Tab: **Users · Roles & Permissions · Kategori · Mata Kuliah · Pengumuman · Log**.
- Users: create/update/delete (soft delete), ubah role, tandai perlu validasi.
- Roles: kelola permission matrix.
- Kategori: CRUD master 22 kategori + flag arsip/non-prodi.
- Mata kuliah: CRUD, validasi duplikat & semester.
- Pengumuman: broadcast umum.
- Log: lihat `activity_log`.

## 3.4 Status tugas

`not_started` → `in_progress` → `submitted` → (`revision_needed` → `submitted`) → `completed`.
Filter UI: `Belum` = `not_started`, `Proses` = `in_progress` + `submitted` + `revision_needed`, `Selesai` = `completed`.

## 3.5 Endpoint ringkas

Semua diawali `/api`. Response `{ success: true, data }` atau `{ success: false, error }`.

| Method | Endpoint | Permission |
|---|---|---|
| POST | `/auth/login` | publik |
| POST | `/auth/logout` | publik |
| GET | `/auth/me` | auth |
| GET | `/meta/categories`, `/meta/roles`, `/meta/permissions` | auth |
| GET | `/meta/dashboard` | auth |
| GET/POST | `/courses` | `course.view` / `course.create` |
| GET | `/courses/:id/readiness` | `submission.view_all` |
| PATCH/DELETE | `/courses/:id` | `course.update` / `course.delete` |
| GET/POST | `/tasks` | `task.view` / `task.create` |
| GET/PATCH/DELETE | `/tasks/:id` | `task.view` / `task.update` / `task.delete` |
| GET/POST | `/schedules` | `schedule.view` / `schedule.create` |
| PATCH/DELETE | `/schedules/:id` | `schedule.update` / `schedule.delete` |
| POST | `/submissions/:taskId` | `task.submit` |
| GET | `/submissions/for-grade?taskId=` | `submission.view_all` |
| PATCH | `/submissions/:id/grade` | `task.grade` |
| GET | `/submissions/:id/file` | owner atau `submission.view_all` |
| GET/POST/DELETE | `/announcements` | `announcement.view` / `create` / `delete` |
| GET/PATCH | `/profile`, `/profile/contact` | `profile.view` / `profile.update_contact` |
| GET/POST/PATCH/DELETE | `/admin/users` | admin |
| GET/POST | `/admin/roles` | `role.manage` |
| PATCH | `/admin/roles/:id/permissions` | `role.manage` |
| GET/POST/PATCH/DELETE | `/admin/categories` | `category.manage` |
| GET | `/admin/logs` | `log.view` |
