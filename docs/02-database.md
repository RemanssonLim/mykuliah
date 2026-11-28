# 2. Database (InnoDB) & ERD

## 2.1 Keputusan desain

- **11 tabel**, InnoDB, `utf8mb4_unicode_ci`.
- RBAC: `roles` → `role_permissions` ← `permissions`; `users.role_id` memakai `ON DELETE RESTRICT`.
- Soft delete pada `users`, `academic_categories`, `courses`, `lab_schedules` (data jadwal kuliah), `tasks` via `deleted_at`.
- Submissions tidak di-soft-delete: riwayat pengumpulan harus tetap ada.
- `announcements_and_logs` menggabungkan pengumuman dan log aktivitas (dibedakan `record_type`).
- `task_attachments` menyimpan metadata berkas tugas dosen; berkas privat disimpan di `uploads/`.
- Dua penyesuaian kecil pada `users` untuk menampung data yang Anda kirim:
  - `semester_code VARCHAR(15)` — menyimpan `20261` apa adanya.
  - `needs_validation BOOLEAN` — menandai baris dengan jurusan/kelas kosong.
- Data profil tambahan pada `users`: fakultas, tahun masuk, tempat/tanggal lahir, jenis kelamin, dan alamat. Semua nullable; kosong ditampilkan sebagai `—`.

## 2.2 ERD (Mermaid)

Sumber: [`database/erd.mmd`](../database/erd.mmd)

```mermaid
erDiagram
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : assigned_to
    ROLES ||--o{ USERS : defines
    USERS ||--o{ COURSES : teaches
    ACADEMIC_CATEGORIES ||--o{ COURSES : groups
    COURSES ||--o{ LAB_SCHEDULES : schedules
    COURSES ||--o{ TASKS : contains
    LAB_SCHEDULES ||--o{ TASKS : optional_jobsheet
    TASKS ||--o{ TASK_ATTACHMENTS : includes
    TASKS ||--o{ TASK_SUBMISSIONS : receives
    USERS ||--o{ TASK_SUBMISSIONS : submits_or_grades
    USERS ||--o{ ANNOUNCEMENTS_AND_LOGS : creates
    COURSES ||--o{ ANNOUNCEMENTS_AND_LOGS : relates_to
```

## 2.3 Contoh INSERT (data nyata dari pengguna, bukan karangan)

```sql
INSERT INTO users
  (role_id, nim_or_nidn, full_name, major, class_name, semester_code, faculty,
   academic_year, needs_validation, email, phone, password_hash)
SELECT r.id, '2532001', 'Remansson Lim', 'Information Technology', '3TIMA',
       '20261', 'Fakultas Ilmu Komputer', 2025, FALSE,
       '2532001.dummy@kuliahku.local', '0812-0000-2501', ?
FROM roles r WHERE r.name = 'mahasiswa';
-- `?` diisi bcrypt.hashSync(password, 12) oleh server/src/scripts/seed.ts
```

## 2.4 Contoh JSON (normalisasi satu baris)

```json
{
  "nim_or_nidn": "2532001",
  "full_name": "Remansson Lim",
  "major": "Information Technology",
  "class_name": "3TIMA",
  "semester_code": "20261",
  "needs_validation": false,
  "email": "2532001.dummy@kuliahku.local",
  "phone": "0812-0000-2501",
  "role": "mahasiswa"
}
```

## 2.5 Contoh CSV (template import mata kuliah)

```csv
course_name,category,semester_code,credits,is_lab,needs_validation,lecturer_email
Dasar Pemrograman,Information Technology,20261,3,false,true,
Lab. Dasar Pemrograman,Information Technology,20261,1,true,true,
```

Header ini dipakai oleh admin saat import.

## 2.6 Cara init

```bash
docker compose up -d                 # MySQL 8 (opsional)
cp .env.example .env                 # lalu edit kredensial
npm install
npm run db:master                    # jalankan database/01-schema.sql
npm run db:migrate-profile           # tambah kolom profil pada database yang sudah ada
npm run db:seed                      # role, permission, kategori, dan data awal
npm run dev
```

`db:master` dan `db:seed` memakai query berparameter, bukan string concatenation.

## 2.7 Import katalog mata kuliah

`npm run db:import-course-catalog` menjalankan migrasi identitas kursus lalu mengimpor seluruh daftar katalog secara idempoten. Identitas unik mata kuliah adalah jurusan + nama + semester agar judul yang sama pada program studi berbeda tidak bertabrakan. Baris aktif tidak digandakan, sedangkan baris yang pernah di-soft-delete dipulihkan.

Katalog lengkap memuat 371 baris (43 baris awal + 329 baris daftar susulan; satu duplikat identik dalam sumber dilewati), menghasilkan 370 baris baru dan 1 baris yang sudah ada. Sebanyak 32 baris tanpa semester disimpan dengan kode sementara `Belum diisi`. Sumber tidak mencantumkan SKS atau dosen pengampu, sehingga SKS awal 3, pengampu kosong, dan baris katalog ditandai `needs_validation = TRUE`.
