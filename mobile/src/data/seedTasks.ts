import type { Task } from '@/types';
import { COURSES } from '@/data/courses';

function at(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function task(draft: { id?: string } & Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'deadline' | 'status'> & { deadline: number }): Task {
  return {
    id: draft.id ?? `seed-${draft.title.toLocaleLowerCase().replace(/\s+/g, '-')}`,
    ...draft,
    status: 'belum',
    deadline: at(draft.deadline, 23, 59),
    createdAt: at(-1, 9, 0),
    updatedAt: at(-1, 9, 0),
  };
}

export function buildSeedTasks(): Task[] {
  const pemweb = 'pemweb';
  const labPemweb = 'lab-pemweb';
  const basisdata = 'basisdata';
  const labBasisdata = 'lab-basisdata';
  const algoritma = 'algoritma';
  const bing = 'bing';

  const tasks: Task[] = [];

  // ========== Teknologi Informasi (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Latihan Flexbox',
    description: 'Kerjakan 5 latihan Flexbox pada worksheet yang dibagikan di kelas. Gunakan properti justify-content, align-items, dan flex-wrap. Kumpulkan tautan GitHub atau berkas .zip melalui halaman detail tugas.',
    courseId: pemweb,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Teknologi Informasi',
  }));
  tasks.push(task({
    title: 'PR: Halaman Profil',
    description: 'Buat halaman profil sederhana menggunakan HTML dan CSS. Halaman minimal memuat foto, biodata singkat, dan tautan media sosial. Pastikan tampilan rapi di ukuran layar ponsel.',
    courseId: pemweb,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Teknologi Informasi',
  }));
  tasks.push(task({
    title: 'Jobsheet 1: HTML & CSS',
    description: 'Ikuti modul 1 praktikum dan kumpulkan hasil jobsheet sesuai instruksi laboratorium. Lampirkan file .zip berisi folder project dan screenshot tampilan akhir.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Teknologi Informasi',
  }));
  tasks.push(task({
    title: 'Latihan Query JOIN',
    description: 'Selesaikan 8 soal query JOIN pada database akademik. Tulis query beserta screenshot hasil eksekusi di MySQL Workbench, lalu unggah dalam satu file PDF.',
    courseId: labBasisdata,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Teknologi Informasi',
  }));
  tasks.push(task({
    title: 'Membaca Materi Sorting',
    description: 'Baca materi Bubble Sort, Selection Sort, dan Insertion Sort. Buat ringkasan singkat berisi kompleksitas waktu masing-masing algoritma di buku catatan.',
    courseId: algoritma,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Teknologi Informasi',
  }));

  // ========== Sistem Informasi (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Dokumentasi Proses Bisnis',
    description: 'Buat dokumentasi proses bisnis sederhana menggunakan BPMN untuk satu studi kasus kecil. Sertakan diagram dan narasi proses.',
    courseId: pemweb,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Sistem Informasi',
  }));
  tasks.push(task({
    title: 'PR: Analisis Kebutuhan Sistem Informasi',
    description: 'Lakukan analisis kebutuhan untuk sistem informasi sederhana. Buat daftar kebutuhan fungsional dan non-fungsional minimal 10 item.',
    courseId: pemweb,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Sistem Informasi',
  }));
  tasks.push(task({
    title: 'Jobsheet: Visualisasi Data Bisnis',
    description: 'Buat visualisasi data bisnis menggunakan tool yang telah dipelajari. Sertakan insight yang ditemukan dari visualisasi.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Sistem Informasi',
  }));
  tasks.push(task({
    title: 'Latihan Query SQL',
    description: 'Selesaikan 10 soal query SQL dasar untuk pengambilan data pada tabel transaksi dan pelanggan.',
    courseId: labBasisdata,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Sistem Informasi',
  }));
  tasks.push(task({
    title: 'Membaca Materi ERP',
    description: 'Baca materi tentang Enterprise Resource Planning (ERP). Buat ringkasan singkat tentang modul-modul yang ada dalam ERP.',
    courseId: pemweb,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Sistem Informasi',
  }));

  // ========== Akuntansi (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Jurnal Umum',
    description: 'Buat jurnal umum untuk 10 transaksi dasar perusahaan dagangan. Sertakan tanggal, rekening, debet, dan kredit.',
    courseId: basisdata,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Akuntansi',
  }));
  tasks.push(task({
    title: 'PR: Neraca Saldo',
    description: 'Susun neraca saldo dari data jurnal yang diberikan. Pastikan total debet sama dengan total kredit.',
    courseId: basisdata,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Akuntansi',
  }));
  tasks.push(task({
    title: 'Jobsheet: Laporan Keuangan',
    description: 'Susun laporan laba rugi dan neraca dari data akun yang telah disediakan.',
    courseId: labBasisdata,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Akuntansi',
  }));
  tasks.push(task({
    title: 'Latihan Akuntansi Biaya',
    description: 'Hitung pokok penjualan dan laba kotor dari data biaya produksi yang diberikan.',
    courseId: basisdata,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Akuntansi',
  }));
  tasks.push(task({
    title: 'Membaca Materi Akuntansi Manajemen',
    description: 'Baca materi akuntansi manajemen. Buat ringkasan tentang perbedaan akuntansi keuangan dan akuntansi manajemen.',
    courseId: pemweb,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Akuntansi',
  }));

  // ========== Manajemen (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Analisis SWOT',
    description: 'Lakukan analisis SWOT untuk satu perusahaan kecil menengah. Sertakan kekuatan, kelemahan, peluang, dan ancaman.',
    courseId: pemweb,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Manajemen',
  }));
  tasks.push(task({
    title: 'PR: Rencana Bisnis',
    description: 'Buat rencana bisnis sederhana untuk startup baru. Sertakan analisis pasar dan proyeksi keuangan 1 tahun.',
    courseId: pemweb,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Manajemen',
  }));
  tasks.push(task({
    title: 'Jobsheet: Manajemen Operasional',
    description: 'Analisis proses operasional perusahaan manufaktur. Usulkan perbaikan efisiensi.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Manajemen',
  }));
  tasks.push(task({
    title: 'Latihan Teori Manajemen',
    description: 'Baca teori manajemen klasik dan modern. Buat perbandingan antara teori Taylor, Fayol, dan Weber.',
    courseId: pemweb,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Manajemen',
  }));
  tasks.push(task({
    title: 'Membaca Materi Kepemimpinan',
    description: 'Baca materi tentang gaya kepemimpinan. Buat ringkasan dan contoh pemimpin untuk setiap gaya.',
    courseId: pemweb,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Manajemen',
  }));

  // ========== Ilmu Hukum (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Kajian Hukum Pidana',
    description: 'Kajian hukum tentang satu kasus pidana ringan. Sertakan pasal yang terkait dan penafsiran hukum.',
    courseId: pemweb,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Ilmu Hukum',
  }));
  tasks.push(task({
    title: 'PR: Membuat Gugatan',
    description: 'Buat naskah gugatan perdata sederhana. Sertakan identitas pihak, dasar hukum, dan tuntutan.',
    courseId: pemweb,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Ilmu Hukum',
  }));
  tasks.push(task({
    title: 'Jobsheet: Hukum Kontrak',
    description: 'Buat draft kontrak sederhana untuk jual beli barang. Sertakan klausul penting yang harus ada.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Ilmu Hukum',
  }));
  tasks.push(task({
    title: 'Latihan Konstitusi',
    description: 'Baca UUD 1945 pasal-pasal terkait hak asasi manusia. Buat ringkasan 5 pasal yang paling relevan.',
    courseId: pemweb,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Ilmu Hukum',
  }));
  tasks.push(task({
    title: 'Membaca Materi Hukum Perdata',
    description: 'Baca materi hukum perdata tentang perjanjian. Buat ringkasan tentang unsur-unsur perjanjian yang sah.',
    courseId: pemweb,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Ilmu Hukum',
  }));

  // ========== Pendidikan Bahasa Inggris (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Descriptive Text',
    description: 'Buat teks descriptive tentang tempat wisata di Indonesia minimal 200 kata. Sertakan gambar dan caption.',
    courseId: bing,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Pendidikan Bahasa Inggris',
  }));
  tasks.push(task({
    title: 'PR: Past Tense Exercise',
    description: 'Kerjakan 20 soal tentang simple past dan past continuous. Lengkapi kalimat dengan bentuk kata kerja yang benar.',
    courseId: bing,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Pendidikan Bahasa Inggris',
  }));
  tasks.push(task({
    title: 'Jobsheet: Speaking Presentation',
    description: 'Buat presentasi bahasa Inggris tentang hobi Anda. Rekam video 3-5 menit dan unggah.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Pendidikan Bahasa Inggris',
  }));
  tasks.push(task({
    title: 'Latihan Grammar',
    description: 'Selesaikan latihan grammar tentang present perfect dan past perfect minimal 15 soal.',
    courseId: bing,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Pendidikan Bahasa Inggris',
  }));
  tasks.push(task({
    title: 'Membaca Materi Narrative Text',
    description: 'Baca contoh narrative text. Identifikasi struktur generic structure dan bahasa fitur yang digunakan.',
    courseId: bing,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Pendidikan Bahasa Inggris',
  }));

  // ========== Biologi (5 tugas) ==========
  tasks.push(task({
    title: 'Tugas Harian: Observasi Tumbuhan',
    description: 'Lakukan observasi pada satu jenis tumbuhan di sekitar rumah. Catat morfologi dan habitatnya.',
    courseId: pemweb,
    category: 'harian',
    deadline: 0,
    targetMajor: 'Biologi',
  }));
  tasks.push(task({
    title: 'PR: Laporan Fisiologi Hewan',
    description: 'Buat laporan fisiologi hewan tentang sistem pernafasan pada mamalia.',
    courseId: pemweb,
    category: 'pr',
    deadline: 1,
    targetMajor: 'Biologi',
  }));
  tasks.push(task({
    title: 'Jobsheet: Ekologi Lapangan',
    description: 'Lakukan observasi ekosistem sederhana di lapangan. Sertakan komponen biotik dan abiotik.',
    courseId: labPemweb,
    category: 'jobsheet',
    deadline: 3,
    targetMajor: 'Biologi',
  }));
  tasks.push(task({
    title: 'Latihan Soal Ekologi',
    description: 'Selesaikan 15 soal tentang interaksi antar makhluk hidup dan piramida energi.',
    courseId: pemweb,
    category: 'harian',
    deadline: 2,
    targetMajor: 'Biologi',
  }));
  tasks.push(task({
    title: 'Membaca Materi Genetika',
    description: 'Baca materi genetika dasar tentang hukum pendirian Mendel. Buat ringkasan dan contoh kasus.',
    courseId: pemweb,
    category: 'pr',
    deadline: 4,
    targetMajor: 'Biologi',
  }));

  // ========== Satu tugas per mata kuliah, deadline Januari 2027 ==========
  const jan2027 = new Date(2027, 0, 15).toISOString();
  COURSES.forEach((course) => {
    tasks.push({
      id: `seed-jan2027-${course.id}`,
      title: `Tugas Akhir: ${course.name}`,
      description: `Tugas akhir mata kuliah ${course.name}. Selesaikan semua tugas praktikum dan kumpulkan laporan akhir.`,
      courseId: course.id,
      category: 'proyek',
      deadline: jan2027,
      status: 'belum',
      targetMajor: course.category,
      createdAt: at(-1, 9, 0),
      updatedAt: at(-1, 9, 0),
    } as Task);
  });

  return tasks;
}
