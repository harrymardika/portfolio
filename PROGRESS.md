# PROGRESS

> Satu-satunya sumber kebenaran tentang status proyek. **Perbarui setiap kali menyelesaikan atau menghentikan tugas.**
> Legenda: `[ ]` belum · `[~]` sedang dikerjakan (tulis siapa) · `[x]` selesai · `[!]` terblokir (tulis alasannya)

**Terakhir diperbarui:** 2026-12-25 · **Fase aktif:** Fase 22 (v2.3) · **Tugas berikutnya:** T22.1; T20.4 butuh perangkat pemilik

## Ringkasan

| Fase | Tujuan | Status |
|---|---|---|
| 0 | Fondasi: dokumentasi, keputusan, data konten | ✅ Selesai |
| 1 | Scaffold aplikasi, tooling, skema konten, i18n, layout dasar | ✅ Selesai |
| 2 | Halaman & UI (hero kartu 3D, journey 3D, proyek, about, kontak) | ✅ Selesai |
| 3 | Sinkronisasi proyek dari GitHub | ✅ Selesai (run terjadwal tiap 6 jam berjalan sejak 2026-10-06) |
| 4 | Generate PDF CV & Portfolio | ✅ Selesai |
| 5 | Statistik bawaan di situs & link pelacak (ADR 0009) | ✅ Selesai |
| 6 | Docker, CI/CD, deploy ke home server | ✅ Selesai: online di server Debian 13 sejak 2026-10-06 |
| 7 | Kualitas: SEO, a11y, performa, header keamanan | ✅ Selesai (Lighthouse ≥ 90/95 di CI, Observatory A+) |
| 8 | Otomasi lanjutan: CMS, draf konten oleh AI | ✅ Selesai |
| 9 | Personal branding & konten: positioning, skill, terjemahan studi kasus, kesan & pesan (`docs/11-roadmap.md` §A, C, D, F) | ✅ Selesai 2026-10-08 (rilis 1.1.0) |
| 10 | CV per posisi (§B) | ✅ Selesai 2026-10-08 (rilis 1.2.0) |
| 11 | Chatbot "Tanya Harry" di sudut (§E) | ✅ Selesai 2026-10-09 (rilis 1.3.0; chatbot tayang) |
| 12 | Formulir kesan & pesan bermoderasi (§F) | ✅ Selesai 2026-10-09 (rilis 1.4.0; formulir tayang) |
| 13 | Tampilan baru Giok → Nila dan beranda "satu ruang" 3D (§H, §I) | ✅ Selesai 2026-10-10 (rilis 1.5.0) |
| 14 | Beranda "full 3D" persis artifact: ruangan selayar penuh, kamera bergerak (§H2, D22) | ✅ Selesai 2026-10-13 (rilis 1.6.0) |
| 15 | ~~Halaman lain (Projects, About, Statistik, 404) dalam ruang 3D yang sama (§H)~~ | ❌ Dibatalkan 2026-10-28 (D23, digantikan versi 2) |
| 16 | Perbaikan dan konten: deploy, Kind words, PIMNAS dan Decklify, evaluasi CV per posisi, tracker issue, AI editor Kind words (`docs/12-v2.md` §A–C2) | ✅ Selesai 2026-10-30 (rilis 1.6.1 dan 1.7.0) |
| 17 | Gambar proyek (3 per proyek) dan Portfolio PDF bergambar (`docs/12-v2.md` §D) | ✅ Selesai 2026-12-24 (rilis 2.1.0, bersama Fase 19) |
| 18 | **Versi 2**: tampilan ala lamalama.com, ruangan 3D diganti (`docs/12-v2.md` §E, ADR 0021) | ✅ Selesai, rilis **2.0.0** tayang 2026-12-20 (PR #40, tag `v2.0.0`) |
| 19 | **v2.1**: kesetiaan penuh pada lamalama.com: skala huruf, loader, kursor, gerak saat scroll, transisi halaman, halftone, logo (`docs/13-v2-fidelity.md`, ADR 0025) | ✅ Selesai 2026-12-24 (rilis 2.1.0) |
| 20 | Perapian setelah 2.1.0: koreksi isi, panel kanan, bersih-bersih, uji Firefox/Safari, gambar untuk draf AI | Berjalan |
| 21 | **v2.2**: loader lebih lama, efek scroll halftone, tanpa indentasi, logo organisasi dan gambar (`docs/14-v2.2-motion-visuals.md`) | ✅ Selesai 2026-12-25 (rilis 2.2.0) |
| 22 | **v2.3**: bilah jam dan hero yang diam di layar, loader mulus, enam logo (`docs/15-v2.3-scroll-loader-logos.md`) | Berjalan |

Progres keseluruhan: **Fase 0–14 dan 16 selesai (Fase 15 dibatalkan); situs online sejak 2026-10-06, chatbot dan formulir kesan & pesan sejak 2026-10-09, tampilan Giok → Nila sejak 2026-10-10, beranda "full 3D" sejak 2026-10-13, Decklify lengkap, CV per posisi dengan proyek pilihan, tracker permintaan, dan AI editor Kind words sejak 2026-10-30 (rilis 1.7.0). Berikutnya Fase 17–18 (versi 2): `docs/12-v2.md`**

---

## Fase 0–16 ✅

Semua tugas Fase 0–16 sudah selesai (Fase 15 dibatalkan). Daftar tugas lengkap beserta kriterianya dipindah ke [`docs/progress-archive.md`](docs/progress-archive.md#daftar-tugas-fase-016) agar file ini ringkas.

## Fase 17: Gambar proyek dan Portfolio PDF bergambar (`docs/12-v2.md` §D; D25)

Tiga gambar per studi kasus (sampul, diagram, hasil), jujur dan dibuat skrip; tidak ada angka atau tampilan rekaan.

**Sisipan mendesak (permintaan pemilik 2026-11-09, independen, dikerjakan sebelum T17.1):**

- [x] **T17.0** Hotfix: deploy jalan lagi (rilis 1.7.1)
  - Penyebab: sejak 2026-11-04 setiap Deploy gagal di langkah `knowledge`: setelah 14 draf studi kasus di-merge, `knowledge-compact.json` ±5.107 token (data asli) / ±5.205 (fixture e2e), di atas anggaran 5.000. Situs live belum memuat 14 studi kasus itu.
  - Kriteria: versi ringkas memakai baris pendek (judul, tahun, tag) untuk studi kasus yang tidak `featured` (ringkasan tetap di versi lengkap), sehingga tiap studi kasus baru menambah ±20 token, bukan ±80; batas 5.000 tidak dinaikkan; ADR baru mengubah sebagian ADR 0022; tes unit; `bun run build` (data asli) dan `bun run verify` lulus; Deploy sukses dan live dicek.
- [x] **T17.0b** Bagian Publikasi (D33)
  - Kriteria: `content/publications.yaml` (judul, penulis, jurnal, volume/nomor, tahun, DOI/URL, status `published`/`submitted`, tautan ke studi kasus) dengan skema Zod dan Pages CMS; bagian "Publications/Publikasi" di About, CV umum + 7 varian, dan Portfolio PDF (EN/ID); chatbot mengetahuinya; studi kasus `aksara-jawa-yolo` EN/ID menautkan DOI; isi pertama: artikel JSCE Vol 7 No 4 (Okt 2026), DOI 10.61628/jsce.v7i4.2904; CV tetap ≤ 2 halaman.
- [x] **T17.0c** Sertifikat BNSP, Penulisan Ilmiah, dan catatan ijazah (D34–D36)
  - Kriteria: `certifications.yaml` memuat BNSP "Associate Data Scientist (Ilmuwan Data Madya)", LSP Universitas Gunadarma atas nama BNSP, terbit 2026-07, berlaku s.d. 2029-07, nomor sertifikat sebagai `credential_id`; disebut di ringkasan CV varian Data Scientist dan AI/ML; Penulisan Ilmiah (PI, 2025) "Aplikasi Chatbot Akademik Berbasis RAG …" sebagai poin di Pendidikan yang menautkan studi kasus Chatbot RAG; CV menulis "Transcript and diploma available on request" tanpa mengunggah dokumen; NPM, tempat/tanggal lahir, dan nomor ijazah tidak masuk repo; CV tetap ≤ 2 halaman.
  - Catatan penutupan (temuan reviewer): (1) poin PI tidak bisa memuat tautan (teks poin hanya mendukung tebal), jadi tautannya dibalik: studi kasus Chatbot RAG EN/ID menyebut PI dengan judul lengkap. (2) Penerbit ditulis `BNSP` saja (LSP Universitas Gunadarma ada di komentar YAML), karena nama lembaga yang lebih panjang membuat CV ID kembali 3 halaman. Ubah bila pemilik ingin LSP tampil.
- [x] **T17.0d** Tautan artikel JSCE dan CV tanpa nama penulis (permintaan pemilik 2026-11-09, rilis 1.7.3)
  - Kriteria: DOI belum aktif di doi.org, jadi semua tautan artikel (About, CV, studi kasus aksara EN/ID) ke `https://journal.unpacti.ac.id/index.php/JSCE/article/view/2904`; `url` didahulukan atas DOI; DOI tetap ditulis dan tautannya ke halaman artikel (About, CV, Portfolio PDF, studi kasus); CV tanpa nama penulis; `bun run verify` lulus; live dicek.

- [x] **T17.0e** Profil Google Scholar dan ResearchGate (#36, permintaan pemilik)
  - Kriteria: tautan di kontak, footer, dan `sameAs`; CV hanya menambah Google Scholar; klik keluar tercatat di statistik.

- [x] **T17.0f** Pekerjaan saat ini: AI Product Intern di XLSMART (permintaan pemilik, *independen*)
  - Kriteria: entri `experience.yaml` (2026-11 s.d. sekarang) tampil paling atas di About dan CV; poin ditulis umum karena perjanjian magang menjaga kerahasiaan produk; CV umum EN/ID tetap 2 halaman; tes urutan pengalaman membaca `content/`, bukan nama peran tetap.

- [x] **T17.0g** Nama resmi XLSMART dan poin CV yang lebih rapi (#38, permintaan pemilik, *independen*)
  - Kriteria: `organization` = "PT XLSMART Telecom Sejahtera Tbk" (pilihan pemilik: nama resmi di semua tempat); poin ditulis ulang menjadi 3 hanya dari fakta yang sudah ada (tanpa info rahasia atau rekaan), tiap poin bisa berdiri sendiri di varian CV; CV EN/ID dan 7 varian tetap ≤ 2 halaman (`pdf.spec.ts`).

- [x] **T17.1** Skema dan tampilan gambar proyek
  - Kriteria: field `images` di frontmatter studi kasus (`src`, `alt` EN/ID, `kind`: `cover`/`diagram`/`result`) di skema + Pages CMS; galeri di halaman studi kasus (EN/ID, `loading="lazy"` di luar layar pertama, ukuran tetap tanpa CLS); sampul di daftar Projects; tes: setiap gambar ada filenya dan punya `alt` EN; dua gambar lama (reclaimyt, dompet-juara) dipakai; tes tidak mengasumsikan jumlah proyek.
- [x] **T17.2** Skrip `scripts/generate-project-visuals.ts`: skrip dan 2 contoh selesai 2026-12-24, **gaya disetujui pemilik 2026-12-24**
  - Kriteria: pola `generate-og.ts` (halaman template Astro + Chromium Playwright → WebP), tanpa dependency baru; masukan `content/media/projects/<slug>/visuals.yaml` (motif sampul, simpul/panah diagram, data grafik) divalidasi skema; warna dari token desain; hasil di-commit; dijalankan ulang menghasilkan file yang sama; diuji pada 2 proyek dan ditinjau pemilik sebelum T17.3.
- [x] **T17.3** Isi gambar untuk semua studi kasus: selesai 2026-12-24, 36 studi kasus; gambar asli Reclaimyt dan Dompet Juara tetap dipakai; **disetujui pemilik** (D62). Belum: draf AI (T8.2) belum membuat `visuals.yaml` sendiri, jadi draf baru harus diberi gambar sebelum di-merge (tes `tests/unit/visuals/` menolaknya)
  - Kriteria: setiap studi kasus terbit punya tepat 3 gambar; data diagram dan grafik hanya dari studi kasus/repo (sumber dicatat di `visuals.yaml`); tes "setiap studi kasus terbit punya 3 gambar" diaktifkan; dikerjakan per batch (±7 proyek) dan tiap batch ditinjau pemilik; draf AI baru (T8.2) ikut membuat `visuals.yaml`.
- [x] **T17.4** Portfolio PDF bergambar: selesai 2026-12-24 (10 halaman, ±1,6 MB); sekalian memperbaiki isi Decklify yang terpotong
  - Kriteria: setiap proyek di Portfolio PDF EN/ID menampilkan sampul dan gambar hasil (diagram bila muat); ukuran PDF wajar (target dicatat di `docs/09-pdf-generation.md`); CV PDF dan tujuh varian tetap tanpa gambar (ATS); tes PDF diperbarui.

---
- [x] **T17.5** Penutupan Fase 17 (AGENTS.md §2a), **digabung ke T19.Z, rilis 2.1.0** (D57; semula 1.8.0)
  - Kriteria: seperti T13.7; `docs/04-content-guide.md` menjelaskan `images` dan `visuals.yaml`; laporan ke pemilik.

## Fase 18: Versi 2, tampilan ala lamalama.com (`docs/12-v2.md` §E; ADR 0021; D23, D28)

Aturan untuk semua tugas Fase 18:
- **Fitur lama tidak boleh hilang** (`docs/11-roadmap.md` §I, `tests/e2e/feature-inventory.spec.ts`); tes lama hanya boleh disesuaikan bila yang dicek tetap setara.
- Situs utuh tanpa JS; reduced motion dihormati; Lighthouse ≥ 90/95; kontras ≥ 4,5:1 di kedua tema; halaman cetak dan PDF tidak berubah.
- Hanya bahasa desain lamalama yang ditiru; logo, foto, teks, dan aset mereka tidak dipakai.
- Semua tugas di branch `phase/18`, merge ke `main` sekali di T18.8 (situs live tidak pernah setengah jadi). Setiap tugas tampilan dicek di desktop dan HP, gelap dan terang.
- **Cara kerja (permintaan pemilik 2026-12-20):** rencana dan review oleh Opus; satu agent manajer (Sonnet) membagi tugas, menggabungkan, dan menjalankan `bun run verify`; pekerja paralel (Haiku) masing-masing di git worktree sendiri dengan **file yang tidak tumpang tindih**; kunci teks UI (`src/lib/i18n/`) hanya diubah manajer. Spesifikasi: `docs/12-v2.md` §E2.

- [x] **T18.0** Pratinjau desain v2 untuk disetujui pemilik (sebelum kode tampilan): https://claude.ai/artifact/Hg54NKQQXvVmtDhsiLq5iM, disetujui 2026-12-20 (D38–D44); spesifikasi di `docs/12-v2.md` §E2
  - Kriteria: pratinjau beranda, Projects, dan studi kasus (desktop 1440 dan HP 412, gelap dan terang) berdampingan dengan screenshot lamalama.com; keputusan yang tersisa di `docs/12-v2.md` §E dijawab pemilik (font grotesk berlisensi terbuka, warna aksen, teks navigasi pil, isi marquee, foto di hero, bentuk journey, sisa 3D); hasilnya dicatat sebagai keputusan baru di PROGRESS.
- [x] **T18.1** Fondasi: token, tipografi, tema
  - Kriteria: token baru (arang, krem, aksen) di `src/styles/tokens.css`, tema gelap bawaan dan terang lewat tombol yang ada tanpa kedip (D28); font di-self-host (Fontsource, alasan di commit); skala tipografi judul raksasa; komponen label `[ ... ]` dan chip tag; `tokens-contrast.test.ts` dan `lint:tokens` diperbarui; `docs/03-design-system.md` ditulis ulang.
- [x] **T18.2** Kerangka global: navigasi pil, panel kanan, footer
  - Kriteria: navigasi pil di tengah dengan teks per bagian (tanpa JS: teks tetap); panel kecil yang bisa dibuka-tutup (Download CV, Portfolio PDF, Tanya Harry, Leave a message) ramah keyboard dan pembaca layar; footer dengan jam live WIB (tanpa JS: tanpa jam), tautan sosial, saklar EN/ID; menu HP; chatbot dan semua tautan footer lama tetap.
- [x] **T18.3** Beranda v2 dan pelepasan ruangan 3D
  - Kriteria: hero (H1 nama + pernyataan besar), journey, deretan proyek pilihan dengan chip dan strip gambar Fase 17, marquee, Kind words, kontak; animasi titik canvas 2D setelah LCP (diam untuk reduced motion); ruangan 3D tidak dipasang lagi di beranda; tombol Download CV/Portfolio PDF dan statistik unduhan tetap; LCP < 2,5 s di HP.
- [x] **T18.4** Projects dan studi kasus
  - Kriteria: indeks Projects sebagai deretan baris (judul, chip tag/bidang, `( + )` ringkasan, strip gambar; catatan T15.1: bintang GitHub dan bidang); pencarian, filter, dan `?filter=` tetap; halaman studi kasus dengan galeri gambar besar; e2e memakai `publishedCaseStudies`.
- [x] **T18.5** Halaman lain: About, Statistik, `/cv/`, `/messages/*`, 404, OG
  - Kriteria: semua halaman memakai tampilan v2; isi About, Statistik, formulir, dan halaman tinjau tetap; gambar OG dibuat ulang; axe tanpa pelanggaran di kedua tema.
- [x] **T18.6** Gerak, aksesibilitas, performa
  - Kriteria: transisi dan hover halus dengan CSS; reduced motion; fokus keyboard terlihat; Lighthouse ≥ 90/95 di semua halaman; JS per halaman dicatat dan dibandingkan dengan 1.6.0.
- [x] **T18.7** Hapus kode lama (bagian `generate-project-visuals` ditunda ke T17.2: skripnya belum pernah ada)
  - Kriteria: `src/scenes/room/`, `earlyMode` dan `html[data-room-3d]` (beserta hash CSP-nya), token `--room-*`/Giok → Nila, dependency `three` dan `@types/three`, tes yang hanya menguji 3D (diganti tes setara bila fiturnya tetap) dihapus; `docs/02-architecture.md` §6 diselaraskan; gambar proyek dibuat ulang dengan token v2 (`generate-project-visuals`).

---
- [x] **T18.8** Penutupan Fase 18 (AGENTS.md §2a), rilis **2.0.0**
  - Kriteria: seperti T13.7; review subagent dan `/security-review` seluruh fase; screenshot berdampingan dengan lamalama.com (desktop/HP × gelap/terang); merge `phase/18` → `main`, deploy, tag `v2.0.0`, cek live; laporan ke pemilik.

## Fase 19: v2.1, kesetiaan penuh pada lamalama.com (`docs/13-v2-fidelity.md`; ADR 0025)

Rencana lengkap, hasil pengamatan, spesifikasi, dan pembagian file per pekerja ada di `docs/13-v2-fidelity.md`. Aturan Fase 18 tetap berlaku (fitur lama tidak hilang, utuh tanpa JS, reduced motion, Lighthouse ≥ 90/95, kontras, PDF tidak berubah, hanya bahasa desain yang ditiru, cara kerja Opus/Sonnet/Haiku). Branch `phase/19`, merge ke `main` sekali di T19.Z.

- [x] **T19.0** Tinjauan pemilik: semua usul D45–D56 diterima 2026-12-20 ("semua usul diterima"); Fase 17 bersamaan (D57); aturan AI (D58); ADR 0025 *Accepted*
- [x] **T19.0b** Desain logo sederhana ala lamalama (tanda piksel satu warna di grid 8×8, bukan "LL"): D56 = A (monogram **HM** berpiksel): pratinjau 3–4 varian HM, pemilik memilih satu (permintaan pemilik 2026-12-20). **Dipilih pemilik 2026-12-24: varian B "Tumpuk"** (H di atas M dalam dua tiang tebal yang sama)
- [x] **T19.1** Token, grid 12/6 kolom, skala huruf baru (H1 72 px, judul seksi 80 px, nama proyek 20 px, teks 16/1,4, label mono 10 px), font, aksen (§5.1–5.3)
- [x] **T19.1b** Logo dan favicon: `Logo.astro` di pil, favicon v1 hijau-emas diganti, PNG 32/180 px dari satu data grid, logotype di bilah info dan OG (§5.6)
- [x] **T19.2** Inti gerak `src/lib/motion/` (reveal per baris, acak teks mono, garis tergambar, media), `Button`, `MediaFrame`, smooth scroll (§5.4–5.5)
- [x] **T19.3** Loader (persen + grid piksel, sekali per sesi) dan transisi halaman dither (gelombang B, pekerja 1)
- [x] **T19.4** Pil (blur, logo piksel per seksi, teks diacak), menu yang memanjang dari pil, panel kanan yang menutup saat scroll, label kursor, bilah info (gelombang B, pekerja 2)
- [x] **T19.5** Hero halftone: skrip peta luminans, kanvas 2D dengan glitch, gangguan kursor, larut saat scroll (gelombang B, pekerja 3)
- [x] **T19.6** Beranda: intro menjorok, baris proyek yang terbuka di tempat dengan galeri, tombol lengket, "WHAT I DO.", organisasi, Journey, Kind words, kontak (gelombang C, pekerja 1)
- [x] **T19.7** Projects: judul tengah, baris bersama, bilah filter mengambang (gelombang C, pekerja 2)
- [x] **T19.8** Studi kasus: `↖ BACK TO WORK`, judul 80 px, galeri dua kolom (gelombang C, pekerja 3)
- [x] **T19.9** About (potret halftone, baris "core value") dan halaman lain (gelombang C, pekerja 4)
- [x] **T19.10** HP dan tablet (412, 768, 1024): selesai 2026-12-24; panel kanan melipat di luar layar pertama beranda (menunggu persetujuan pemilik, berbeda dari D55)
- [x] **T19.11** QA: axe, tanpa JS, reduced motion, keyboard, Lighthouse, anggaran JS, Firefox/Safari, `/security-review`: selesai 2026-12-24. Lighthouse HP 99–100 (performa), 100 (a11y); **belum**: uji langsung di Firefox dan Safari (`firefox` tidak ada di daftar izin lean-ctx, Playwright hanya punya Chromium)
- [x] **T19.Z** Penutupan Fase 19 dan Fase 17 (AGENTS.md §2a; termasuk T17.5), rilis **2.1.0**

**Fase 17 berjalan bersamaan (D57):** T17.2 di gelombang B setelah T19.1 (token baru), T17.3 per batch di gelombang B–C dengan tinjauan pemilik tiap batch, T17.4 di gelombang C, T17.5 digabung ke T19.Z.

Kriteria penerimaan, file yang terdampak, dan risiko tiap tugas: `docs/13-v2-fidelity.md` §6–8.

## Fase 20: perapian setelah 2.1.0

Tindak lanjut dari penutupan Fase 19 (permintaan pemilik 2026-12-24: tambahan masuk ke perencanaan fase berikutnya).

- [x] **T20.1** Koreksi isi: tanpa penyebutan hosting, model aplikasi leukemia (D64, D65): selesai 2026-12-24
  - Kriteria: studi kasus situs ini (EN/ID, gambar, tag, metrik) dan label status server tidak menyebut tempat atau perangkat hosting; studi kasus leukemia menyebut aplikasi Streamlit memakai MobileNetV2 + CBAM, terpisah dari tiga model yang dibandingkan, juga di diagramnya; `bun run verify` lulus.
- [x] **T20.2** Panel kanan: **tetap melipat** (D66, pilihan pemilik 2026-12-24)
  - Kriteria: pilihan dicatat sebagai keputusan; bila berubah, panel tidak menutupi teks atau tombol di 1024, 1280, dan 1440 px; tes `layout.spec.ts` diperbarui.
- [x] **T20.3** Bersih-bersih: selesai 2026-12-24 (diizinkan pemilik)
  - Kriteria: `ProjectRow.astro`, `Icon.astro`, `MediaFrame.astro`, `DownloadIcon.astro`, dan `sortingLine()` beserta tesnya dihapus setelah dipastikan tidak dipakai; worktree `portfolio-wt-*`, branch `wt/*`, dan branch `phase/19` dihapus setelah dipastikan sudah di-merge.
- [ ] **T20.4** Uji langsung di Firefox dan Safari (iPhone)
  - Kriteria: beranda, menu, panel, transisi halaman, Projects, dan formulir pesan dicoba; temuan diperbaiki atau dicatat. Butuh perangkat pemilik, atau `firefox` di daftar izin lean-ctx.
- [ ] **T20.5** Draf studi kasus AI ikut membuat `visuals.yaml` (sisa T17.3)
  - Kriteria: draf baru dari `scripts/draft-case-studies.ts` punya data gambar yang lolos skema dan hanya memakai fakta dari README, sehingga tes gambar lulus tanpa pekerjaan manual; tetap berupa pull request yang ditinjau pemilik.
- [ ] **T20.Z** Penutupan Fase 20 (AGENTS.md §2a)

## Fase 21: v2.2, gerak dan visual (`docs/14-v2.2-motion-visuals.md`)

Permintaan pemilik 2026-12-25: makin mirip lamalama.com (loader ke 100% lebih lama, transisi scroll, indentasi "I take…", logo dan gambar). Kriteria lengkap tiap tugas ada di `docs/14`. Dibangun di branch `phase/21`; merge, push, dan rilis 2.2.0 menunggu pemilik (D69). T20.4 dan T20.5 *independen*.

- [x] **T21.0a** Kontrak konten: `content/organizations.yaml`, gambar milestone
- [x] **T21.0b** E2E tanpa menonton loader di setiap tes; kunjungan pertama tetap diuji
- [x] **T21.0c** Ikon piksel per kategori
- [x] **T21.1** Loader ±6 detik (D76): angka tersendat, tahan 100%, logo tersusun, grid larut
- [x] **T21.2** Hero selayar yang larut menjadi titik saat scroll
- [x] **T21.3** Latar halftone diam di antara seksi
- [x] **T21.4** Gambar muncul abu → titik → penuh
- [x] **T21.5** Hapus indentasi "I take…" dan kutipan Kind words
- [x] **T21.6** Logo organisasi dari sumber resmi
- [x] **T21.7** Marquee berlogo
- [x] **T21.8** About lebih visual: logo dan ikon (foto besar dibatalkan pemilik, D76)
- [x] **T21.9** Pratinjau PDF di kartu panel
- [x] **T21.10** Gambar di Journey, tangkapan layar Decklify
- [x] **T21.11** Gambar halftone yang terus bergerak (hanyut, zoom, condong ke kursor, gelombang cahaya), berganti tiap 3,2 detik, bisa dijeda (D77)
- [x] **T21.12** Jejak titik di belakang kursor di semua halaman (D77)
- [x] **T21.13** About: layar pertama selayar yang bergerak, judul besar di tengah, strip gambar proyek (D77)
- [x] **T21.Z** Penutupan Fase 21 (AGENTS.md §2a) dan rilis 2.2.0

## Fase 22: v2.3, transisi scroll, loader, dan logo (`docs/15-v2.3-scroll-loader-logos.md`)

Permintaan pemilik 2026-12-25; kriteria lengkap di `docs/15` §3. Dibangun di branch `phase/22`.

- [~] **T22.1** Bilah jam yang diam di layar (Claude Code)
- [~] **T22.2** Hero selayar yang diam dan larut (Claude Code)
- [~] **T22.3** Loader mulus dan singkat (Claude Code)
- [~] **T22.4** Enam logo dari pemilik (Claude Code)
- [~] **T22.5** Hapus "Pause scrolling"
- [~] **T22.6** Kontak dan footer selayar
- [ ] **T22.7** Bersih-bersih
- [ ] **T22.Z** Penutupan Fase 22 (AGENTS.md §2a) dan rilis 2.3.0

## Keputusan pemilik

Semua keputusan D1–D7 sudah dijawab pada 2026-10-05.

| # | Pertanyaan | Keputusan |
|---|---|---|
| D1 | Lisensi | Kode **MIT** (`LICENSE`); isi `content/` *all rights reserved* |
| D2 | Teks badge status di hero | **Tidak ada** (`status_badge` kosong) |
| D3 | Latar foto | **Tetap biru** |
| D4 | Analytics | **Tanpa layanan analytics terpisah.** Statistik tampil langsung di situs (ADR 0009 menggantikan 0004; Fase 5 ditulis ulang) |
| D5 | Memilih repo GitHub | **Bisa:** `content/github.yaml` (`include`/`exclude`) dan/atau topic `portfolio` (T3.1) |
| D6 | Sertifikat Azure | **Tidak diperpanjang**, tetap tersembunyi otomatis |
| D7 | Spesifikasi server | Dibaca dari server via SSH: IdeaPad 300S-11IBR, Celeron N3050, RAM 1,8 GB, SSD 500 GB (header `docs/07-deployment.md`). OS diinstal ulang pemilik menjadi **Debian 13 (trixie)** pada 2026-10-06 (dari fastfetch pemilik); Docker 29.8.2 + Compose 5.6.0 (dibaca via SSH setelah deploy, 2026-10-06) |
| D8 | Baris peran | **AI Product Manager** di website, CV umum, Portfolio PDF, dan JSON-LD (2026-10-07). Jabatan di Pengalaman tetap faktual (Founder & CEO, AI Engineer) |
| D9 | Positioning | **AI Product Manager dengan kemampuan AI engineering**: suara produk lebih dulu (masalah pengguna, peluncuran, metrik), kemampuan AI sebagai pembeda; jalur lain lewat varian CV (2026-10-07) |
| D10 | Varian CV | **7 varian** (AI/ML, Data Scientist, Data Engineer, Data Analyst, Product Manager, Project Manager, Management Trainee; Product dan Project dipisah 2026-10-08; Data Scientist ditambah 2026-10-12). **CV per perusahaan tidak dibuat** (2026-10-07). PDF varian dibuat saat deploy di `/downloads/cv/` (pemilik tidak ingin membuatnya di laptop) dan **ditautkan di footer** lewat halaman `/cv/` "CV per posisi" (label footer: "Resumes" / "Resume", pilihan pemilik; istilah "CV" tetap dipakai di tempat lain), atas pilihan pemilik walau disarankan tetap tersembunyi; halaman tetap noindex agar hasil pencarian tetap memuat positioning utama (2026-10-08). Varian MT memakai baris peran "Informatics Graduate · Technology & Leadership" karena MT adalah program yang dilamar |
| D11 | Skill tambahan | Dikonfirmasi satu per satu (2026-10-08): SQL, Pandas/NumPy, scikit-learn, Apache Airflow, Apache Spark/PySpark, Vertex AI, BigQuery, Cloud Run, LangChain, Power BI, Tableau, Looker/Looker Studio, Figma, Jira, Notion, Scrum/Agile, Git, Linux |
| D12 | Studi kasus bahasa Indonesia | **Terjemahkan semua** studi kasus; **istilah teknis/asing tidak diterjemahkan** (mis. *false negative*, *edge deployment*, *pipeline*) (2026-10-07) |
| D15 | Kesan & pesan (dulu "testimoni") | **Langsung dengan formulir bermoderasi**: tidak ada yang tampil sebelum disetujui pemilik (2026-10-07). Fase 12 tidak lagi opsional |
| D17 | 3D tambahan | ~~Keempatnya (peta proyek, 404, rasi skill, globe pengunjung)~~ (2026-10-08). **Diganti D21** (2026-10-10): hanya 404 yang tetap |
| D13 | Asisten AI: lanjut dan letaknya | **Lanjut, sebagai chatbot mengambang di sudut kanan bawah setiap halaman** (bukan halaman cetak), dipilih setelah membandingkan pratinjau dengan versi About + tombol hero (2026-10-08) |
| D14 | Asisten AI: penyedia & penyimpanan | **Gemini utama, Groq cadangan** (batas tier gratis Groq dicek di ADR T11.1), dengan pemberitahuan privasi singkat di bawah kotak tanya; **teks pertanyaan tidak disimpan**, hanya jumlahnya di statistik privat (2026-10-08). Model chatbot diganti `gemini-3.5-flash-lite` karena kuota (ADR 0015, 2026-10-09) |
| D16 | Format angka | **Ikuti aturan baku tiap bahasa**: EN `92.5%`/`12,000`, ID `92,5%`/`12.000` (2026-10-08; menggantikan usulan "titik untuk semua") |
| D18 | Warna situs | **Giok → Nila**: ruangan berubah pelan dari hijau giok di atas ke biru nila di bawah saat scroll; tema terang memakai warna yang sama tetapi muda, tema gelap yang tua; amber tetap untuk tombol dan kotak deteksi. Menggantikan palet Hijau (ADR 0006 → ADR 0018, T13.1). Dipilih setelah membandingkan Giok, Nila, Studio, Sogan, dan tiga campuran di pratinjau (2026-10-10) |
| D19 | Judul hero | **Nama pemilik** ("Harry Mardika") sebagai H1; kalimat `headline` tampil di bawahnya tanpa kata berwarna (2026-10-10) |
| D20 | Halaman Projects | **Daftar indeks** menggantikan grid kartu; pencarian dan filter tetap (2026-10-10) |
| D21 | Arah 3D | **"Satu ruang"**: satu kanvas 3D di belakang setiap halaman, isi tetap HTML. Beranda: foto + lembar aksara Jawa, benang journey, konveyor proyek, Kind words, laptop homelab. Projects: konveyor penuh. About: dinding penghargaan. Statistik: laptop homelab. 404: kotak deteksi. Menggantikan D17 (peta embedding, rasi skill, dan globe batal) (2026-10-10) |
| D22 | Beranda "full 3D" | **Persis artifact** "satu ruang" Giok → Nila: ruangan selayar penuh, kamera bergerak mengikuti scroll (menggantikan "ditambatkan ke HTML" ADR 0019 → ADR 0020); tema tetap mengikuti perangkat (versi terang harus sama hidupnya); layar laptop = beranda mini; plus peningkatan: tali jemuran (satu benang), lampu yang menyala, log deteksi sinkron, laptop dengan angka asli, lampu ikut kursor, kertas bertekstur; live sekali di akhir fase (2026-10-10) |
| D23 | Arah tampilan v2 | **Tema dan konsep mirip lamalama.com**, ruangan 3D diganti; menggantikan D18, D21, D22 dan "label mono dihapus" (T13.2). Fase 15 dibatalkan. Hanya bahasa desain yang ditiru, bukan aset (2026-10-28; `docs/12-v2.md` §E, ADR 0021) |
| D24 | Versi | **Bertahap:** 1.6.1 (hotfix) → 1.7.0 (konten, tracker, AI editor) → 1.8.0 (gambar proyek) → **2.0.0** (redesain) (2026-10-28) |
| D25 | Gambar proyek | **3 per studi kasus, campuran jujur**: sampul, diagram alur, hasil dari angka asli atau screenshot asli; dibuat skrip; Portfolio PDF wajib bergambar, CV tetap tanpa gambar (2026-10-28) |
| D26 | PKM-K dan dana | **Finalis PIMNAS 2026 (PKM-K)**, hasil PIMNAS belum keluar (pemilik membuat issue bila ada medali); dana hibah **Rp8.125.000**, bukan Rp5,85 juta (2026-10-28) |
| D27 | Tracker permintaan | **GitHub Issues + formulir**, label `inbox`/`planned`/`needs-owner`; repo publik, jadi tanpa data pribadi di issue (2026-10-28) |
| D28 | Tema v2 | **Gelap bawaan, terang pilihan, satu warna aksen** (2026-10-28) |
| D29 | Kind words Masriq | `role` dan `relationship` **boleh dirapikan**; isi pesan tetap, diterjemahkan ke Inggris (2026-10-28) |
| D30 | AI editor Kind words | **Setelah disetujui, di PR**: deteksi bahasa, rapikan metadata, terjemahkan, tandai masalah; **isi pesan hanya saran**; tanpa secret/layanan baru (2026-10-28) |
| D31 | Keterangan Decklify | Dilengkapi dari dokumen PKM-K. Pemilik **tidak menulis kode** Decklify; perannya perencanaan dan evaluasi (desain sistem, evaluasi produk), server, dokumen/keuangan, legalitas. 45 transaksi Oktober boleh tampil **tanpa rupiah**; klaim lama dikoreksi sesuai laporan akhir (2026-10-30) |
| D32 | Evaluasi CV | Semua CV (umum + 7 varian) dievaluasi menurut kriteria HR per posisi lalu **langsung diperbaiki**; pemilik meninjau di ringkasan akhir (2026-10-30) |
| D33 | Publikasi | **Bagian baru Publications/Publikasi** (About, CV umum + varian, Portfolio PDF, chatbot); isi pertama artikel JSCE skripsi (2026-11-09) |
| D34 | Penulisan Ilmiah (PI) | Masih proses dikirim ke jurnal: **poin di Pendidikan** sekarang; pindah ke Publikasi berstatus `submitted` setelah dikirim, lalu `published` + DOI setelah terbit (saran agent, 2026-11-09) |
| D35 | Ijazah dan transkrip | **Tidak diunggah**; CV menulis IPK + "Transcript and diploma available on request" (2026-11-09) |
| D36 | Sertifikat BNSP | **Nomor sertifikat ditampilkan** sebagai credential ID; disebut di ringkasan varian Data Scientist dan AI/ML (2026-11-09) |
| D38 | Arah v2 (2026-12-20) | Pemilik: "terapkan asal sesuai dan mirip dengan lamalama.com"; semua usul pratinjau T18.0 diterima (D39–D44) |
| D39 | Font v2 | Judul **Host Grotesk** (Fontsource, OFL); label **IBM Plex Mono** (sudah ada); font print tetap |
| D40 | Aksen v2 | **Merah sinyal `#FF4D2E`**, dekorasi saja (titik jam, ✦, kotak deteksi), bukan teks kecil |
| D41 | Navigasi pil dan marquee | Label per bagian `[ HARRY MARDIKA ]` → `[ SELECTED WORK ]` → `[ JOURNEY ]` → `[ KIND WORDS ]` → `[ GET IN TOUCH ]`; marquee = organisasi dari `experience.yaml` |
| D42 | Foto | Hanya avatar kecil di panel kanan atas, bukan foto besar di hero |
| D43 | Journey v2 | Daftar baris tahun · judul · keterangan |
| D44 | Sisa 3D | **Tidak ada**; hero = pola titik + kanvas 2D + kotak deteksi aksara ꦲ |
| D58 | Aturan penggunaan AI (2026-12-20) | Kerja paralel dengan subagent: **rencana Opus, manajer Sonnet, pekerja Haiku**; satu worktree per pekerja, file tidak tumpang tindih, file bersama hanya manajer (`AGENTS.md` §2c) |
| D57 | Fase 17 dan Fase 19 (2026-12-20) | **Bersamaan**: T17.2 setelah T19.1, T17.3 per batch di gelombang B–C, T17.4 di gelombang C, T17.5 digabung ke T19.Z; rilis gabungan 2.1.0 (tanpa 1.8.0) |
| D45 | Loader (2026-12-20) | Sekali per sesi: persen mono + grid piksel larut ke hero, maks. ±2,5 s, bisa dilewati (Esc/klik) |
| D46 | Smooth scroll | **Lenis** (MIT, dependency baru), hanya desktop dengan mouse; mati untuk reduced motion dan layar sentuh |
| D47 | Transisi halaman | View Transitions lintas-dokumen bawaan browser + topeng dither piksel; Firefox berpindah biasa |
| D48 | Media hero | Kanvas halftone 2D dari foto pemilik dan gambar proyek, transisi glitch/scanline |
| D49 | Aksen merah | Hanya titik jam, piksel loader/transisi, garis progres; "TALK." dan ✦ jadi krem (mempersempit D40) |
| D50 | Font | Teks Host Grotesk (sama dengan judul), label **Sometype Mono** (Fontsource, OFL); PDF tetap (mengubah D39) |
| D51 | Seksi "WHAT I DO." | Ya: tiga kolom dari `skills.yaml`, chip ke filter Projects, pernyataan 32 px (teks baru disetujui pemilik) |
| D52 | Teks pil | Jenaka tetapi profesional, mis. `[ THINGS I SHIPPED ]` (mengganti D41) |
| D53 | Journey | Tetap di beranda, gaya baris "core value" dengan garis tergambar |
| D54 | Aksara ꦲ | Jadi salah satu bentuk piksel di pil/loader; kotak deteksi merah dihapus |
| D55 | Panel kanan | Kartu terpisah: terbuka di puncak (potret halftone), menutup saat scroll (THIS IS ME, DOWNLOAD CV, PORTFOLIO PDF, ASK HARRY) |
| D56 | Logo | Monogram **HM** berpiksel di grid 8×8, satu warna, tanpa teks; varian akhir dipilih di T19.0b |
| D59 | Logo final (2026-12-24) | Varian **B "Tumpuk"** dari T19.0b: H di atas M dalam dua tiang tebal; data di `src/lib/brand/logo.ts` |
| D60 | Gaya gambar proyek (2026-12-24) | Contoh Aksara Jawa YOLO dan BCA Stock LSTM **disetujui**; 34 studi kasus lain memakai gaya yang sama (T17.3) |
| D61 | Foto profil (issue #43, 2026-12-24) | **Foto asli** dengan latar krem dan warna arang/krem, wajah tidak diubah, plus versi halftone; **hanya di website**, PDF tetap memakai foto berlatar biru (D3) |
| D62 | Gambar proyek (2026-12-24) | Gambar ke-36 studi kasus (T17.3) **disetujui** |
| D63 | Teks beranda (2026-12-24) | Teks "WHAT I DO." **disetujui**: EN "I find the problem worth solving, build the model that can solve it, and stay until people use it." / ID "Saya mencari masalah yang layak diselesaikan, membangun model yang mampu menyelesaikannya, dan mengawalnya sampai benar-benar dipakai." (judul ID "YANG SAYA KERJAKAN."; kolom AI & ML, PRODUCT, DATA & CLOUD). Intro beranda **disetujui**: EN "I take AI products from a user problem to launch. As founder of Decklify, I led a five-person team from idea to a live AI SaaS in 3 months, and to the PIMNAS 2026 finals." / ID "Saya membawa produk AI dari masalah pengguna sampai diluncurkan. Sebagai pendiri Decklify, saya memimpin tim lima orang dari ide hingga SaaS AI yang tayang dalam 3 bulan, lalu ke final PIMNAS 2026." |
| D64 | Hosting (2026-12-24) | Situs **tidak menyebut** hosting atau server yang dipakai situs ini (studi kasus, gambar, label status) |
| D65 | Studi kasus leukemia (2026-12-24) | Aplikasi Streamlit memakai **MobileNetV2 + CBAM** |
| D66 | Panel kanan (2026-12-24) | **Tetap melipat** di luar layar pertama beranda (mengubah D55) |
| D67 | Indentasi "I take…" (2026-12-25, wakil) | **Dihapus**: rata kiri, ±setengah layar di desktop; kutipan Kind words ikut. Keyakinan sedang, menunggu pemilik |
| D68 | Logo organisasi (2026-12-25, wakil) | **Satu warna**, hanya dari situs resmi dan bila tidak dilarang pemiliknya; selain itu teks. Google, GDG, NVIDIA tetap teks |
| D69 | Rilis v2.2 (2026-12-25, wakil) | Dibangun di `phase/21`; **merge, push, dan deploy menunggu pemilik** |
| D70 | Loader (2026-12-25, wakil) | Total **±5 detik**, maks. 5,5; tetap sekali per sesi dan bisa dilewati (mengubah batas 2,5 detik di D45). Lighthouse HP < 90 → turun ke 4, lalu 3,5 detik |
| D71 | Efek scroll (2026-12-25, wakil) | Hero selayar yang larut, latar halftone antarseksi, gambar muncul dari titik; panel per seksi tidak dibuat (D66 tetap) |
| D72 | Visual tambahan (2026-12-25, wakil) | Pratinjau PDF, gambar Journey, layar depan decklify.id, foto besar di About; tanpa foto besar di beranda (D42), ikon teknologi, atau foto stok/AI |
| D73 | Penempatan (2026-12-25, wakil) | Fase 21, target rilis 2.2.0 |
| D74 | Foto besar di About terhadap D42 (2026-12-25, wakil) | Dipertahankan: D72 **menafsirkan** D42 sebagai hero beranda. **Belum dikonfirmasi pemilik**; jangan merge atau rilis sebelum dijawab |
| D75 | Durasi loader (2026-12-25, wakil) | Tetap D70. Pilihan +1 detik: `LOADER_COUNT_MS` 4000 dan `LOADER_MAX_MS` 6500, lalu ulangi Lighthouse |
| D76 | Jawaban pemilik untuk v2.2 (2026-12-25) | About tetap **potret titik-titik**, bukan foto besar (membatalkan D74; D42 berlaku juga di About). Indentasi **dihapus** (D67). Loader "sesuaikan saja" → +1 detik (mengubah D70/D75). Logo **XLSMART dan IDCamp dipakai** (mengubah D68): pemilik menilai pemakaian di portofolio tidak komersial. Merge dan rilis 2.2.0 **disetujui** |
| D77 | Gaya dan interaksi v2.2 (2026-12-25) | Pemilik: gaya harus sesuai lamalama.com, termasuk **interaktif dan bergerak**. Gambar halftone bergerak terus, jejak titik mengikuti kursor di semua halaman, dan About dibuka satu layar penuh (T21.11–T21.13) |
| D78 | Loader (2026-12-25, wakil) | 100% pada **±1,8 detik**, naik tiap 1%, total ±3,3 detik, maks. 3,8 (menggantikan bagian loader di D70, D75, D76) |
| D79 | Bilah jam (2026-12-25, wakil) | Satu bilah diam di dasar layar seperti lamalama; statis di footer tanpa JS atau dengan *reduced motion* |
| D80 | Hero (2026-12-25, wakil) | Gambar memenuhi layar sampai di balik bilah dan diam saat digulir |
| D81 | Logo dari pemilik (2026-12-25, wakil) | Enam logo **satu warna**, termasuk Google dan GDG (mengubah D68); sumber ditulis "berkas dari pemilik" |
| D82 | Google dan Google Student Ambassador (2026-12-25, wakil) | Keduanya di marquee; baris About memakai logo Google Student Ambassador |
| D83 | "Pause scrolling" (2026-12-25) | **Dihapus** (permintaan pemilik); tombol `( II )` di hero ikut menjeda marquee (wakil) |
| D84 | Bersih-bersih (2026-12-25, wakil) | `docs/design/`, folder hasil build, tiga branch remote lama; `Photos/`, `CV/`, dan PDF perencanaan tidak disentuh |
| D85 | Rilis 2.3.0 (2026-12-25) | Merge, tag, push, dan deploy setelah semua syarat `docs/15` §5 terpenuhi; deploy tidak ditunggu (permintaan pemilik) |
| D86 | Tambahan (2026-12-25, wakil) | Hanya kontak dan footer selayar; ide lain ditulis di `docs/15` §7 |
| D37 | Pindah server | **`decklify-server`** (berbagi host dengan Decklify), laptop rumah dimatikan; project compose `harry-portfolio` terpisah, port 8082, tunnel Cloudflare sendiri; baris `image prune` di `update.sh` dibiarkan (2026-12-14) |

**Dijawab pemilik 2026-10-10 sebelum pergi** (Fase 13 dikerjakan tanpa pemilik):
- **Deploy:** semua tugas Fase 13 dikumpulkan di branch `phase/13` (di-push sebagai cadangan) dan baru di-merge ke `main` di T13.7 setelah semua tes dan Lighthouse lulus, agar situs live tidak pernah tampil setengah jadi.
- **Pratinjau** T13.1, T13.4, T13.6: agent memakai penilaian sendiri mengikuti pratinjau yang disetujui; screenshot desktop/HP × terang/gelap disiapkan untuk ditinjau pemilik setelah kembali.
- **Label angka hero (T13.2):** "from idea to commercial launch at Decklify", "NPS in Decklify's first two weeks", "accuracy in grant-funded crisis-detection research" (versi ID diterjemahkan).
- **Ejaan aksara:** ꦲꦂꦫꦶ ꦩꦂꦢꦶꦏ (har-ri mar-di-ka) sudah benar.

**Dijawab pemilik 2026-10-13:**
- **Tinjauan Fase 13:** pemilik meminta agent yang meninjau (bukan di perangkat sungguhan). Hasilnya di log sesi 2026-10-13.
- **Perbaikan dari tinjauan:** dikerjakan sekarang, tetapi **tayang bersama Fase 14** (tidak ada rilis terpisah). Fase 14 dikerjakan sampai selesai; `main` dan situs live baru berubah di T14.6.

**Belum diputuskan** (dijawab saat tugasnya tiba):
- Detail desain v2 (T18.0, dengan pratinjau): font grotesk, warna aksen, teks navigasi pil, isi marquee, foto di hero, bentuk journey, sisa 3D (`docs/12-v2.md` §E).
- Medali PIMNAS 2026: menunggu hasil; pemilik membuat issue di tracker.

## Catatan data

- Alibaba Cloud Certified Associate **kedaluwarsa Nov 2026**. Setelah lewat tanggalnya, sertifikat otomatis hilang dari web dan CV (`expires` di `content/certifications.yaml`).
- Isian pemilik (7 `TODO(owner)`) dan review 55 terjemahan ID **selesai 2026-10-07**; lihat `docs/progress-archive.md`. Terjemahan baru tetap perlu dibaca pemilik sebelum dianggap final.

---

## Log sesi

Format: `### YYYY-MM-DD · <agent/orang> · <tugas>`, lalu poin: dikerjakan / belum / langkah berikutnya / catatan. Entri terbaru di atas. Simpan sekitar 5 entri terakhir di sini; entri yang lebih lama dipindah ke [`docs/progress-archive.md`](docs/progress-archive.md) agar file ini tetap ringkas.

### 2026-12-25 · Claude Code (Opus) · T22.1–T22.6 · berhenti karena batas pemakaian, **belum dirilis**

- **Kode sudah ada di `phase/22` (lokal, belum di-push):** bilah jam yang diam (T22.1), hero yang diam dan larut (T22.2), loader (T22.3), enam logo (T22.4), tombol jeda marquee dihapus (T22.5), kontak dan footer selayar (T22.6), dokumentasi, dan ADR 0027.
- **Terukur:** loader 100% pada ±2,0 detik sejak halaman dibuka, 92–95 angka berbeda, lompatan terbesar 5. JS: beranda 22,7 KB, `/stats/` 17,8 KB.
- **E2E pertama dijalankan sebelum perbaikan terakhir dan gagal.** Penyebab yang sudah diketahui: tes masih mencari `[data-info-bar="compact"]` (`layout`, `hero`, `about`; ganti ke `[data-bar-part="place"]` tanpa melonggarkan); saklar bahasa di bilah tidak bisa diklik (`i18n`) dan JS `/stats/` di atas 20 KB. Dua yang terakhir sudah diperbaiki di kode, tetapi e2e belum diulang. Gagal di HP dan belum diselidiki: "the dots fill the first screen and dissolve from below while scrolling" (`hero.spec.ts`).
- **Berikutnya:** (1) sesuaikan tes di atas; tambah tes bilah (diam saat digulir, muncul di ujung halaman, tidak bisa difokus saat tersembunyi, statis tanpa JS dan dengan *reduced motion*) dan tes hero kosong setelah lompat ke akhir halaman; (2) `bun run verify`; (3) T22.7; (4) Lighthouse, tangkapan layar, review independen; (5) T22.Z: CHANGELOG 2.3.0, versi `package.json`, status `docs/15`, lalu merge, tag, push (D85). Worktree `../portfolio-wt-loader` dan `../portfolio-wt-logos` sudah digabung dan boleh dihapus.

### 2026-12-25 · Claude Code (Opus; 4 manajer Sonnet, pekerja, 3 reviewer paralel) · T21.1–T21.10 · ringkasan Fase 21

- **Dibangun:** loader ±6 detik; hero halftone selayar dan latar "What I do"; gambar yang muncul dari titik; intro rata kiri; logo 5 organisasi; ikon di About; pratinjau PDF; gambar Journey. Perbedaan dengan rencana: `docs/14` §13.
- **Tinjauan:** diperbaiki: beranda melebar ke samping dengan *reduced motion* (berat), pratinjau CV terpotong, teks hero tertutup di layar pendek (cacat lama), panel menutupi tagline di layar pendek, gambar proyek 2026 di baris 2022, nama tombol Journey terlalu panjang. Pemeriksaan keamanan tanpa temuan tinggi atau menengah.
- **Hasil akhir:** `bun run verify` lulus (1053 unit, 730 e2e, 82 dilewati). Lighthouse HP: 99–100, `/stats/` 92.
- **Koreksi pemilik 2026-12-25 (D77):** About belum bergaya lamalama dan situs kurang bergerak. lamalama.com direkam lagi dengan kursor bergerak, lalu dibuat T21.11–T21.13.
- **Dijawab pemilik 2026-12-25 (D76):** About memakai potret titik-titik; indentasi dihapus; loader disesuaikan; logo XLSMART dan IDCamp ikut dipakai; merge dan rilis disetujui.
- **Belum diuji:** Firefox, Safari, dan HP sungguhan (T20.4).

### 2026-12-25 · Claude Code (Opus) · rencana Fase 21 (v2.2)

- **Permintaan pemilik:** lihat Fase 21. Pemilik pergi dan mewakilkan keputusan kepada agent (D67–D73).
- **Dikerjakan:** lamalama.com dan situs live direkam dan diukur dengan cara yang sama (desktop dan HP). Temuan utama: angka loader lamalama terlihat 4,2–4,4 detik, kita ±0,3 detik; kecepatan smooth scroll sudah identik, yang kurang adalah efek halftone selayar dan antarseksi. Rencana lengkap di `docs/14-v2.2-motion-visuals.md`.
- Gelombang 0 (T21.0a–c) digabung ke `phase/21`: `bun run verify` lulus (1013 unit, 629 e2e).
- **Berikutnya:** WS-A sampai WS-D (branch `ws/21-a` … `ws/21-d`).

### 2026-12-24 · Claude Code (Opus) · T20.1 koreksi isi dan rencana Fase 20

- **Selesai di branch `feat/T20.1-content-fixes`:** penyebutan hosting dihapus dari studi kasus situs ini dan label status; aplikasi leukemia ditulis memakai MobileNetV2 + CBAM; dua diagram dibuat ulang. `bun run verify` lulus (999 unit, 627 e2e).
- **Izin pemilik 2026-12-24:** merge, deploy, dan hapus semua yang ada di T20.3; panel tetap melipat (D66).
- **Langkah berikutnya:** cek Deploy di GitHub Actions sukses dan situs live memuat koreksi T20.1 (server menarik image sendiri tiap 10 menit). T20.3 selesai (997 unit, 627 e2e lulus). Berikutnya T20.5; T20.4 butuh perangkat pemilik.

### 2026-12-24 · Claude Code (Opus; manajer Sonnet, pekerja, dan 4 reviewer paralel) · T17.3–T17.4, T19.0b–T19.11, penutupan · ringkasan Fase 17 dan 19
- **Dibangun:** logo HM berpiksel dan ikon situs; warna, grid, dan skala huruf v2.1; modul gerak sendiri (reveal, acak teks, garis, Lenis); loader sekali per sesi; transisi halaman dither; pil, menu, panel kartu, label kursor, bilah info; hero halftone; beranda dengan baris proyek yang membuka di tempat dan "What I do"; Projects dengan bilah filter mengambang; studi kasus, About, Statistik, pesan, CV, 404 bergaya sama; 3 gambar untuk ke-36 studi kasus; Portfolio PDF bergambar.
- **Tinjauan (4 `team-reviewer` paralel):** tidak ada blocker. Diperbaiki: panel kanan yang menutupi teks dan tombol `/cv/`; bilah lengket yang menutupi baris terfokus; Statistik dan tinjau pesan yang melebar di HP; menu di browser tanpa Popover API; label "Where I've worked" kembali menjadi "Organizations" karena daftarnya memuat program dan komunitas; chip AI & ML kini membuka semua proyek; bagian `visuals.yaml` di `docs/04` yang terselip di dalam contoh.
- **Keputusan pemilik:** D59–D63; rilis disetujui 2026-12-24 ("kalau lulus langsung saja commit dan release").
- **Keamanan:** pemeriksaan perubahan tanpa temuan tinggi atau menengah.
- **Menunggu pemilik:** (1) panel melipat (berbeda dari D55); (2) teks studi kasus situs ini masih menyebut laptop rumah 1,8 GB, padahal server pindah 2026-12-14 (D37); (3) studi kasus leukemia: aplikasi Streamlit memakai MobileNetV2 + CBAM, sedangkan diagram menyiratkan salah satu dari tiga model yang dibandingkan; (4) izin menghapus branch dan worktree `wt/*` serta file tak terpakai: `ProjectRow.astro`, `Icon.astro`, `MediaFrame.astro`, `DownloadIcon.astro`, dan fungsi `sortingLine()`.
- **Catatan:** `/stats/` best practices 96 di Lighthouse. Teks di dalam gambar proyek hanya bahasa Inggris. Subagent kadang mendapat "[POLICY BLOCKED]" dari lean-ctx saat membaca file; minta ulang lewat `ctx_read`.

### 2026-12-20 · Claude Code (Opus) · T19.0 keputusan pemilik
- **Dijawab pemilik:** "semua usul diterima" → D45–D56 = semua pilihan ★ (lihat tabel keputusan); ADR 0025 *Accepted*. Rencana di-merge ke `main`.
- **Belum:** semua kode Fase 19 dan T17.2–T17.5. Pemilik melanjutkan di lain hari.
- **Berikutnya (urut):** (1) T19.0b pratinjau logo HM berpiksel (artifact, 3–4 varian, ukuran 16/32/48/200 px, gelap/terang, di pil, animasi loader), pemilik memilih; (2) buat branch `phase/19` dari `main`, manajer Sonnet mengerjakan gelombang A (T19.1, T19.1b, T19.2) sesuai `AGENTS.md` §2c dan `docs/13-v2-fidelity.md` §6; (3) gelombang B dengan pekerja Haiku, termasuk T17.2.

### 2026-12-20 · Claude Code (Opus) · T19.0 rencana Fase 19 (v2.1)
- **Permintaan pemilik:** situs belum sesuai lamalama.com (ukuran huruf, loader, efek kursor, efek scroll); minta rencana lanjutan yang detail, belum dikerjakan.
- **Dikerjakan:** pengamatan langsung lamalama.com dengan Playwright (beranda, Work, studi kasus, About, menu, hover, scroll, transisi; 1440 dan 412) dan pengukuran situs kita dengan cara yang sama. Rencana di `docs/13-v2-fidelity.md` (pengamatan §1, selisih §2, keputusan D45–D56 §4, spesifikasi §5, 15 tugas dalam 4 gelombang §6), ADR 0025 (usulan). Screenshot pengamatan hanya lokal (`.playwright-mcp/lama/`, di-gitignore).
- **Temuan utama:** H1 kita 176 px vs 72 px; judul baris proyek 56 px kapital vs 20 px huruf biasa; tidak ada loader, smooth scroll, reveal, acak teks, label kursor, transisi halaman, atau media halftone.
- **Tambahan pemilik (hari yang sama):** buat logo sederhana seperti lamalama → T19.0b (desain, pratinjau varian) dan T19.1b (logo, favicon, OG), D56, §1.16 dan §5.6. Favicon sekarang ternyata masih hijau-emas sisa v1.
- **Dijawab pemilik:** Fase 17 dikerjakan bersamaan dengan Fase 19 (D57); penutupannya digabung, rilis 2.1.0. Aturan penggunaan AI (rencana Opus, manajer Sonnet, pekerja Haiku paralel) dijadikan aturan tetap di `AGENTS.md` §2c (D58).
- **Berikutnya:** pemilik menjawab D45–D56 dan memilih logo; lalu T19.1.

### 2026-12-20 · Claude Code (Opus) · T18.8 rilis 2.0.0 tayang
- **Dikerjakan:** review subagent seluruh fase (1 blocker: kontras aksen di tema terang, karena tes axe "terang" ternyata menguji tema gelap; plus 11 perbaikan) dan `/security-review` (tanpa temuan); semua diperbaiki di `a9b9706`/`1796ba6`. PR #40 di-merge (`1539371`), tag `v2.0.0`, deploy sukses, situs live dicek (halaman EN/ID, Projects, studi kasus, About, Statistik, CV, pesan, PDF, `/api/health`, OG, CSP baru `worker-src 'none'`). Setelah cek live: kotak aksara ꦲ di HP dirapikan (huruf keluar kotak) dan digeser agar tidak tertutup panel Downloads di 1440 px.
- **Cara kerja:** rencana dan review Opus; manajer Sonnet; pekerja Haiku per gelombang di worktree terpisah (file tidak tumpang tindih). Pekerja Haiku sering tidak mengirim laporan akhir, jadi manajer membaca diff-nya.
- **Berikutnya:** T17.2 (skrip gambar proyek), lalu T17.3–T17.5.

### 2026-12-20 · Claude Code (Sonnet, manajer) · T18.8 penutupan Fase 18 · ringkasan fase
- **Dibangun:** versi 2 situs: token arang/krem dengan satu aksen merah sinyal, Host Grotesk + IBM Plex Mono, tema gelap bawaan (T18.1); navigasi pil, panel kanan atas, bilah info (T18.2); beranda baru dengan hero pola titik, About, Selected work bergambar, marquee, Journey berbaris, Kind words, Contact (T18.3); Projects berbaris dan studi kasus baru (T18.4); About, Statistik, CV, pesan, 404, dan kartu OG (T18.5); fokus, hover, token lama dihapus (T18.6); ruangan 3D, `three`, dan kodenya dihapus (T18.7). Lighthouse HP 100 di semua halaman (stats: best practices 96); JS beranda ±2 KB gzip, dari ±158 KB.
- **Keputusan pemilik:** D38–D44 (arah v2, Host Grotesk, aksen merah sinyal, navigasi pil dan marquee, avatar kecil di panel, Journey berbaris, tanpa 3D).
- **Sisa untuk pemilik:** Fase 17: gambar untuk semua studi kasus (T17.2–T17.3) dan Portfolio PDF bergambar (T17.4), lalu rilis 1.8.0 (T17.5). Kartu OG v2 selesai. Setelah review, merge `phase/18` ke `main` dan deploy 2.0.0; cek situs live (EN/ID, PDF, statistik).
- **Catatan:** `docs/02-architecture.md` §6 sudah menggambarkan beranda tanpa 3D; ADR lama tidak diubah.
