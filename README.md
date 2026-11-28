# Kuliahku

Aplikasi mobile untuk mengatur tugas kuliah secara lokal di perangkat. Web lama hanya disimpan sebagai referensi UI.

## Struktur proyek

- `mobile/` — aplikasi Expo utama, layar, data lokal, dan penyimpanan AsyncStorage.
- `src/`, `public/`, `index.html`, `vite.config.ts` — referensi UI web; tidak terhubung ke backend.
- `report/` — laporan proyek dan sumber pembuatannya.

## Menjalankan aplikasi

Pasang Node.js LTS terlebih dahulu, lalu buka terminal baru agar `node` dan `npm` masuk ke PATH. Aplikasi tidak membutuhkan server atau database.

```powershell
cd mobile
npm install
npm run web
```

Untuk Android gunakan `npm start`, lalu tekan `a`. Perintah `npm run typecheck` tersedia untuk pemeriksaan tipe.

Referensi web dapat dibuka terpisah dengan `npm run dev:web-reference` dari folder utama.
