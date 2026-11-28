import type { Task } from '@/types';

function at(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function buildSeedTasks(): Task[] {
  return [
    {
      id: 'seed-flexbox',
      title: 'Tugas Harian: Latihan Flexbox',
      description:
        'Kerjakan 5 latihan Flexbox pada worksheet yang dibagikan di kelas. Gunakan properti justify-content, align-items, dan flex-wrap. Kumpulkan tautan GitHub atau berkas .zip melalui halaman detail tugas.',
      courseId: 'pemweb',
      category: 'harian',
      deadline: at(0, 23, 59),
      status: 'belum',
      createdAt: at(-2, 9, 15),
      updatedAt: at(-1, 19, 40),
    },
    {
      id: 'seed-profil',
      title: 'PR: Halaman Profil',
      description:
        'Buat halaman profil sederhana menggunakan HTML dan CSS. Halaman minimal memuat foto, biodata singkat, dan tautan media sosial. Pastikan tampilan rapi di ukuran layar ponsel.',
      courseId: 'pemweb',
      category: 'pr',
      deadline: at(1, 23, 59),
      status: 'proses',
      createdAt: at(-4, 10, 0),
      updatedAt: at(0, 8, 25),
    },
    {
      id: 'seed-join',
      title: 'Latihan Query JOIN',
      description:
        'Selesaikan 8 soal query JOIN pada database akademik. Tulis query beserta screenshot hasil eksekusi di MySQL Workbench, lalu unggah dalam satu file PDF.',
      courseId: 'lab-basisdata',
      category: 'harian',
      deadline: at(2, 20, 0),
      status: 'belum',
      createdAt: at(-1, 13, 10),
      updatedAt: at(-1, 13, 10),
    },
    {
      id: 'seed-jobsheet1',
      title: 'Jobsheet 1: HTML & CSS',
      description:
        'Ikuti modul 1 praktikum dan kumpulkan hasil jobsheet sesuai instruksi laboratorium. Lampirkan file .zip berisi folder project dan screenshot tampilan akhir.',
      courseId: 'lab-pemweb',
      category: 'jobsheet',
      deadline: at(3, 23, 59),
      status: 'proses',
      createdAt: at(-6, 8, 30),
      updatedAt: at(-1, 16, 0),
    },
    {
      id: 'seed-sorting',
      title: 'Membaca Materi Sorting',
      description:
        'Baca materi Bubble Sort, Selection Sort, dan Insertion Sort. Buat ringkasan singkat berisi kompleksitas waktu masing-masing algoritma di buku catatan.',
      courseId: 'algoritma',
      category: 'pr',
      deadline: at(4, 23, 59),
      status: 'selesai',
      createdAt: at(-5, 11, 0),
      updatedAt: at(0, 7, 45),
    },
    {
      id: 'seed-project',
      title: 'Tugas Besar: Sistem Informasi',
      description:
        'Rancang skema database dan dokumentasi sistem informasi sederhana. Buat ERD, kamus data, dan penjelasan alur bisnis. Pengerjaan dilakukan berkelompok maksimal 4 orang.',
      courseId: 'basisdata',
      category: 'proyek',
      deadline: at(7, 23, 59),
      status: 'belum',
      createdAt: at(-8, 14, 0),
      updatedAt: at(-2, 9, 0),
    },
    {
      id: 'seed-jobsheet0',
      title: 'Jobsheet 0: Pengenalan',
      description:
        'Menyelesaikan jobsheet pengenalan lingkungan praktikum: instalasi editor, ekstensi, dan membuat halaman HTML pertama.',
      courseId: 'lab-pemweb',
      category: 'jobsheet',
      deadline: at(-2, 23, 59),
      status: 'selesai',
      createdAt: at(-10, 8, 0),
      updatedAt: at(-2, 20, 10),
    },
    {
      id: 'seed-english',
      title: 'Kuis Bahasa Inggris',
      description:
        'Pelajari kembali materi unit 5 tentang descriptive text dan past tense. Kuis dikerjakan secara individu di kelas pada pertemuan berikutnya.',
      courseId: 'bing',
      category: 'harian',
      deadline: at(5, 13, 0),
      status: 'belum',
      createdAt: at(-1, 15, 20),
      updatedAt: at(-1, 15, 20),
    },
  ];
}
