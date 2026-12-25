# 09 · PDF CV & Portfolio otomatis

Alasan teknis: ADR 0003.

## 1. Cara kerja

1. Astro membuat halaman khusus cetak: `/print/cv/`, `/id/print/cv/`, `/print/portfolio/`, `/id/print/portfolio/` (tidak ada di navigasi, `noindex`, tidak dilacak analytics).
2. Setelah `astro build`, `scripts/generate-pdf.ts` (`bun run pdf`, otomatis di akhir `bun run build`) menyajikan folder build secara lokal dengan `Bun.serve` (port acak, menolak path di luar folder build), membuka setiap halaman cetak dengan Playwright Chromium, menunggu font termuat, lalu `page.pdf({ preferCSSPageSize, printBackground, tagged, outline })`. Ukuran kertas dan margin berasal dari `@page` di `src/layouts/PrintLayout.astro`.
   Untuk CV umum dan Portfolio (EN dan ID), halaman pertamanya juga disimpan sebagai gambar di `downloads/previews/*.webp` (`scripts/lib/pdf-preview.ts`, lebar 272 px) untuk kartu panel kanan. Build gagal, tanpa menulis gambar, bila teks halaman itu cocok dengan pola nomor HP.
3. Hasilnya disimpan di `<BUILD_OUT_DIR>/downloads/` (default `dist/downloads/`). Nama file dan URL dibuat oleh `src/lib/downloads.ts`, yang juga dipakai tombol download, sehingga tidak bisa berbeda:

| File | Isi |
|---|---|
| `Harry-Mardika-CV-EN.pdf` | CV, English |
| `Harry-Mardika-CV-ID.pdf` | CV, Bahasa Indonesia |
| `Harry-Mardika-Portfolio-EN.pdf` | Portfolio, English |
| `Harry-Mardika-Portfolio-ID.pdf` | Portfolio, Bahasa Indonesia |

Nama file stabil agar tautan tidak pernah rusak.

Tombol unduh ada di panel kanan setiap halaman, di bagian kontak beranda, dan di halaman About (EN/ID), dengan atribut `download` dan `data-download="cv|portfolio"`.

## 2. Aturan CV (ramah ATS)

- A4, margin 12–15 mm, **satu kolom**, maksimal 2 halaman.
- Teks asli yang bisa dipilih (bukan gambar). Tanpa tabel tata letak, ikon sebagai pengganti teks, grafik skill bar, atau foto.
- Judul bagian standar, dengan urutan (keputusan pemilik 2026-10-07): Summary, Education, Skills, Experience, Publications (T17.0b, tampil bila ada isi), Leadership & teaching, Training, Awards, Certifications. Gelar yang punya IPK diberi baris "Transcript and diploma available on request" (D35).
- Teks **hitam** (`--print-ink`) di atas putih, tidak memakai warna tema. Yang tebal: nama, judul entri, nama grup skill, dan frasa yang ditandai `**…**` di konten (docs/04 §6). Daftar Awards dan Certifications sengaja polos (keputusan pemilik 2026-10-07): jika semua baris tebal, tidak ada yang menonjol.
- Header: nama, kota, email, LinkedIn, GitHub, URL website. **Tanpa nomor HP.**
- Isi: item dengan `show_on_cv: true`, sertifikat yang masih berlaku, urutan terbaru dulu.
- Font: Plus Jakarta Sans (body) dan Young Serif (nama saja), keduanya di-embed. Ukuran 8,6 pt agar muat 2 halaman seperti CV asli.
- PDF ber-*tag* (struktur heading terbaca ATS dan pembaca layar). Metadata: judul dokumen dari `<title>` (mis. "Harry Mardika · CV"). *Author/keywords* tidak diisi: Chromium tidak mendukungnya dan tidak sebanding dengan menambah library PDF.

## 2a. Varian CV per posisi (Fase 10, D10)

- Didefinisikan di `content/cv-variants.yaml` (docs/04). Halaman cetaknya `/print/cv/<id>/` dan `/id/print/cv/<id>/`, memakai template CV umum yang sama (`CvDocument.astro`) dengan baris peran, ringkasan, urutan bagian, poin yang dipilih varian (`applyVariant`), dan bagian proyek pilihan bila varian mengisinya (T16.5). Teks PDF tidak boleh mengubah tanda hubung menjadi tanda minus (fitur kontekstual font dimatikan di `CvDocument.astro`; dicek `pdf.spec.ts`).
- `scripts/generate-pdf.ts` mencetaknya saat build ke `downloads/cv/`, mis. `/downloads/cv/Harry-Mardika-CV-Data-Engineer-EN.pdf`. Aturan sama dengan CV umum: ≤ 2 halaman, ≤ 1 MB, teks bisa dipilih, tanpa nomor HP (dites per varian di `tests/e2e/pdf.spec.ts`).
- Didaftar di halaman **`/cv/`** ("CV per posisi", EN + ID) yang ditautkan di **footer** ("Resumes" / "Resume") di samping "Statistik situs" (keputusan pemilik, D10). Halaman itu noindex dan `robots.txt` melarang `/downloads/cv/`, jadi varian tidak muncul di hasil pencarian; unduhan tercatat di statistik sebagai `download-cv`.

## 3. Aturan Portfolio (visual)

- A4 landscape. Isi: sampul (foto, peran), profil singkat, Journey, proyek `featured: true` (urut `order`) dengan angka unggulan, skills, kontak.
- Memakai token warna tema (hijau/amber). Boleh berisi gambar, dengan ukuran total < 3 MB.
- **Gambar proyek (T17.4):** halaman proyek unggulan dan setiap kartu "More projects" (8 per halaman, maks. 16) memuat **sampul dan gambar hasil** dari `images`. Dicetak sebagai JPEG, karena Chromium menyalin JPEG apa adanya sedangkan WebP membengkak di dalam PDF.
- **Studi kasus panjang** (isi > 2.500 karakter, mis. Decklify) memakai dua halaman: bagian pertama + diagram, lalu sisanya dalam dua kolom. `print.spec.ts` memastikan tidak ada teks yang terpotong.

## 4. Kriteria kualitas

- **Anggaran ukuran** ditegakkan oleh skrip (build gagal jika dilampaui): CV < 1 MB, Portfolio < 3 MB. Saat ini ±230 KB dan ±1,6 MB.
- **Tes e2e** (`tests/e2e/pdf.spec.ts`, membaca PDF dengan pdf.js): file tersedia, ukuran sesuai anggaran, CV ≤ 2 halaman, Portfolio ≤ 10 halaman, judul dokumen benar, teks bisa diekstrak (termasuk teks ID), dan **tidak ada pola nomor telepon**.
- Tes halaman cetak (`tests/e2e/print.spec.ts`): struktur ATS, tanpa gambar di CV, noindex, tema terang, semua kartu proyek muat.
- Jika konten bertambah dan CV menjadi 3 halaman, tes e2e gagal: pindahkan item kurang penting ke `show_on_cv: false`.
- Dicek manual dengan ATS checker gratis sebelum rilis besar.
- **Butuh Chromium Playwright** saat build (lokal: `bunx playwright install chromium`; Docker: T6.1).
