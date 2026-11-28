import { access, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AlignmentType,
  Document,
  HeadingLevel,
  ImageRun,
  PageBreak,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const reportDir = fileURLToPath(new URL('../', import.meta.url));
const assetDir = path.join(reportDir, 'assets');
const outputName = 'Kuliahku-Laporan-Project';
const format = process.argv[2] ?? 'all';

const sections = [
  {
    title: 'Ringkasan',
    paragraphs: [
      'Kuliahku adalah aplikasi mobile untuk membantu mahasiswa mengelola tugas dan pekerjaan kuliah. Beranda menampilkan progres penyelesaian, jumlah tugas berdasarkan status, deadline hari ini, tugas terdekat, dan daftar mata kuliah.',
      'Aplikasi menyediakan daftar tugas dengan pencarian dan filter, halaman detail tugas, pembuatan dan penyuntingan tugas, perubahan status, penghapusan dengan konfirmasi, serta profil dan statistik. Data tugas disimpan secara lokal sehingga dapat diakses tanpa koneksi internet.',
    ],
  },
  {
    title: 'Tujuan dan Ruang Lingkup',
    paragraphs: [
      'Tujuan proyek adalah menyediakan pencatatan tugas kuliah yang sederhana, mudah dipahami, dan nyaman digunakan melalui perangkat Android.',
      'Cakupan implementasi meliputi dashboard, pengelolaan tugas, status Belum/Proses/Selesai, pencarian, filter mata kuliah, deadline, data profil, dan penyimpanan lokal. Aplikasi ini merupakan aplikasi mobile mandiri; sinkronisasi akun atau server tidak termasuk dalam cakupan versi ini.',
    ],
  },
  {
    title: 'Teknologi dan Arsitektur',
    bullets: [
      'React Native dengan Expo SDK 58 untuk antarmuka Android dan lintas platform.',
      'TypeScript untuk tipe data aplikasi.',
      'Expo Router untuk navigasi berbasis rute.',
      'AsyncStorage untuk persistensi data tugas pada perangkat.',
      'Komponen UI bersama untuk kartu, tombol aksi, filter, toast, dan tata letak layar.',
    ],
    paragraphs: [
      'Alur data utama berawal dari penyimpanan lokal. Perubahan tugas disimpan melalui state aplikasi, kemudian tampilan beranda, daftar, dan detail diperbarui agar konsisten. Karena data berada di perangkat, penghapusan data aplikasi atau pergantian perangkat dapat menghilangkan data yang belum dicadangkan.',
    ],
  },
  {
    title: 'Fitur Utama',
    subsections: [
      {
        title: 'Beranda',
        bullets: [
          'Ringkasan progres selesai dan hitungan tugas per status.',
          'Indikator deadline hari ini dan daftar tugas terdekat.',
          'Kartu mata kuliah yang membuka daftar tugas terfilter.',
        ],
      },
      {
        title: 'Tugas dan PR',
        bullets: [
          'Cari berdasarkan judul, deskripsi, mata kuliah, atau kategori.',
          'Filter status dan mata kuliah serta pengelompokan berdasarkan deadline.',
          'Tambah, lihat detail, edit, ubah status, dan hapus tugas.',
          'Dialog konfirmasi sebelum tugas dihapus.',
        ],
      },
      {
        title: 'Profil',
        bullets: [
          'Menampilkan identitas mahasiswa dan ringkasan statistik tugas.',
          'Menyediakan konteks pengguna untuk pengalaman aplikasi.',
        ],
      },
    ],
  },
  {
    title: 'Alur Penggunaan',
    paragraphs: [
      'Pengguna membuka aplikasi pada Beranda, lalu dapat masuk ke daftar tugas, memilih tugas untuk melihat detail, atau membuat tugas baru. Form memvalidasi masukan sebelum menyimpan. Status tugas dapat diubah dari detail atau kartu tugas. Penghapusan memerlukan konfirmasi. Setelah perubahan tersimpan, layar terkait menampilkan data terbaru.',
    ],
    image: 'flowchart-custom.png',
    caption: 'Gambar 1. Alur penggunaan aplikasi Kuliahku.',
  },
  {
    title: 'Model Data dan Validasi',
    bullets: [
      'Tugas memiliki identitas, judul, deskripsi, mata kuliah, kategori, deadline, status, dan waktu pencatatan.',
      'Status yang digunakan adalah Belum, Proses, dan Selesai.',
      'Tugas dikelompokkan menjadi Terlambat, Hari ini, Mendatang, atau Selesai.',
      'Input tugas divalidasi sebelum perubahan disimpan.',
      'Penyimpanan lokal menggunakan AsyncStorage dan ditujukan untuk pemakaian pada perangkat.',
    ],
  },
  {
    title: 'Antarmuka dan Aksesibilitas',
    paragraphs: [
      'Antarmuka menggunakan palet biru, kartu ringkas, hierarki tipografi yang jelas, dan navigasi tab. Aksi penting dapat dijangkau dari beranda dan daftar tugas. Komponen interaktif menyediakan label aksesibilitas untuk membantu pengguna teknologi bantu.',
      'Tampilan dirancang untuk orientasi portrait. Ukuran layar dan skala font perangkat tetap perlu diuji pada beberapa perangkat Android sebelum distribusi yang lebih luas.',
    ],
  },
  {
    title: 'Pengujian dan Status',
    bullets: [
      'Pemeriksaan TypeScript aplikasi mobile telah dijalankan dan dinyatakan lolos pada tahap sebelumnya.',
      'Build Android release menghasilkan APK; status instalasi, peluncuran, dan screenshot emulator dicatat berdasarkan hasil verifikasi.',
      'Pemeriksaan manual pada emulator mencakup peluncuran aplikasi, tampilan beranda, navigasi tab, serta penampilan daftar tugas.',
    ],
  },
  {
    title: 'Kesimpulan dan Pengembangan Lanjutan',
    paragraphs: [
      'Kuliahku menyediakan alur inti untuk mencatat dan memantau tugas perkuliahan pada perangkat mobile. Dashboard, filter, detail, dan penyimpanan lokal mendukung penggunaan sehari-hari tanpa ketergantungan koneksi.',
      'Pengembangan berikutnya dapat mencakup sinkronisasi cloud, autentikasi, pengingat deadline, ekspor/cadangan data, dan pengujian aksesibilitas serta kompatibilitas pada lebih banyak ukuran layar.',
    ],
  },
];

const colors = {
  navy: '173B68',
  blue: '2563EB',
  muted: '64748B',
};

function docParagraph(text, options = {}) {
  return new Paragraph({
    spacing: { after: 140, line: 300 },
    children: [new TextRun({ text, font: 'Inter', size: 22, color: '243247' })],
    ...options,
  });
}

const screenshotDefinitions = [
  { fileName: 'android-home.png', caption: 'Tampilan dashboard Beranda.' },
  { fileName: 'android-tasks.png', caption: 'Tampilan daftar Tugas dan PR.' },
];

async function getAvailableScreenshots() {
  const screenshots = [];
  for (const definition of screenshotDefinitions) {
    const filePath = path.join(assetDir, definition.fileName);
    try {
      await access(filePath);
      screenshots.push({ ...definition, data: await readFile(filePath) });
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return screenshots;
}

async function getApkStatus() {
  const apkPath = path.join(
    reportDir,
    '..',
    'mobile',
    'android',
    'app',
    'build',
    'outputs',
    'apk',
    'release',
    'app-release.apk',
  );
  try {
    const apk = await stat(apkPath);
    const screenshots = await getAvailableScreenshots();
    const verification =
      screenshots.length > 0
        ? `Emulator berhasil menjalankan aplikasi; ${screenshots.length} screenshot asli dilampirkan.`
        : 'Verifikasi instalasi dan peluncuran emulator belum tercatat.';
    return `APK release tersedia di mobile/android/app/build/outputs/apk/release/app-release.apk (${(apk.size / (1024 * 1024)).toFixed(1)} MB). ${verification}`;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return 'APK release belum tersedia; build Android perlu diselesaikan sebelum instalasi dan screenshot emulator dapat diverifikasi.';
  }
}

async function buildDocx() {
  const logo = await readFile(path.join(assetDir, 'uib-logo-blue.png'));
  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1500, after: 500 },
      children: [new ImageRun({ data: logo, transformation: { width: 150, height: 150 } })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 250, after: 220 },
      children: [new TextRun({ text: 'LAPORAN PROYEK', bold: true, font: 'Inter', size: 24, color: colors.blue })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [new TextRun({ text: 'KULIAHKU', bold: true, font: 'Inter', size: 44, color: colors.navy })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 180 },
      children: [new TextRun({ text: 'Aplikasi Mobile Pengelolaan Tugas Kuliah', font: 'Inter', size: 24, color: colors.muted })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 900, after: 100 },
      children: [new TextRun({ text: 'Disusun oleh', font: 'Inter', size: 20, color: colors.muted })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: 'Remansson Lim', bold: true, font: 'Inter', size: 26, color: colors.navy })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: 'Information Technology · 2532001 · 3TIMA', font: 'Inter', size: 20, color: colors.muted })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 850, after: 120 },
      children: [new TextRun({ text: 'Universitas Internasional Batam', bold: true, font: 'Inter', size: 23, color: colors.navy })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: 'November 2026', font: 'Inter', size: 20, color: colors.muted })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ text: 'Daftar Isi', heading: HeadingLevel.HEADING_1 }),
    ...sections.map((section, index) =>
      docParagraph(`${index + 1}. ${section.title}`, { spacing: { after: 80 } }),
    ),
    new Paragraph({ children: [new PageBreak()] }),
  ];

  for (const [index, section] of sections.entries()) {
    children.push(new Paragraph({ text: `${index + 1}. ${section.title}`, heading: HeadingLevel.HEADING_1 }));
    for (const paragraph of section.paragraphs ?? []) children.push(docParagraph(paragraph));
    for (const bullet of section.bullets ?? []) {
      const verifiedBullet =
        section.title === 'Pengujian dan Status' && bullet.startsWith('Build Android release')
          ? await getApkStatus()
          : bullet;
      children.push(
        new Paragraph({
          bullet: { indent: 360 },
          spacing: { after: 100, line: 280 },
          children: [new TextRun({ text: verifiedBullet, font: 'Inter', size: 21, color: '243247' })],
        }),
      );
    }
    for (const subsection of section.subsections ?? []) {
      children.push(new Paragraph({ text: subsection.title, heading: HeadingLevel.HEADING_2 }));
      for (const bullet of subsection.bullets) {
        children.push(
          new Paragraph({
            bullet: { indent: 360 },
            spacing: { after: 100, line: 280 },
            children: [new TextRun({ text: bullet, font: 'Inter', size: 21, color: '243247' })],
          }),
        );
      }
    }
    if (section.image) {
      const image = await readFile(path.join(assetDir, section.image));
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 180, after: 100 },
          children: [new ImageRun({ data: image, transformation: { width: 470, height: 505 } })],
        }),
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 180 },
          children: [new TextRun({ text: section.caption, italics: true, font: 'Inter', size: 18, color: colors.muted })],
        }),
      );
    }
  }

  const screenshots = await getAvailableScreenshots();
  if (screenshots.length > 0) {
    children.push(new Paragraph({ text: 'Lampiran: Screenshot Emulator', heading: HeadingLevel.HEADING_1 }));
    for (const [index, screenshot] of screenshots.entries()) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: screenshot.data, transformation: { width: 240, height: 533 } })],
        }),
      );
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: `Gambar ${index + 2}. ${screenshot.caption}`, italics: true, font: 'Inter', size: 18, color: colors.muted })],
        }),
      );
    }
  }

  const doc = new Document({
    creator: 'Kuliahku',
    title: 'Laporan Proyek Kuliahku',
    description: 'Laporan aplikasi mobile pengelolaan tugas kuliah',
    styles: {
      default: { document: { run: { font: 'Inter', size: 22, color: '243247' } } },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          run: { font: 'Inter', size: 30, bold: true, color: colors.navy },
          paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 0 },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          run: { font: 'Inter', size: 24, bold: true, color: colors.blue },
          paragraph: { spacing: { before: 220, after: 120 }, outlineLevel: 1 },
        },
      ],
    },
    sections: [{ properties: {}, children }],
  });

  await writeFile(path.join(reportDir, `${outputName}.docx`), await Packer.toBuffer(doc));
}

function wrapText(text, font, size, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function buildPdf() {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(await readFile(path.join(assetDir, 'uib-logo-blue.png')));
  const pageSize = [595.28, 841.89];
  const margin = 52;
  let page;
  let y;

  const addPage = () => {
    page = pdf.addPage(pageSize);
    y = pageSize[1] - margin;
    return page;
  };
  const writeParagraph = (text, { size = 10.5, font = regular, color = rgb(0.14, 0.19, 0.27), indent = 0, after = 10 } = {}) => {
    const maxWidth = pageSize[0] - margin * 2 - indent;
    const lines = wrapText(text, font, size, maxWidth);
    const lineHeight = size * 1.48;
    if (y - lines.length * lineHeight < margin) addPage();
    for (const line of lines) {
      page.drawText(line, { x: margin + indent, y: y - size, size, font, color });
      y -= lineHeight;
    }
    y -= after;
  };
  const writeHeading = (text, level = 1) => {
    const size = level === 1 ? 17 : 12;
    if (y - 44 < margin) addPage();
    y -= level === 1 ? 10 : 4;
    page.drawText(text, {
      x: margin,
      y: y - size,
      size,
      font: bold,
      color: level === 1 ? rgb(0.09, 0.23, 0.41) : rgb(0.14, 0.39, 0.87),
    });
    y -= size + 12;
  };

  addPage();
  page.drawImage(logo, { x: (pageSize[0] - 140) / 2, y: 545, width: 140, height: 140 });
  page.drawText('LAPORAN PROYEK', { x: 220, y: 510, size: 13, font: bold, color: rgb(0.14, 0.39, 0.87) });
  page.drawText('KULIAHKU', { x: 175, y: 455, size: 31, font: bold, color: rgb(0.09, 0.23, 0.41) });
  page.drawText('Aplikasi Mobile Pengelolaan Tugas Kuliah', {
    x: 105,
    y: 425,
    size: 14,
    font: regular,
    color: rgb(0.39, 0.45, 0.55),
  });
  page.drawText('Disusun oleh', { x: 255, y: 335, size: 11, font: regular, color: rgb(0.39, 0.45, 0.55) });
  page.drawText('Remansson Lim', { x: 222, y: 309, size: 16, font: bold, color: rgb(0.09, 0.23, 0.41) });
  page.drawText('Information Technology | 2532001 | 3TIMA', {
    x: 153,
    y: 282,
    size: 10,
    font: regular,
    color: rgb(0.39, 0.45, 0.55),
  });
  page.drawText('Universitas Internasional Batam', {
    x: 174,
    y: 218,
    size: 13,
    font: bold,
    color: rgb(0.09, 0.23, 0.41),
  });
  page.drawText('November 2026', { x: 249, y: 192, size: 10, font: regular, color: rgb(0.39, 0.45, 0.55) });

  addPage();
  writeHeading('Daftar Isi');
  sections.forEach((section, index) => writeParagraph(`${index + 1}. ${section.title}`, { size: 10, after: 3 }));

  for (const [index, section] of sections.entries()) {
    if (index > 0) addPage();
    writeHeading(`${index + 1}. ${section.title}`);
    for (const paragraph of section.paragraphs ?? []) writeParagraph(paragraph);
    for (const bullet of section.bullets ?? []) {
      const verifiedBullet =
        section.title === 'Pengujian dan Status' && bullet.startsWith('Build Android release')
          ? await getApkStatus()
          : bullet;
      writeParagraph(`- ${verifiedBullet}`, { indent: 10, after: 6 });
    }
    for (const subsection of section.subsections ?? []) {
      writeHeading(subsection.title, 2);
      for (const bullet of subsection.bullets) writeParagraph(`- ${bullet}`, { indent: 10, after: 6 });
    }
    if (section.image) {
      const image = await pdf.embedPng(await readFile(path.join(assetDir, section.image)));
      const maxWidth = pageSize[0] - margin * 2;
      const maxHeight = 440;
      const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      if (y - height < margin) addPage();
      page.drawImage(image, { x: (pageSize[0] - width) / 2, y: y - height, width, height });
      y -= height + 10;
      writeParagraph(section.caption, { size: 9, after: 4 });
    }
  }

  const screenshots = await getAvailableScreenshots();
  if (screenshots.length > 0) {
    addPage();
    writeHeading('Lampiran: Screenshot Emulator');
    for (const [index, screenshotData] of screenshots.entries()) {
      const screenshot = await pdf.embedPng(screenshotData.data);
      const maxWidth = 280;
      const maxHeight = 650;
      const scale = Math.min(maxWidth / screenshot.width, maxHeight / screenshot.height);
      const width = screenshot.width * scale;
      const height = screenshot.height * scale;
      if (y - height < margin) addPage();
      page.drawImage(screenshot, { x: (pageSize[0] - width) / 2, y: y - height, width, height });
      y -= height + 14;
      writeParagraph(`Gambar ${index + 2}. ${screenshotData.caption}`, { size: 9 });
    }
  }

  const bytes = await pdf.save();
  await writeFile(path.join(reportDir, `${outputName}.pdf`), bytes);
}

if (!['all', 'pdf', 'docx'].includes(format)) {
  throw new Error(`Unknown output format: ${format}. Expected all, pdf, or docx.`);
}
if (format !== 'pdf') await buildDocx();
if (format !== 'docx') await buildPdf();
