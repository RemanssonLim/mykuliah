import type { Course } from '@/types';

type Seed = readonly [name: string, short: string, lecturer: string, id?: string];

const PALETTE = [
  { color: '#46515D', softColor: '#F0F2F4' },
  { color: '#65786A', softColor: '#EFF3EF' },
  { color: '#8A7047', softColor: '#F4F0E8' },
  { color: '#586F87', softColor: '#EFF2F5' },
  { color: '#705F70', softColor: '#F3F0F3' },
  { color: '#68717B', softColor: '#F1F2F4' },
  { color: '#2F6F6B', softColor: '#EDF5F4' },
  { color: '#7A5C3E', softColor: '#F5F1EC' },
  { color: '#4A5A8A', softColor: '#EFF1F7' },
  { color: '#7C4A4A', softColor: '#F6EFEF' },
] as const;

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const TIMES = ['08.00–09.40', '10.00–11.40', '13.00–14.40', '15.00–16.40'];

function slug(value: string): string {
  return value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function makeCourses(category: string, seeds: readonly Seed[], offset = 0): Course[] {
  return seeds.map(([name, short, lecturer, id], index) => {
    const tone = PALETTE[(offset + index) % PALETTE.length];
    const isLab = /^lab\./i.test(name);
    return {
      id: id ?? `${slug(category)}-${index + 1}`,
      name,
      short,
      lecturer,
      category,
      semesterCode: '20261',
      credits: isLab ? 1 : 3,
      isLab,
      needsValidation: false,
      room: isLab ? `Lab. R-${200 + (index % 8)}` : `R. ${300 + (index % 8)}`,
      day: DAYS[(offset + index) % DAYS.length],
      time: TIMES[(offset + index) % TIMES.length],
      color: tone.color,
      softColor: tone.softColor,
    };
  });
}

const TI: Seed[] = [
  ['Pemrograman Web', 'PW', 'Budi Santoso', 'pemweb'],
  ['Lab. Pemrograman Web', 'LPW', 'Budi Santoso', 'lab-pemweb'],
  ['Basis Data', 'BD', 'Siti Nurhaliza', 'basisdata'],
  ['Lab. Basis Data', 'LBD', 'Siti Nurhaliza', 'lab-basisdata'],
  ['Algoritma & Struktur Data', 'ASD', 'Andi Pratama', 'algoritma'],
  ['Bahasa Inggris', 'BI', 'Maria Chen', 'bing'],
  ['Machine Learning', 'ML', 'Dewi Anggraini'],
  ['Kecerdasan Buatan', 'KA', 'Rizky Hidayat'],
  ['Keamanan dan Privasi Data', 'KPD', 'Fajar Nugroho'],
  ['Lab. Perancangan Aplikasi Mobile', 'LPAM', 'Indah Permata'],
];

const SI: Seed[] = [
  ['Rekayasa Proses Bisnis', 'RPB', 'Dewi Anggraini'],
  ['Sistem Informasi Bisnis', 'SIB', 'Rizky Hidayat'],
  ['Analisis Media Sosial', 'AMS', 'Fajar Nugroho'],
  ['Seminar Sistem Informasi', 'SSI', 'Indah Permata'],
  ['Lab. Visualisasi Data Bisnis', 'LVDB', 'Budi Santoso'],
  ['Visualisasi Data Bisnis', 'VDB', 'Siti Nurhaliza'],
  ['Etika Profesi Sistem Informasi', 'EPSI', 'Maria Chen'],
  ['Inovasi Digital', 'ID', 'Andi Pratama'],
  ['Perancangan Aplikasi Mobile', 'PAM', 'Indah Permata'],
  ['Lab. Perancangan Aplikasi Mobile', 'LPAM', 'Indah Permata'],
];

const MAGISTER_HUKUM: Seed[] = [
  ['Alternatif Penyelesaian Sengketa', 'APS', 'Prof. Agus Setiawan'],
  ['HAM dalam Pelayanan Publik', 'HAM', 'Dr. Maya Sari'],
  ['Tindak Pidana Ekonomi', 'TPE', 'Prof. Agus Setiawan'],
  ['Kebijakan Publik & Tanggung Jawab Sosial Korporasi', 'KPP', 'Dr. Maya Sari'],
  ['Hukum Kawasan Ekonomi Khusus & Perdagangan Bebas', 'HKEK', 'Dr. Rina Wibowo'],
  ['Hak Kekayaan Intelektual di Era Teknologi', 'HKI', 'Rina Wibowo'],
  ['Seminar Penelitian Hukum', 'SPH', 'Dr. Eko Prasetyo'],
  ['Hukum & HAM dalam Bisnis', 'HHB', 'Eko Prasetyo'],
  ['Metodologi Penelitian Hukum', 'MPH', 'Dr. Eko Prasetyo'],
  ['Hukum Investasi & Pembangunan Berkelanjutan', 'HIPB', 'Dr. Rina Wibowo'],
];

const MAGISTER_MANAJEMEN: Seed[] = [
  ['Manajemen Perubahan dan Ketahanan Organisasi', 'MPKO', 'Prof. Bambang Wijaya'],
  ['Pengambilan Keputusan Strategis dan Pemecahan Masalah', 'PKSP', 'Dr. Citra Lestari'],
  ['Teori Permainan untuk Bisnis', 'TPB', 'Bambang Wijaya'],
  ['Seminar Manajemen', 'SM', 'Dr. Citra Lestari'],
  ['Inovasi dan Bisnis Kewirausahaan', 'IBK', 'Dian Kusuma'],
  ['Strategi Bisnis untuk Korporasi dan Global', 'SBKG', 'Dian Kusuma'],
  ['Manajemen Sumber Daya Manusia Stratejik', 'MSDMS', 'Dr. Citra Lestari'],
  ['Keuangan untuk Manajer Non-Keuangan', 'KMNK', 'Eka Putra'],
  ['Pemasaran Internasional', 'PI', 'Eka Putra'],
  ['Metodologi Penelitian', 'MP', 'Dr. Bambang Wijaya'],
];

const ILMU_HUKUM: Seed[] = [
  ['Inovasi & Kewirausahaan Hukum I', 'IKH I', 'Dr. Maya Sari'],
  ['Tindak Pidana & Tanggung Jawab Korporasi', 'TPK', 'Prof. Agus Setiawan'],
  ['Hukum Pidana Ekonomi', 'HPE', 'Prof. Agus Setiawan'],
  ['Pidana Siber dalam Bisnis', 'PSB', 'Rina Wibowo'],
  ['Hukum Startup & Inovasi', 'HSI', 'Rina Wibowo'],
  ['Hukum Perlindungan Data & Privasi', 'HPDP', 'Dr. Maya Sari'],
  ['Hukum Perdagangan Elektronik & Keamanan Transaksi', 'HPEKT', 'Eko Prasetyo'],
  ['Hukum Pelindungan Anak & Perempuan', 'HPAP', 'Dr. Maya Sari'],
  ['Hukum Perbankan & Lembaga Keuangan', 'HBP', 'Eko Prasetyo'],
  ['Hukum Kelembagaan Negara', 'HKN', 'Prof. Agus Setiawan'],
];

const MANAJEMEN: Seed[] = [
  ['Social Entrepreneur and Innovation', 'SEI', 'Dian Kusuma'],
  ['Sistem Informasi Bisnis', 'SIB', 'Eka Putra'],
  ['Smart Logistic dan Manajemen Rantai Pasok Global', 'SLM', 'Dian Kusuma'],
  ['Manajemen Keuangan dan Risiko Internasional', 'MKRI', 'Eka Putra'],
  ['Manajemen Cultural Intelligence', 'MCI', 'Citra Lestari'],
  ['Psikologi Keuangan dan Pengambilan Keputusan', 'PKK', 'Citra Lestari'],
  ['Keuangan Syariah', 'KS', 'Eka Putra'],
  ['Inovasi Teknologi Keuangan', 'ITK', 'Dian Kusuma'],
  ['Negosiasi dan Manajemen Konflik', 'NMK', 'Citra Lestari'],
  ['Manajemen Talenta Digital', 'MTD', 'Dian Kusuma'],
];

const AKUNTANSI: Seed[] = [
  ['Social Entrepreneurship and Innovation', 'SEI', 'Citra Lestari'],
  ['Perpajakan Korporasi', 'PK', 'Eka Putra'],
  ['Statistika Penelitian', 'SP', 'Bambang Wijaya'],
  ['Pemeriksaan Akuntansi dan Jasa Asurans Lainnya I', 'PAJAL I', 'Eka Putra'],
  ['Pemeriksaan Akuntansi dan Jasa Asurans Lainnya II', 'PAJAL II', 'Eka Putra'],
  ['Lab. Pemeriksaan Akuntansi dan Jasa Asurans Lainnya', 'LPAJAL', 'Eka Putra'],
  ['Assurance Sustainability Reporting', 'ASR', 'Citra Lestari'],
  ['Sistem Informasi Akuntansi', 'SIA', 'Bambang Wijaya'],
  ['ESG Accounting', 'ESGA', 'Citra Lestari'],
  ['Akuntansi Manajemen', 'AM', 'Eka Putra'],
];

const ARSITEKTUR: Seed[] = [
  ['Bisnis Model Arsitektur', 'BMA', 'Dimas Prakoso'],
  ['Studio Desain Arsitektur 4', 'SDA 4', 'Dimas Prakoso'],
  ['Studio Desain Arsitektur 2', 'SDA 2', 'Rani Puspita'],
  ['Sistem Mekanikal', 'SM', 'Rani Puspita'],
  ['Sistem Bangunan Terintegrasi', 'SBI', 'Dimas Prakoso'],
  ['Sejarah Arsitektur', 'SA', 'Rani Puspita'],
  ['Metodologi Penelitian Arsitektur', 'MPA', 'Dimas Prakoso'],
  ['Lingkungan Binaan Berkelanjutan', 'LBB', 'Rani Puspita'],
  ['Lab. Arsitektur Digital', 'LAD', 'Dimas Prakoso'],
  ['Lab Building Information Modeling (BIM)', 'LBIM', 'Rani Puspita'],
];

const TEKNIK_SIPIL: Seed[] = [
  ['Capstone Design', 'CD', 'Ir. Bayu Nugraha'],
  ['Creation and Innovation', 'CI', 'Ir. Bayu Nugraha'],
  ['Manajemen Real Estate', 'MRE', 'Sari Melati'],
  ['Manajemen Lalu Lintas', 'MLL', 'Sari Melati'],
  ['Manajemen Sumberdaya Air', 'MSA', 'Ir. Bayu Nugraha'],
  ['Lab. Rekayasa Jalan Raya', 'LRJR', 'Sari Melati'],
  ['Etika Profesi Keinsinyuran', 'EPK', 'Ir. Bayu Nugraha'],
  ['Rekayasa Pondasi', 'RP', 'Sari Melati'],
  ['Struktur Baja', 'SB', 'Ir. Bayu Nugraha'],
  ['Perancangan Struktur Perkerasan', 'PSP', 'Sari Melati'],
];

const TEKNIK_ELEKTRO: Seed[] = [
  ['Rangkaian Listrik', 'RL', 'Ir. Anton Saputra'],
  ['Elektronika Dasar', 'ED', 'Ir. Anton Saputra'],
  ['Sistem Kontrol', 'SK', 'Nina Marlina'],
  ['Motor Listrik', 'ML', 'Nina Marlina'],
  ['Smart Grid', 'SG', 'Ir. Anton Saputra'],
  ['Lab. Rangkaian Listrik', 'LRL', 'Ir. Anton Saputra'],
  ['Lab. Elektronika', 'LE', 'Nina Marlina'],
  ['Mikrokontroler', 'MK', 'Nina Marlina'],
  ['Sistem Tenaga Listrik', 'STL', 'Ir. Anton Saputra'],
  ['Instrumentasi', 'INS', 'Nina Marlina'],
];

const PENDIDIKAN_BAHASA_INGGRIS: Seed[] = [
  ['Innovation and Business Development in ELT', 'IBDEL', 'Clara Tan'],
  ['Strategic Business Management in Language Education', 'SBML', 'Clara Tan'],
  ['Language, Culture, and Society', 'LCS', 'Daniel Wong'],
  ['Teaching Practice', 'TP', 'Clara Tan'],
  ['EdTech Instructional Design', 'ETID', 'Daniel Wong'],
  ['English for Specific Purposes', 'ESP', 'Clara Tan'],
  ['Educational Qualitative Research', 'EQR', 'Daniel Wong'],
  ['Educational Quantitative Research', 'EQNR', 'Daniel Wong'],
  ['Assessment and Evaluation in ELT', 'AEELT', 'Clara Tan'],
  ['Theory & Practice of the Translation', 'TPT', 'Daniel Wong'],
];

const BIOLOGI: Seed[] = [
  ['Kewirausahaan Biologi I', 'KB I', 'Dr. Sinta Dewi'],
  ['Morfologi Tumbuhan', 'MT', 'Dr. Sinta Dewi'],
  ['Fisiologi Tumbuhan', 'FT', 'Dr. Bayu Setiawan'],
  ['Fisiologi Hewan', 'FH', 'Dr. Bayu Setiawan'],
  ['Ekologi Terestrial', 'ET', 'Dr. Sinta Dewi'],
  ['Ekologi Akuatik', 'EA', 'Dr. Bayu Setiawan'],
  ['Matematika untuk Biologi', 'MB', 'Dr. Rina Wibowo'],
  ['Kimia untuk Biologi', 'KB', 'Dr. Rina Wibowo'],
  ['Fisika untuk Biologi', 'FB', 'Dr. Rina Wibowo'],
  ['Biostatistika', 'BST', 'Dr. Bayu Setiawan'],
];

const GIZI: Seed[] = [
  ['Penilaian Status Gizi', 'PSG', 'Dr. Nanda Putri'],
  ['Pendidikan Gizi', 'PG', 'Dr. Nanda Putri'],
  ['Patofisiologi Penyakit Tidak Menular', 'PPTN', 'Dr. Yusuf Maulana'],
  ['Metabolisme Energi dan Gizi Makro', 'MEGM', 'Dr. Yusuf Maulana'],
  ['Lab. Penilaian Status Gizi', 'LPSG', 'Dr. Nanda Putri'],
  ['Lab. Gizi dalam Daur Kehidupan', 'LGDK', 'Dr. Yusuf Maulana'],
  ['Lab. Analisis Zat Gizi', 'LAZG', 'Dr. Nanda Putri'],
  ['Gizi dalam Daur Kehidupan', 'GDK', 'Dr. Yusuf Maulana'],
  ['Epidemiologi', 'EPI', 'Dr. Rina Wibowo'],
  ['Dasar Manajemen', 'DM', 'Dr. Rina Wibowo'],
];

const KEDOKTERAN: Seed[] = [
  ['Keterampilan Klinik Dasar 3', 'KKD 3', 'Dr. Arif Hidayat'],
  ['Sistem Endokrin dan Metabolisme', 'SEM', 'Dr. Arif Hidayat'],
  ['Sistem Hematologi dan Imunologi', 'SHI', 'Dr. Lestari Ningsih'],
  ['Sistem Muskuloskeletal', 'SMK', 'Dr. Lestari Ningsih'],
  ['Metodologi Penelitian', 'MP', 'Dr. Arif Hidayat'],
  ['Bioetik dan Humaniora 1', 'BH 1', 'Dr. Lestari Ningsih'],
  ['Keterampilan Klinik Dasar 1', 'KKD 1', 'Dr. Arif Hidayat'],
  ['Biomedik 3', 'BM 3', 'Dr. Lestari Ningsih'],
  ['Biomedik 2', 'BM 2', 'Dr. Arif Hidayat'],
  ['Biomedik 1', 'BM 1', 'Dr. Lestari Ningsih'],
];

const PARIWISATA: Seed[] = [
  ['Lab. Dasar Layanan Perhotelan dan Pariwisata', 'LDLP', 'Rina Kartika'],
  ['Manajemen Negosiasi Konflik', 'MNK', 'Rina Kartika'],
  ['Studi Kasus Industri Pariwisata I', 'SKIP I', 'Bima Aditya'],
  ['Seminar Pariwisata I', 'SP I', 'Bima Aditya'],
  ['Manajemen Divisi Kamar', 'MDK', 'Rina Kartika'],
  ['Manajemen Pelayanan Kuliner', 'MPK', 'Bima Aditya'],
  ['Lab. Manajemen Divisi Kamar', 'LMDK', 'Rina Kartika'],
  ['Lab. Manajemen Pelayanan Kuliner', 'LMPK', 'Bima Aditya'],
  ['Lab. Pastry I', 'LP I', 'Bima Aditya'],
  ['Manajemen Konvensi dan Event I', 'MKE I', 'Rina Kartika'],
];

const PENDIDIKAN_UMUM: Seed[] = [
  ['Bahasa Indonesia', 'BIN', 'Dra. Sari Wulandari'],
  ['Bahasa Inggris I', 'BI I', 'Maria Chen'],
  ['Bahasa Inggris II', 'BI II', 'Maria Chen'],
  ['Agama Islam', 'AI', 'Ust. Ahmad Fauzi'],
  ['Agama Kristen', 'AK', 'Pdt. Sarah Hutapea'],
  ['Agama Katolik', 'AKat', 'RD. Thomas Sihombing'],
  ['Agama Hindu', 'AH', 'I Made Sugiana'],
  ['Agama Buddha', 'AB', 'Bhante Joko Santoso'],
  ['Pancasila', 'PAN', 'Dra. Sari Wulandari'],
  ['Pendidikan Kewarganegaraan', 'PKN', 'Dra. Sari Wulandari'],
];

const PREKLINIK_KLINIK: Seed[] = [
  ['Kedokteran Komunitas', 'KK', 'Dr. Arif Hidayat'],
  ['Ilmu Kesehatan Masyarakat', 'IKM', 'Dr. Arif Hidayat'],
  ['Ilmu Forensik dan Medikolegal', 'IFM', 'Dr. Lestari Ningsih'],
  ['Ilmu Kebidanan dan Kandungan', 'IKK', 'Dr. Lestari Ningsih'],
  ['Ilmu Bedah', 'IB', 'Dr. Arif Hidayat'],
  ['Ilmu Kesehatan THT-BKL', 'IKTHT', 'Dr. Lestari Ningsih'],
  ['Ilmu Kesehatan Mata', 'IKMata', 'Dr. Arif Hidayat'],
  ['Anestesiologi dan Terapi Intensif', 'ATI', 'Dr. Lestari Ningsih'],
  ['Radiologi', 'RAD', 'Dr. Arif Hidayat'],
  ['Ilmu Kesehatan Anak', 'IKA', 'Dr. Lestari Ningsih'],
];

const ILMU_KOMPUTER: Seed[] = [
  ['Teknik Pemrograman', 'TP', 'Andi Pratama'],
  ['Machine Learning', 'ML', 'Dewi Anggraini'],
  ['Inovasi Digital', 'ID', 'Rizky Hidayat'],
  ['Etika Profesi Sistem Informasi', 'EPSI', 'Fajar Nugroho'],
  ['Perancangan Aplikasi Mobile', 'PAM', 'Indah Permata'],
  ['Rekayasa Proses Bisnis', 'RPB', 'Dewi Anggraini'],
  ['Lab. Extended Reality', 'LXR', 'Indah Permata'],
  ['Extended Reality', 'XR', 'Indah Permata'],
  ['Lab. 3D Tekstur', 'L3DT', 'Rizky Hidayat'],
  ['3D Tekstur', '3DT', 'Rizky Hidayat'],
];

export const COURSES: Course[] = [
  ...makeCourses('Teknologi Informasi', TI),
  ...makeCourses('Sistem Informasi', SI, 2),
  ...makeCourses('Magister Hukum', MAGISTER_HUKUM, 4),
  ...makeCourses('Magister Manajemen', MAGISTER_MANAJEMEN, 6),
  ...makeCourses('Ilmu Hukum', ILMU_HUKUM, 8),
  ...makeCourses('Manajemen', MANAJEMEN, 1),
  ...makeCourses('Akuntansi', AKUNTANSI, 3),
  ...makeCourses('Arsitektur', ARSITEKTUR, 5),
  ...makeCourses('Teknik Sipil', TEKNIK_SIPIL, 7),
  ...makeCourses('Teknik Elektro', TEKNIK_ELEKTRO, 9),
  ...makeCourses('Pendidikan Bahasa Inggris', PENDIDIKAN_BAHASA_INGGRIS, 2),
  ...makeCourses('Biologi', BIOLOGI, 4),
  ...makeCourses('Gizi', GIZI, 6),
  ...makeCourses('Kedokteran', KEDOKTERAN, 8),
  ...makeCourses('Pariwisata', PARIWISATA, 1),
  ...makeCourses('Pendidikan Umum', PENDIDIKAN_UMUM, 3),
  ...makeCourses('Preklinik dan Klinik', PREKLINIK_KLINIK, 5),
  ...makeCourses('Ilmu Komputer / Informatika', ILMU_KOMPUTER, 7),
];

export const COURSE_MAP = Object.fromEntries(COURSES.map((course) => [course.id, course])) as Record<
  string,
  Course
>;

export function getCourse(courseId: string): Course {
  return COURSE_MAP[courseId] ?? COURSES[0];
}