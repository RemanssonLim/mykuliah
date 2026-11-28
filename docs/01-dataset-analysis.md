# 1. Analisis Dataset — Kuliahku

## 1.1 Sumber data yang benar-benar tersedia

| Sumber | Status | Perlakuan |
|---|---|---|
| Daftar jurusan/kategori dari prompt dan katalog susulan | Diterima dalam bentuk teks | Dijadikan master `academic_categories`; total 22 kategori |
| Roster 8 mahasiswa semester `20261` dari pengguna | Diterima dalam bentuk teks | Disimpan persis; field kosong tetap `NULL` + `needs_validation = TRUE` |
| Katalog mata kuliah dari dua daftar pengguna | Diterima dalam bentuk teks | Diimpor idempoten; nilai/SKS/pengampu yang tidak tersedia ditandai perlu validasi |
| Jobsheet, jadwal, nilai asli | **Tidak diterima** | Data awal sintetis dipakai untuk menguji alur; bukan data resmi kampus |
| 5 file PNG lampiran | Tidak dapat dibaca oleh model ini | Tidak dipakai sebagai sumber data; desain mengikuti spesifikasi teks |

> Data awal di database bersifat sintetis. Verifikasi setiap identitas, nilai, dan jadwal sebelum dipakai sebagai data operasional.

## 1.2 Kategori dan katalog

Master kategori kini berisi 22 kategori: 19 kategori awal ditambah `System Design and Development`, `Multimedia`, dan `Certification` dari daftar susulan. `General Education`, `Miscellaneous`, `Archive Course`, dan `Certification` ditandai non-prodi/arsip.

Daftar susulan memiliki 329 entri; satu entri identik dalam kategori dan semester yang sama dilewati, sehingga 328 identitas unik diimpor. Nama yang sama pada jurusan berbeda tetap disimpan terpisah. Rincian kategori pada daftar susulan:

| Kategori | Entri unik |
|---|---:|
| System Design and Development | 5 |
| Multimedia | 7 |
| Computer Science | 20 |
| Information Technology | 20 |
| Management | 20 |
| Accounting | 20 |
| Tourism | 20 |
| Magister of Management | 20 |
| Science of Law | 20 |
| General Education | 20 |
| English Education | 20 |
| Magister of Law | 19 |
| Biology | 20 |
| Nutrition | 20 |
| Medical | 20 |
| Preclinical and Clinical | 14 |
| Miscellaneous | 19 |
| Archive Course | 20 |
| Certification | 4 |

Sebanyak 32 mata kuliah tidak menyertakan semester; semuanya memakai kode sementara `Belum diisi` dan `needs_validation = TRUE`. SKS sumber juga tidak tersedia, sehingga nilai awal 3; pengampu dibiarkan kosong.

## 1.3 Roster mahasiswa semester 20261 (data dari pengguna)

Disimpan apa adanya di `users`. `major`/`class_name` kosong tetap `NULL` dan ditandai `needs_validation = TRUE`.

| NIM | Nama | Jurusan | Kelas | Semester | Email | Telp | Validasi |
|---|---|---|---|---|---|---|---|
| 2532001 | Remansson Lim | Information Technology | 3TIMA | 20261 | 2532001.dummy@kuliahku.local | 0812-0000-2501 | Lengkap |
| 2532002 | Erik Revandi | NULL | NULL | 20261 | 2532002.dummy@kuliahku.local | 0812-0000-2502 | Perlu validasi jurusan & kelas |
| 2532003 | Jeremy | NULL | NULL | 20261 | 2532003.dummy@kuliahku.local | 0812-0000-2503 | Perlu validasi jurusan & kelas |
| 2532004 | Doni | NULL | NULL | 20261 | 2532004.dummy@kuliahku.local | 0812-0000-2504 | Perlu validasi jurusan & kelas |
| 2532005 | Johan Saputra | NULL | NULL | 20261 | 2532005.dummy@kuliahku.local | 0812-0000-2505 | Perlu validasi jurusan & kelas |
| 2532006 | Mikael | NULL | NULL | 20261 | 2532006.dummy@kuliahku.local | 0812-0000-2506 | Perlu validasi jurusan & kelas |
| 2532007 | Kevin Saputra | NULL | NULL | 20261 | 2532007.dummy@kuliahku.local | 0812-0000-2507 | Perlu validasi jurusan & kelas |
| 2532008 | Siti Rahma | NULL | NULL | 20261 | 2532008.dummy@kuliahku.local | 0812-0000-2508 | Perlu validasi jurusan & kelas |

Rekap: 8 mahasiswa, 1 lengkap, 7 perlu validasi, semester `20261` (8/8). Tidak ada dosen, nilai, atau jadwal asli yang diberikan — jadi tidak dibuat.

## 1.4 Aturan penandaan `Lab`

- Nama yang diawali `Lab.` atau `Lab ` ditandai `is_lab = TRUE`.
- **Nama asli tidak diubah**, termasuk prefix `Lab`. Contoh: `Lab. Pemrograman Web` dan `Lab 3D Animasi` disimpan persis.
- Kode semester yang tersedia dipertahankan apa adanya, mis. `20261`, `20252`; kode semester valid mengikuti `^(19|20)\d{2}[12]$`. `Belum diisi` hanya penanda sementara untuk data yang tidak menyertakan semester dan wajib dilengkapi.
- Pasangan `Lab. X` dan `X` adalah **dua mata kuliah berbeda**, tidak digabung.

## 1.5 Potensi duplikasi & data ambigu

| Kasus | Keputusan |
|---|---|
| Nama mata kuliah sama di semester berbeda | Bukan duplikat — kunci unik `(category_id, course_name, semester_code)` |
| Nama sama di kategori berbeda | Disimpan sebagai mata kuliah terpisah; jurusan menjadi bagian kunci unik |
| Baris sumber berulang dengan kategori, nama, dan semester sama | Deduplikasi oleh importer |
| `Science of Law` vs `Magister of Law` | Dua kategori berbeda, perlu konfirmasi admin |
| `General Education` / `Miscellaneous` / `Archive Course` | Non-prodi/arsip, tapi tetap dipertahankan sebagai kategori |
| Mahasiswa tanpa jurusan/kelas | Tetap ditampilkan dengan badge "Perlu validasi", tidak dihapus |
| Mata kuliah arsip dengan semester lama | Tampilkan, jangan hapus; beri penanda arsip di UI |

## 1.6 Antrian validasi (tindakan admin)

1. Lengkapi `major` dan `class_name` untuk NIM 2532002–2532008.
2. Konfirmasi apakah 7 mahasiswa tersebut benar-benar Information Technology / 3TIMA.
3. Pastikan alamat email dummy diganti email kampus jika dipakai produksi.
4. Lengkapi semester untuk 32 mata kuliah yang sumbernya tidak mencantumkan semester.
5. Konfirmasi SKS dan dosen pengampu; data tersebut tidak tersedia dalam daftar.
