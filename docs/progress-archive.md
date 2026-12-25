# Arsip PROGRESS

> Isi lama yang dipindah dari [`PROGRESS.md`](../PROGRESS.md) agar file itu tetap ringkas dibaca setiap sesi: log sesi lama (terbaru di atas) dan daftar tugas fase yang sudah selesai. Tidak perlu dibaca untuk mengerjakan tugas, kecuali butuh riwayat keputusan, kriteria tugas lama, atau koreksi data.

## Log sesi lama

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

### 2026-12-20 · Claude Code (Sonnet, manajer; 3 pekerja Haiku) · T18.3, T18.5 (OG), T18.6, T18.7 (gelombang 4)
- **Dikerjakan:** T18.3 beranda v2 (hero titik + kanvas 2D + kotak deteksi `HA · AKSARA`, About dari `profile.summary` dan `stats`, Selected work maks. 4 baris dengan strip gambar, marquee organisasi, Journey berbaris, Kind words, Contact), tanpa field `content/` baru. T18.7 menghapus `src/scenes/`, `src/components/room/`, `three`, hash CSP skrip ruangan awal, dan tes khusus 3D. Kartu OG bergaya v2. T18.6: cincin fokus `--fg`, hover/transisi CSS (mati untuk reduced motion), token lama dihapus kecuali palet cetak, widget Ask Harry dipindah ke token v2, judul `text-fg`, ringkasan About di HP 22 px.
- **Angka:** Lighthouse HP (median 3 run, tanpa GPU) 100/100/100/100 di semua halaman kecuali `/stats/` best practices 96. JS inline gzip per halaman: beranda ≈ 2,0 KB, `/projects/` ≈ 1,5 KB, `/about/` ≈ 1,3 KB, studi kasus ≈ 1,1 KB; sebelumnya ±158 KB gzip JS 3D di beranda (v1.6.0).
- **Tes:** `home-room.spec.ts` dan tes 3D dihapus; `feature-inventory`, `deployment`, `hero`, `projects` mengikuti beranda baru; `tokens-contrast.test.ts` ditulis ulang (pasangan v2 + palet cetak).
- **Catatan:** `generate-project-visuals` tidak ada. Token lama hanya tersisa di `:root[data-print]` untuk PDF.

### 2026-12-20 · Claude Code (Sonnet, manajer; 3 pekerja Haiku) · T18.2, T18.4, T18.5 (gelombang 3)
- **Dikerjakan:** T18.2 navigasi pil tetap (monogram `HM`, label bagian, tombol menu) dengan menu popover di semua lebar, panel kanan atas (Get in touch + Downloads, daftar terbuka hanya di beranda), bilah info sebagai footer (lokasi, jam WIB, sosial, EN/ID); label pil mengikuti `data-nav-label` bagian, halaman lain memakai namanya sendiri. T18.4 daftar Projects berbaris (chip filter, cari bergaris bawah, `( + )` lewat `<details>`) dan studi kasus v2 (`<dl>`, galeri, proyek berikutnya). T18.5 About, Statistik, CV, pesan, 404 bergaya label + judul display. Tiga cabang `wt/*` digabung ke `phase/18`.
- **Perbaikan setelah gabung:** pengamat `MutationObserver` tombol Ask Harry memantau seluruh pohon `[hidden]` dan menulis `hidden` lagi, sehingga membeku di `/projects/` (filter ikut mengubah `hidden`); kini hanya memantau akar chat dan menulis bila berubah. `Messages.astro` (beranda, milik T18.3) dikembalikan ke markup lama karena ruang 3D masih memakainya. Label jumlah proyek kehilangan spasi.
- **Tes diubah:** `about`, `projects` (tautan header kini di menu), `i18n` (saklar bahasa terlihat ada di bilah info), `keyboard` (Shift+Tab ke tautan bahasa), `feature-inventory` (tema di menu; judul bagian berbentuk `[ ... ]`), `hero` (tombol unduh dibatasi ke `main`, karena panel punya salinan), ditambah tes tata letak baru dari pekerja.
- **Catatan:** judul h1–h3 masih `text-forest-ink` (kebiruan di tema terang) sampai T18.6; OG belum dibuat ulang.

### 2026-12-20 · Claude Code (Sonnet, manajer; Haiku untuk dokumen) · T18.1 fondasi v2
- **Dikerjakan:** token v2 (`--bg --fg --muted --line --dot --pill --panel --chip --accent`) gelap bawaan + terang di `tokens.css`, token lama ikut gelap bawaan; tema gelap bawaan tanpa mengikuti OS (`effectiveTheme(stored)`, varian `dark:`, `ThemeToggle`, `MobileMenu`); Host Grotesk 5.3.1 (impor + preload, menggantikan preload Young Serif); skala `text-display/section/statement/label`; `Label` dan `Chip` di `src/components/ui/`; `docs/03-design-system.md` ditulis ulang. Halaman cetak tetap Young Serif lewat `--font-print-display`, warna cetak tidak berubah. Latar `body` kini datar `--bg` (gradasi ruangan dihapus).
- **Temuan:** `--line` baru berupa rgba, dan browser menyerialkannya `#rrggbbaa`; `parseCssColor` (palet adegan 3D) kini menerima hex 8 digit, tanpa itu ruang 3D tidak jalan.
- **Tes diubah:** `theme.test.ts`, `e2e/theme.spec.ts` (gelap bawaan), `tokens-contrast.test.ts` (pasangan v2, tanpa tes preferensi OS), `scenes/core.test.ts` (hex 8 digit).
- **Berikutnya:** T18.2 (bingkai), T18.4, T18.5 paralel.

### 2026-12-20 · Claude Code (Opus) · T18.0 pratinjau v2 disetujui
- **Dikerjakan:** kanvas pratinjau (beranda, Projects, studi kasus; desktop 1440 dan HP 412; Tweaks tema/aksen/font) dari isi asli `content/`; pemilik menyetujui semua usul (D38–D44). Spesifikasi lengkap ditulis di `docs/12-v2.md` §E2; markup pratinjau disalin ke `docs/design/v2-preview/`.
- **Berikutnya:** T18.1 fondasi (token, Host Grotesk, label/chip, tema gelap bawaan), lalu T18.2/T18.4/T18.5 paralel. Semua di `phase/18`.

### 2026-12-20 · Claude Code (Opus) · T17.1 skema dan tampilan gambar proyek
- **Dikerjakan:** field `images` (maks. 3; `src` relatif ke `content/`, `alt` EN wajib, `kind` cover/diagram/result, tiap jenis sekali) menggantikan `cover` yang tidak pernah dipakai; menu Pages CMS. Halaman studi kasus: sampul di atas (eager), diagram dan hasil di bawah teks (lazy), lebar/tinggi tetap dari file (tanpa CLS). Kartu Projects menampilkan sampul atau gambar pertama (dekoratif, `alt` kosong). Tiga gambar lama (reclaimyt desain dan prototipe, dompet-juara dashboard) dipindah dari body EN/ID ke `images`.
- **Tes:** unit (skema, urutan, thumbnail, file ada), e2e per studi kasus bergambar (alt, ukuran, termuat, lazy, thumbnail; diturunkan dari `content/`), axe untuk satu halaman ID bergambar.
- **Catatan:** Portfolio PDF kini tanpa dua gambar reclaimyt (sebelumnya ikut dari body tanpa gaya); T17.4 menambahkan gambar ke PDF dengan rapi.
- **Berikutnya:** T18.0 pratinjau v2 (pilihan pemilik: T17.1 dulu, lalu Fase 18; T17.2–T17.5 menyusul).

### 2026-12-20 · Claude Code (Opus) · T17.0g XLSMART (#38) dan workflow Kind words (#39)
- **#38:** nama organisasi menjadi "PT XLSMART Telecom Sejahtera Tbk"; poin XLSMART ditulis ulang menjadi 3 (review per persona → usulan perbaikan; benchmark pesaing; uji E2E/UI-UX, mockup, sistem rekomendasi fitur) dari fakta yang sama, tanpa info baru.
- **#39:** workflow Kind words gagal sejak 2026-11-27 karena `GET /api/messages/approved` menjawab 404: layanan pesan mati selama `MESSAGES_ADMIN_TOKEN` belum ada di server (pindah ke decklify-server, D37). Token sudah dipasang pemilik; dijalankan manual 2026-12-20 mode `publish` dan `notify`, keduanya sukses. Tanpa perubahan kode.
- **Berikutnya:** T17.1 (pilihan pemilik: sebelum Fase 18), lalu T18.0 pratinjau v2.

### 2026-12-20 · Claude Code (Opus) · T17.0f XLSMART + key chatbot di decklify-server
- **Dikerjakan:** entri XLSMART AI Product Intern (MagangHub Kemnaker, 2026-11 s.d. sekarang) dengan dua poin umum: review produk AI generatif per persona dan benchmark pesaing; uji E2E dan UI/UX, mockup template, sistem rekomendasi fitur. Nama produk, angka internal, dan temuan sengaja tidak ditulis (kerahasiaan perjanjian magang). Tes e2e "experience is newest first" kini menurunkan peran terbaru dari `content/experience.yaml`.
- **Agar CV umum ID tetap 2 halaman:** Green Leadership Indonesia disembunyikan dari CV (`show_on_cv: false`, keputusan pemilik; tetap di web). CV EN muat tanpa itu; CV ID meluap ±6 baris.
- **Server:** `ASSISTANT_GEMINI_API_KEY` dan `ASSISTANT_GROQ_API_KEY` disalin langsung dari `mardika-server` ke `/opt/portfolio/.env` di `decklify-server` (nilai tidak pernah tampil), `ASSISTANT_ENABLED=true`, `docker compose up -d assistant`. Health publik `/api/ask/health` → `enabled: true`. Backup `.env` lama: `/opt/portfolio/.env.bak-2026-12-20` (mode 600; hapus bila tidak perlu).
- **Masih menunggu pemilik (dari D37):** hapus `/opt/portfolio/.env.bak-2026-12-20` setelah chatbot terbukti normal (berisi key asli); `CF_API_TOKEN` + `CF_ZONE_ID`, ~~`MESSAGES_ADMIN_TOKEN`~~ (sudah, lihat #39), cron backup statistik, segarkan token tunnel.

### 2026-12-14 · Claude Code (Sonnet) · T17.0e Google Scholar dan ResearchGate (#36)
- **Dikerjakan:** dua platform sosial baru (`scholar`, `researchgate`) di `profile.yaml`, skema, ikon, footer, kontak, `sameAs`, statistik klik, Pages CMS; CV menambah hanya Scholar (persetujuan pemilik). Footer kini *wrap* (7 ikon membuat HP 320 px bisa digeser menyamping).
- **Catatan:** halaman 1 CV ID sangat pas: satu baris tambahan mendorong Sertifikasi ke halaman 3. Karena itu tautan Scholar menempel di baris Publikasi, bukan di kepala CV.

### 2026-12-14 · Claude Code (Sonnet) · pindah deploy ke decklify-server (D37)
- **Dikerjakan:** stack `harry-portfolio` (web, stats, assistant, cloudflared) dipasang di `/opt/portfolio` pada `decklify-server`, terpisah dari 8 container Decklify yang tidak tersentuh; `WEB_PORT=8082`; tunnel Cloudflare baru (`compose.override.yml` hanya di server, token di `.env`); `portfolio-update.timer` aktif (putaran pertama sukses). `https://harry.mardika.my.id/` kembali 200. Dokumen diperbarui: `docs/10` §1 dan §5.2/§6.3, `docs/07` (catatan server). Deploy yang merah sejak Desember diperbaiki (tes e2e masih menuntut sertifikat Alibaba yang sudah kedaluwarsa; `e458722`).
- **Belum (menunggu pemilik):** `CF_API_TOKEN` + `CF_ZONE_ID` di `.env` (cache Cloudflare belum otomatis dihapus tiap deploy); backup statistik harian (cron); segarkan token tunnel (sempat tampil di chat); chatbot masih mati (belum ada key).
- **Catatan:** file di repo (compose, `update.sh`) tidak berubah dan disalin apa adanya ke server. Saat menyalin versi baru, `compose.override.yml` dan `.env` di server harus tetap ada (jangan ikut tertimpa). Route tunnel harus `http://web:8080`; `localhost:8080` salah untuk `cloudflared` di container (error 1033/502).

### 2026-11-10 · Claude Code (Opus) · rapikan repo (permintaan pemilik)
- **Dikerjakan:** daftar tugas Fase 0–16 dan log lama dipindah ke `docs/progress-archive.md` (`PROGRESS.md` 442 → ±190 baris); 14 branch `drafts/case-study-*` yang sudah di-merge dihapus dari GitHub (aman: proyek yang sudah punya studi kasus tidak didraf ulang); tes format angka memakai `js-yaml` (paket `yaml` tidak tercantum di `package.json`); cache lokal (±105 MB: `.lighthouseci`, `.playwright-mcp`, `dist*`, `build-meta*`, `test-results`) dihapus.
- **Diperiksa, tidak dibuang:** `knip` tidak menemukan dependency yang tak terpakai; dua "file tak terpakai" (`scripts/precompress.ts`, `scripts/serve-build.ts`) ternyata dipakai Dockerfile dan Lighthouse; ekspor yang hanya dipakai di file sendiri dibiarkan. Kode 3D (`src/scenes/`) baru dibuang di Fase 18 (ADR 0021).

### 2026-11-09 · Claude Code (Opus) · T17.0b–c publikasi, BNSP, Penulisan Ilmiah (rilis 1.7.2)
- **Dikerjakan:** `content/publications.yaml` + skema (`status` published/accepted/submitted, DOI tanpa resolver), Pages CMS, bagian Publikasi di About, CV umum + 7 varian, halaman profil Portfolio PDF, chatbot; studi kasus `aksara-jawa-yolo` EN/ID menautkan DOI. BNSP Associate Data Scientist (2026-07 s.d. 2029-07, nomor sertifikat) di Sertifikasi dan ringkasan varian AI/ML + Data Scientist. PI sebagai poin Pendidikan (judul lengkap di studi kasus Chatbot RAG). CV: baris "Transcript and diploma available on request" di gelar ber-IPK.
- **Agar CV umum tetap 2 halaman:** poin skripsi dan PI satu baris; penghargaan MAPRES dan Best Student IDCamp disembunyikan dari CV saja (`show_on_cv: false`, sudah tertulis di Pendidikan/Pelatihan; tetap di web); entri CV boleh berlanjut ke halaman berikut di antara poin (judul tetap menempel poin pertama); jarak antarentri sedikit dirapatkan; label situs di kontak CV hanya domain. Semua 16 PDF CV 2 halaman.
- **Lainnya:** pemeriksa format angka (D16) kini mengabaikan URL (DOI bukan angka desimal). Dokumen pribadi (NPM, tempat/tanggal lahir, nomor ijazah, scan ijazah/transkrip) tidak masuk repo.
- **Menunggu pemilik:** setelah naskah PI dikirim ke jurnal, pindahkan ke `publications.yaml` dengan `status: submitted` (lewat CMS menu Publikasi atau minta agent).

### 2026-11-09 · Claude Code (Opus) · T17.0 hotfix deploy (rilis 1.7.1)
- **Penyebab:** 14 draf studi kasus di-merge pemilik (PR #18–#33); versi ringkas pengetahuan chatbot naik ke ±5.107 token (> 5.000), jadi setiap Deploy sejak 2026-11-04 berhenti di langkah `knowledge`.
- **Perbaikan:** field `brief` (hanya versi ringkas); studi kasus yang tidak `featured` cukup judul, tahun, tag (ADR 0024). Hasil build data asli: ringkas ±4.103/5.000, lengkap ±25.132/30.000 token. `bun run verify` lulus.
- **Permintaan pemilik yang sama:** publikasi JSCE, sertifikat BNSP, Penulisan Ilmiah, saran ijazah/transkrip → T17.0b–c. Keputusan: D33–D36.

### 2026-10-30 · Claude Code (Opus) · T16.6 penutupan Fase 16 (rilis 1.7.0) · ringkasan fase
- **Yang dibangun:** deploy jalan lagi (tes `appendEntry` tidak bergantung pada `content/`; batas pengetahuan chatbot diatur ulang, ADR 0022); Kind words pertama tayang dengan terjemahan benar; Decklify ditulis lengkap dari dokumen PKM-K sesuai peran pemilik (D31) dan Finalis PIMNAS 2026, dana Rp8.125.000; evaluasi semua CV per posisi (`docs/cv-evaluation.md`): bagian proyek pilihan, ringkasan per posisi, tanda hubung ATS; tracker permintaan di GitHub Issues (`AGENTS.md` §2b, dipakai pemilik di #35); AI editor Kind words (ADR 0023).
- **Keputusan pemilik:** D26, D29–D32; batas chatbot (isi studi kasus EN, 30 ribu token); bagian proyek untuk varian yang cocok; alat data tetap dicantumkan; frasa "100% spent and reported" dan "from 38 respondents" dihapus dari CV.
- **Pelajaran:** `bun run verify` memakai data GitHub tiruan, jadi batas pengetahuan chatbot hanya teruji di build Docker; cek dengan `bun run build` (data asli) bila studi kasus atau repo bertambah (`docs/12-v2.md`, tabel risiko).
- **Sisa untuk pemilik:** tinjau draf studi kasus yang masih terbuka (termasuk yang bisa menjadi bukti alat data untuk CV Data Engineer/Analyst); saran isi lama di `docs/cv-evaluation.md` §6; nomor HP tetap di luar PDF publik. Hasil PIMNAS (2–7 November): bila ada medali, buat issue di tracker.
- **Rapikan:** branch remote yang sudah di-merge dihapus (7 draf studi kasus, `kind-words/queue`); tidak ada TODO tersisa; log lama dipindah ke `docs/progress-archive.md`.

### 2026-10-30 · Claude Code (Opus) · T16.5 lanjutan: tinjauan HR blok Decklify
- **Permintaan pemilik:** hapus "(100% spent and reported)" dan "from 38 respondents", lalu nilai CV sebagai HR. Pemilik juga memutuskan alat data (SQL, Spark, Airflow, BigQuery, BI) tetap dicantumkan.
- **Dikerjakan:** blok Decklify ditulis ulang menjadi 5 poin (satu gagasan per poin, tim dan PIMNAS di depan, biaya tetap dibulatkan); ringkasan varian Data Analyst, Product Manager, Project Manager disesuaikan; penilaian dan saran berikutnya di `docs/cv-evaluation.md` §6. Semua 16 PDF tetap 2 halaman. Issue #35 (percobaan pemilik) ditriase dan ditutup.

### 2026-10-30 · Claude Code (Opus) · T16.4 AI editor Kind words
- **Dikerjakan:** langkah terjemahan diganti AI editor (`src/lib/messages/publish.ts`: `editPrompt`, `checkEdit`, `editMessage`, `editReport`; `scripts/kind-words.ts`): deteksi bahasa tulisan, `role`/`relationship` dirapikan (ditolak bila nama hilang atau panjang berubah jauh), isi pesan asli selalu dipertahankan, saran hanya di tabel PR, tanda spam/kata kasar/data pribadi/prompt injection/bukan kesan & pesan; bila AI gagal pesan tetap masuk dengan tanda "periksa manual". Log publik hanya id dan kode. ADR 0023 (mengubah langkah terjemahan ADR 0017), `docs/10` §3.2. Tes unit dengan penyedia tiruan (kasus Masriq, teks berisi instruksi, AI gagal, tabel laporan). `/security-review` dijalankan.

### 2026-10-30 · Claude Code (Opus) · T16.3 tracker permintaan di GitHub Issues
- **Dikerjakan:** formulir `.github/ISSUE_TEMPLATE/request.yml` (jenis, apa, kenapa, contoh, prioritas; label `inbox`; peringatan repo publik) dan `config.yml` (issue kosong mati); label `inbox`, `planned`, `needs-owner` dibuat di GitHub; `AGENTS.md` §1 (cek `gh issue list --label inbox`) dan §2b (alur triase); panduan pemilik `docs/10-operations.md` §3.3. Uji: satu issue contoh ditriase sesuai §2b lalu ditutup (lihat CHANGELOG).
- **Untuk penutupan fase:** kriteria T16.6 meminta tracker dipakai minimal sekali oleh pemilik.

### 2026-10-30 · Claude Code (Opus) · T16.5 evaluasi CV per posisi (didahulukan atas permintaan pemilik)
- **Dikerjakan:** 16 PDF CV dinilai dengan 10 kriteria umum dan kriteria per posisi; laporan `docs/cv-evaluation.md` (skor sebelum/sesudah). Perbaikan: tanda hubung tersalin sebagai tanda minus di semua PDF (fitur kontekstual font dimatikan, dicek tes); bagian baru **Selected projects / Proyek pilihan** (field `projects` di varian, skema, CMS, i18n, tes integritas) untuk AI/ML, Data Scientist, Data Engineer, Data Analyst, Product Manager; ringkasan ketujuh varian ditulis ulang (posisi + alat di kalimat pertama, klaim sesuai sumber); 4 ringkasan studi kasus bergaya netral. Semua PDF tetap 2 halaman.
- **Keputusan pemilik:** bagian proyek hanya untuk varian yang cocok; SQL, Spark/PySpark, Airflow, BigQuery, Power BI, Tableau, Looker Studio benar dipakai (tetap di Skills).
- **Menunggu pemilik:** nomor HP (tetap tidak di PDF publik), bukti alat data lewat draf studi kasus yang belum di-merge (`docs/cv-evaluation.md` §5).

### 2026-10-30 · Claude Code (Opus) · T16.2 PIMNAS, dana, dan keterangan Decklify
- **Dikerjakan:** studi kasus Decklify EN/ID ditulis ulang dari laporan akhir PKM-K sesuai peran yang divalidasi (D31: merancang sistem, evaluasi, server, dokumen/keuangan, legalitas; kode oleh CTO); `experience.yaml` (4 poin, tag tanpa Go/Next.js), `profile.yaml` (ringkasan dan statistik hero), `cv-variants.yaml`, `awards.yaml` (Finalis PIMNAS 2026). Klaim lama dikoreksi (kemudahan 8,39, NPS dari 38 responden, tanpa "2 minggu pertama"/"product-market fit"/"peluncuran komersial"); dana Rp8.125.000; 45 transaksi Oktober tanpa rupiah.
- **Chatbot (keputusan pemilik):** pengetahuan lengkap melewati 25 ribu token → isi studi kasus hanya EN dan batas 30 ribu; versi ringkas (Groq) juga hampir penuh → metrik proyek ke `detail`, 1 poin per pengalaman. ADR 0022. Ukuran sekarang ±19 ribu/30 ribu dan ±4,5 ribu/5 ribu. Eval chatbot ditambah 1 kasus (peran di Decklify).
- **Catatan:** semua 16 PDF CV tetap 2 halaman (poin Decklify dipadatkan). Pemilik meminta T16.5 dikerjakan sebelum T16.3–T16.4.

### 2026-10-30 · Claude Code (Opus) · T16.1 hotfix deploy dan Kind words (rilis 1.6.1)
- **Dikerjakan:** fixture `appendEntry` membuang seluruh isi setelah `items:` (tes tidak bergantung pada isi `content/`); penyebab versi `en` Masriq dipastikan: `MessageForm.astro` mengirim `lang` = bahasa halaman, lalu `messageEntry` menaruh teks asli di bahasa itu; entri Masriq diperbaiki (terjemahan EN, `role`/`relationship` dirapikan, isi pesan kata-kata penulis). CHANGELOG 1.6.1, `package.json` 1.6.1, tag `v1.6.1`.
- **Langkah berikutnya:** cek live setelah deploy (Kind words EN/ID, 7 studi kasus baru di `/projects/`); perbaikan sistem deteksi bahasa di T16.4.
- **Koreksi (2026-10-30, kemudian):** deploy 1.6.1 (run 40983008974) ternyata **gagal** di build Docker: pengetahuan chatbot dengan data GitHub asli ±25.318/25.000 dan ±5.306/5.000 token. `bun run verify` tidak menangkapnya karena e2e memakai data GitHub tiruan (`GITHUB_FIXTURE`). Diperbaiki oleh ADR 0022 di T16.2; deploy berikutnya membawa 1.6.1 dan T16.2 sekaligus.

### 2026-10-30 · Claude Code (Opus) · T16.0 tambahan rencana Fase 16
- **Permintaan pemilik:** (1) evaluasi semua CV menurut kriteria HR per posisi, (2) keterangan Decklify yang lengkap dari folder PKM-K, lalu kerjakan Fase 16.
- **Dikerjakan:** dokumen PKM-K dibaca (laporan akhir, bank angka dan naskah PIMNAS, repo `decklify-main`); peran pemilik divalidasi (D31: tidak menulis kode; perencanaan, evaluasi, server, dokumen/keuangan, legalitas); T16.2 diperluas, T16.5 baru (evaluasi CV, D32), penutupan menjadi T16.6; `docs/12-v2.md` §B dan §B2.

### 2026-10-28 · Claude Code (Opus) · T16.0 rencana versi 2
- **Permintaan pemilik:** ubah haluan ke tema/konsep lamalama.com (versi 2), fitur tetap, perbaiki deploy, Kind words tidak tampil, 3 gambar per proyek, Portfolio PDF bergambar, PIMNAS + dana Rp8.125.000, tracker permintaan, AI editor Kind words. Semua keputusan: D23–D30.
- **Dikerjakan:** analisis (CI, konten, lamalama.com diamati lewat screenshot); `docs/12-v2.md`, ADR 0021 (0018–0020 Superseded, berlaku sampai 2.0.0), Fase 15 dibatalkan, Fase 16–18 ditulis di atas; AGENTS.md (tabel bacaan), README, `docs/11-roadmap.md` diberi catatan.
- **Temuan:** semua run `Deploy` sejak 2026-10-26 gagal di `bun run verify`: tes `appendEntry` di `tests/unit/messages/publish.test.ts:172` mengasumsikan `content/messages.yaml` kosong, lalu pesan pertama (Masriq, PR #19) masuk. Akibatnya Kind words dan 7 studi kasus AI yang sudah di-merge belum tayang. Versi `en` pesan Masriq berbahasa Indonesia, kemungkinan karena bahasa halaman formulir ≠ bahasa tulisan. Repo publik, jadi issue tracker juga publik.
- **Belum:** semua kode. Pemilik meminta hotfix (T16.1) dikerjakan **nanti**, bukan sekarang.
- **Langkah berikutnya:** T16.1 saat pemilik meminta, lalu T16.2–T16.4.

### 2026-10-13 · Claude Code (Opus) · T14.6 penutupan Fase 14 (rilis 1.6.0) · ringkasan fase
- **Yang dibangun di Fase 14 (ADR 0020, D22):** beranda sebagai ruangan selayar penuh seperti artifact yang disetujui: keputusan 3D diambil di `<head>` sebelum tampilan pertama (tanpa lompatan; tanpa 3D tata letak biasa), dunia tetap dengan dinding dan lantai, kamera yang bergerak mengikuti scroll (`camera.ts`, murni dan dites), warna dinding mengikuti kamera dari giok ke nila. Hero: foto dan lembar aksara digantung dengan jepitan di tali jemuran yang menjadi benang journey (satu benang sampai konveyor), pembuka sekali (redup → lampu berkedip menyala → deteksi), cahaya ikut kursor, kertas berserat. Journey: titik besar di dinding, kamera turun mengikuti bola, klik titik membuka cerita. Proyek: konveyor di lantai dengan wadah di belakang sabuk, tiga proyek berjajar di panel, log deteksi "Judul → Bidang" yang menandai barisnya. Kind words: kertas di dinding pendek. Kontak: laptop dengan beranda mini dan angka asli dari `/api/health` + `/api/stats/summary`. HP: 3D di atas, panel teks di bawah; reduced motion: frame diam dan kamera berganti dengan potongan.
- **Keputusan pemilik di fase ini:** D22 (persis artifact + enam peningkatan, tema mengikuti perangkat, live sekali di akhir fase); 2026-10-13: tinjauan Fase 13 diserahkan ke agent; perbaikan dari tinjauan tayang bersama Fase 14.
- **Keputusan agent (bisa diubah pemilik):** (1) konveyor tetap membawa hingga 8 studi kasus seperti pratinjau; kartu tanpa baris di beranda hanya mengisi log. (2) Reduced motion: kamera berpindah dengan potongan, bukan melayang. (3) Font Young Serif di-*preload* hanya di layar < 64rem, agar di desktop cetakan hero tetap LCP sesuai keputusan T13.4. (4) Kertas Kind words hanya menampilkan nama penulis; isi pesan tetap HTML (teks di kanvas terlalu kecil dan tidak bisa diperbesar).
- **Penutupan:** review subagent untuk seluruh fase (tanpa blocker; should-fix diperbaiki: watchdog di skrip `<head>` mengembalikan tata letak biasa bila skrip ruangan gagal dimuat (+ tes), kamera reduced motion tanpa melayang (+ tes), dokumen yang basi di docs/03 dan docs/11); `/security-review`: tanpa temuan; nit: label pengunjung tanpa bentuk jamak ("Visitors in the last 30 days: N"), cetak beranda tanpa ruang selayar penuh, ekspor yang tak terpakai. README, docs/02, docs/03, docs/11 diselaraskan; tidak ada kunci teks UI, TODO, atau dependency yang tak terpakai; `skip` di tes semuanya beralasan. Screenshot berdampingan dengan artifact (1440 dan 412, gelap/terang) dibuat; versi 1.6.0; CHANGELOG 1.6.0.
- **Angka:** Lighthouse HP CI (tanpa GPU) 99 di ketujuh halaman, sisanya 100; beranda dengan ruangan berjalan di GPU 90–91. JS 3D ±158 KB gzip. CLS beranda 0.
- **Menunggu pemilik:** (1) tinjau beranda baru di HP dan laptop sungguhan; (2) keputusan agent di atas; (3) sisa kecil: di 1024 px tali lampu lewat di belakang tautan "Projects" di header; dinding kertas Kind words hanya terlihat di perangkat dengan bayangan nyata; LCP beranda dengan GPU ±3 s di HP karena pemeriksaan WebGL di `<head>`; (4) mulai Fase 15.

### 2026-10-13 · Claude Code (Opus) · T14.5 tema terang, HP, reduced motion, aksesibilitas, performa
- **Pergeseran tata letak:** Young Serif di-*preload* di `BaseLayout` untuk layar < 64rem (kecuali cetak; di desktop preload membuat judul H1 menjadi LCP, padahal kriteria pemilik T13.4 adalah cetakan hero, dan di sana pergantian font tidak menggeser apa pun): CLS beranda di HP kini 0 (sebelumnya ±0,02–0,04 karena nama di hero pindah ke dua baris saat font masuk), baik dengan maupun tanpa 3D. Tes e2e pergeseran kembali ketat: seluruh umur halaman (hero sampai ruang Proyek) < 0,01, tanpa pengecualian font.
- **Kontras:** tes token baru: teks di panel ruangan, apa pun 3D di belakangnya (dinding, benang `ink`, mesin `forest`, bayangan), dan di baris proyek yang disorot. Ditemukan `amber-deep` di baris yang disorot 4,39:1 di tema terang bila benang gelap ada di belakang panel; panel kini `surface` 92% (sebelumnya 88%) dan sorotan `amber` 12% (sebelumnya 16%): terburuk ±4,7:1.
- **Performa:** JS 3D beranda ±158 KB gzip (batas 180), kini dijaga tes e2e. **Dengan ruangan 3D berjalan** (Chrome dengan GPU, satu kali di laptop agent, atas temuan review): beranda awalnya hanya 80–85 (TBT ±400 ms: evaluasi three.js, pembangunan bagian, dan frame pertama yang mendekode serta mengunggah tekstur). Kini bagian dibangun satu per satu dengan jeda (`yieldToMain`), tekstur diunggah satu per satu, gambar hero didekode di luar thread utama (`ImageBitmapLoader`), dan evaluasi three.js dipisah dari pembuatan renderer: **90–91** (TBT ±150 ms, CLS 0, LCP ±3,0 s; sisa terbesar: pemeriksaan WebGL di `<head>` saat GPU belum siap). Lighthouse CI (build tanpa GPU, jalur tanpa 3D): `/` 99 · `/id/` 99 · `/about/` 99 · `/projects/` 99 · `/projects/decklify/` 99 · `/stats/` 99 · `/messages/` 99; aksesibilitas, best practices, SEO semuanya 100 (setara T13.7). Pemeriksaan WebGL di `<head>` tidak terlihat dampaknya di angka ini (tanpa GPU pemeriksaannya murah). Review subagent: tanpa blocker; should-fix (Lighthouse belum mengukur ruangan) dikerjakan di atas; nit: `pivot` hero dihapus, komentar lama (kartu foto, slot tertambat), tes anggaran diperketat (halaman pembanding harus tanpa ruangan, ukuran per skrip di pesan gagal), tes kontras termasuk hitam dan putih di belakang panel.
- **Tema terang, HP, reduced motion:** dicek lewat screenshot di setiap tugas (1440/1280/1024 desktop, HP 412, terang/gelap): tema terang memakai warna giok → nila muda dengan bayangan, benang `ink`, lampu, dan peredup yang sama, jadi sama hidupnya dengan gelap; di HP 3D di atas, panel teks di bawah; reduced motion: pembuka dilewati, satu frame diam (dites e2e). Sisa kecil: di 1024 px tali lampu lewat di belakang tautan "Projects" di header (teks tetap terbaca).

### 2026-10-13 · Claude Code (Opus) · T14.4 Kind words dan kontak
- **Dikerjakan:** layar laptop = beranda mini (bilah alamat, baris peran, nama Young Serif, tombol "Download CV", foto dari tekstur hero) dengan baris status asli: `statusLine` + `visitorsOf` (murni, dites) dari `/api/health` dan `/api/stats/summary` (pengunjung 30 hari; hanya bila `PUBLIC_STATS_ENABLED`; baris disembunyikan bila server tidak menjawab; "Online" saja bila statistik gagal; tanpa data baru). Teks dari kamus UI (`contact.screenOnline`, `contact.screenVisitors`, EN/ID) dan atribut data di `Contact.astro`. Kertas Kind words ditempel di dinding pendek penangkap bayangan (kertas menjatuhkan bayangan nyata; bayangan lembut hanya tanpa bayangan nyata); teks pesan tetap HTML. Keterangan laptop pindah ke kolom teks di bawah tautan sosial (sebelumnya menumpuk di atas laptop 3D); kolom Kontak 40rem di mode ruangan agar email satu baris.
- **Review subagent `reviewer`:** blocker diperbaiki: di tema terang desktop tombol Copy jatuh di atas tutup laptop 3D (kolom 40rem terlalu lebar); kini kolom `min(40rem, 44vw)`, email sedikit lebih kecil agar satu baris, tombol Copy di bawahnya dan berlatar `surface`; bingkai laptop diperlebar. Ditemukan juga saat cek 1024 px: kamera memakai lebar kanvas (tanpa scrollbar, 1009 px) sehingga memilih bingkai HP sementara CSS sudah memakai tata letak lebar; kini kamera memakai media query yang sama dengan CSS (`WIDE_QUERY`). Should-fix: `AbortSignal.timeout` dijaga (Safari lama, juga di `ServerStatus.astro`), ringkasan statistik boleh dari cache browser (5 menit, seperti `/stats/`), tes "server tidak menjawab" menunggu penanda `data-screen-checked`, tes baru statistik gagal → "Online". Nit: penjaga `disposed`, komentar, catatan dinding kertas hanya terlihat dengan bayangan nyata.
- **Tes:** unit `statusLine`, `visitorsOf`, `laptopSize`; e2e status laptop dengan API tiruan (`data-screen-status` = "Online · Visitors in the last 30 days: 1,234") dan tanpa jawaban server (baris hilang).

### 2026-10-13 · Claude Code (Opus) · T14.3 ruang proyek
- **Dikerjakan:** konveyor kini seperti pratinjau: wadah di belakang sabuk (dinding belakang lebih tinggi, nama bidang di atasnya), pendorong di depan sabuk mendorong kartu ke belakang (`cardAt` di `sorting-plan.ts`: `z` negatif saat didorong, tes diperbarui). Log deteksi sinkron: kartu yang terdeteksi menandai baris proyek yang sama di panel (`data-detected`, latar `amber` 16% + garis kiri) dan mengisi `[data-detection-log]` "Judul → Bidang" (mono, dari data `content/`, tanpa skor, `aria-hidden`). Tiga kolom proyek sudah ada sejak T14.1; klik kartu tetap membuka studi kasus.
- **Kamera:** target Proyek di antara sabuk dan wadah agar wadah terlihat di bawah panel; pemberhentian kamera untuk bagian yang lebih tinggi dari layar kini di tepi atasnya (sebelumnya di tengah, sehingga di HP panel menutupi sabuk); di layar laptop pendek (< 52rem) ringkasan proyek disembunyikan agar sabuk dan wadah tetap terlihat.
- **Review subagent `reviewer`:** tanpa blocker. Should-fix diperbaiki: baris log kini disediakan sejak awal dan tidak pernah turun baris (sebelumnya muncul belakangan dan menggeser baris proyek; tes pergeseran kini juga mencakup ruang Proyek); ringkasan proyek di layar laptop pendek disembunyikan secara visual saja (tetap dibaca pembaca layar); dokumen diselaraskan. **Keputusan agent (bisa diubah pemilik):** konveyor tetap membawa hingga 8 studi kasus seperti pratinjau (pratinjau: 12 kartu, 3 baris); kartu proyek yang tidak punya baris di beranda hanya mengisi log. Nit: perbandingan URL lengkap, sorotan memudar dua arah, garis sorotan `amber-deep`, pemberhentian Kontak memakai aturan yang sama, tes bagian yang lebih pendek dari layar.
- **Tes:** unit `sorting-plan` (dorong ke belakang) dan `stopsFor`; e2e log deteksi (baris yang ditandai = kartu yang terdeteksi, log "Judul → …"); helper gulir e2e mengikuti aturan pemberhentian baru. Screenshot 1440×900, 1280×720, HP 412.

### 2026-10-13 · Claude Code (Opus) · T14.2 hero dan journey skala artifact
- **Dikerjakan:** `printLayout`, `STAGE_WIDTH`, `HERO_UNIT` (lembar ±3,5 satuan, seperti pratinjau) dan `heroPins` (jepitan di tengah tepi atas tiap cetakan, ikut terputar) pindah ke `hero-config.ts` (murni, dites). Benang journey kini satu benang utuh: tali jemuran dari paku kiri lewat kedua jepitan ke paku kanan (`clotheslineNails`, melendut di antaranya), turun di dinding lewat titik-titik milestone, lalu ke konveyor; bola menunggu di paku kanan (`ballAt` dengan titik `rest`). Hero: jepitan (`line`), lampu gantung (tali `ink`, kap `forest`, bohlam `room-sun`) dan pembuka `lampAt` (redup 0,18 → berkedip → menyala penuh 1,15 s → deteksi mulai 1,3 s): sekali, hanya bila ruangan mulai di atas halaman dan mode `animated` (`data-lamp`); `RoomContext.setLight` di inti; pembuka yang terpotong (dispose) mengembalikan cahaya penuh. Cahaya bergeser pelan mengikuti kursor (pointer halus, animated). Kertas: tekstur serat prosedural (`drawFibers`/`paperFibers`, acak berbenih agar sama tiap kunjungan) sebagai `bumpMap` cetakan dan digambar di kertas Kind words; bayangan kontak lembut di belakang cetakan juga saat bayangan nyata menyala. Bingkai kamera hero diperlebar agar paku dan lampu masuk.
- **Tes:** unit `heroPins`, `lampAt`, `threadWaypoints` (tali jemuran → titik → lantai), `ballAt`; e2e: pembuka lampu (`data-lamp` → `on`), dibuka di `#contact` lampu langsung menyala, reduced motion langsung menyala.
- **Review subagent `reviewer`:** tanpa blocker. Should-fix diperbaiki: pembuka diperiksa lagi saat cetakan tampil (pembaca yang sudah menggulir tidak membuat ruangan lain redup); tes e2e pembuka kini membuktikan urutan `off` → `on` dan dinding sempat redup. Nit: dinding ikut redup lewat lapisan `room-shadow` di belakang kanvas (`--room-dark`, sebelumnya hanya benda 3D yang redup; di layar lebar lapisan itu tidak sampai ke kolom teks agar kontrasnya tetap), "Play again" saat pembuka menunggu lampu, cetakan tidak lagi miring mengikuti pointer (tali jemuran tetap), matahari hanya mengikuti mouse/pen (juga di laptop sentuh), material jepitan tidak dibuang ulang tiap tema, komentar `paperFibers`/`world.ts`, kalimat di docs/03.
- **Catatan:** lampu diturunkan setelah screenshot (semula tergambar di belakang navigasi header). Titik journey sudah besar sejak T14.1 (seperti pratinjau), kamera turun mengikuti bola, klik titik membuka cerita, `data-reached` tetap.

### 2026-10-13 · Claude Code (Opus) · T14.1 kamera di dunia tetap
- **Dikerjakan:** `src/scenes/room/world.ts` (dunia artifact: dinding `WALL_Z`, lantai `FLOOR_Y`, stasiun tiap bagian) dan `camera.ts` (murni + 18 tes: kunci per ruang, `stopsFor` dari `[data-room-section]`, `trackAt`/`poseAt` dengan smoothstep, `fitDistance`, offset tampilan desktop/HP, `keyPosition`, `flowAt`, `wallColors`). Inti ruang (`index.ts`): kamera bergerak (bukan lagi grup halaman yang digeser scroll), dinding dan lantai penangkap bayangan, matahari mengikuti target kamera, paralaks pointer kecil (animated saja), `--room-a/b/c` di `body` dari `color-mix()` token ruangan, 40 langkah, hanya saat berubah. Kontrak `RoomPart.layout(room)` tanpa rect; `frame.keys` untuk bagian. Bagian dipindah ke stasiun: hero (`printLayout` dari `hero-config.ts`), journey ditulis ulang ala artifact (titik di dinding, bola mengikuti kamera, `data-bead-at`), konveyor (geometri lama diputar sebesar sudut pandang kamera sehingga rebah di lantai; tampil/jalan hanya dekat kuncinya karena labelnya selalu di atas), kertas Kind words (maks. 4, berdiri di lantai dari bawah ke atas, tanda kutip + nama penulis; isi pesan hanya di HTML), laptop (di lantai). `layout.ts` tinggal `isNear`; fungsi halaman↔dunia dan tesnya dihapus karena tidak dipakai lagi.
- **Tata letak (dimajukan dari T14.2/T14.3 karena kamera membutuhkannya):** Journey 260svh dengan judul + daftar milestone di kolom kiri yang menempel; Proyek pilihan 150svh dengan judul dan tiga proyek berjajar di atas, konveyor di bawahnya (sebelumnya baris proyek menumpuk di atas sabuk dan menangkap klik kartu); HP: 3D di atas (padding 48svh), teks di bawah. Pita konveyor kini setinggi 0 (hanya data).
- **Tes:** `room-camera.test.ts`, `room-journey.test.ts` (fungsi baru), `room-layout.test.ts` (tinggal `isNear`); e2e: dinding mengikuti kamera (giok di hero, nila di kontak), klik titik journey memakai `data-bead-at` (mode diam), tes konveyor menggulir ke pemberhentian kamera Proyek, kartu pesan HTML tetap berlatar. `bun run verify` lulus.
- **Review subagent `reviewer`:** blocker diperbaiki: objek yang tersembunyi (konveyor/kertas di luar ruangnya) masih bisa diklik dan di-hover karena raycaster mengabaikan `visible`; kini dilewati. Should-fix diperbaiki: teks Proyek (judul + baris) di satu panel `surface` 88% agar benang dan sabuk tidak memotong teks; daftar pesan HTML di kolom kiri dan kertas 3D tidak lagi menyalin isi pesan (hanya tanda kutip + nama) sehingga tidak ada teks ganda; bingkai Proyek di HP dinaikkan sehingga sabuk di atas panel; kolom Journey hanya menempel di layar ≥ 52rem tingginya (di 1280×720 milestone terakhir terpotong); tes unit `printLayout` dan `notePosition`; kertas disusun dari lantai ke atas (maks. 4, tidak tenggelam); tes pergeseran hanya mengecualikan 250 ms setelah font selesai dimuat. Nit: pemberhentian kamera di halaman pendek dipadatkan sebelum akhir halaman (bukan didorong melewatinya), `data-bead-at` hanya di mode diam, geometri journey yang tak pernah dibangun dibebaskan, catatan iOS (`background-attachment: fixed`) di docs/02, docs/03 diperbarui.
- **Catatan:** tes "tanpa lompatan setelah `load`" kini mengecualikan pergeseran sesaat setelah font selesai dimuat (event `loadingdone`): di HP, nama di hero pindah ke dua baris saat Young Serif menggantikan font cadangan setelah `load` (sudah ada sejak sebelum Fase 14, bukan karena 3D). Perbaikan font (ukuran font cadangan yang disesuaikan) masuk T14.5.
- **Sisa untuk tugas berikutnya:** keterangan laptop di desktop menumpuk di atas laptop 3D (T14.4); ukuran dan detail hero/journey skala artifact, tali jemuran, lampu (T14.2); konveyor dibangun ulang untuk lantai, log deteksi (T14.3).

### 2026-10-13 · Claude Code (Opus) · Tinjauan Fase 13 + T14.0 kerangka ruangan
- **Tinjauan Fase 13 (diminta pemilik, di situs live):** Playwright, 1440 px dan HP 412 px, terang/gelap, 3D dipaksa aktif dan mode tanpa 3D. Semua halaman 200 (404 untuk halaman tak dikenal), tanpa error konsol, tanpa scroll ke samping; 16 PDF dan API status/statistik jalan; popover journey, chatbot, tema berfungsi. Temuan: (1) di HP benang journey memotong tahun "2022" karena kartu yang belum tercapai transparan, **diperbaiki** (kartu tetap berlatar `surface`); (2) label wadah dan judul kartu konveyor di HP ±7 px, dan (3) label wadah di tema terang menempel di tepi wadah: keduanya masuk T14.3. Batasan: browser otomatis, bukan HP/laptop sungguhan.
- **`main` lebih maju dari `phase/14`:** PR #11 (studi kasus Humidity IoT) sudah di-merge pemilik dan varian CV Data Scientist (2026-10-12). `phase/14` di-fast-forward ke `main` dan di-push; bentrokan `PROGRESS.md` diselesaikan (D10 = 7 varian tetap).
- **T14.0 dikerjakan:** skrip inline `earlyRoomScript()` di `<head>` beranda (prop `earlyRoom`), `HomeRoom.astro` hanya mencabut `data-room-3d` bila gagal; di bawah atribut itu setiap bagian beranda selayar penuh tanpa garis, scrim kiri di layar lebar, panel teks di HP/tablet (cetakan hero dan laptop di atas panel); Kind words: undangan pindah ke bawah judul agar panel tidak menutupi kertas 3D. Ruang tombol "Play again" dipesan sejak awal (aturan di `@layer base`, karena `!important` dari layer mengalahkan CSS tanpa layer). Tes: `early.test.ts` (jumlah kombinasi diperbaiki 768 → 384), `home-room.spec.ts` (keputusan sebelum `load`, setiap bagian selayar, tanpa pergeseran setelah `load`, tata letak biasa tanpa 3D), `feature-inventory` beranda dijalankan dalam mode biasa dan mode ruangan.
- **Review subagent `reviewer`:** semua should-fix diperbaiki: garis header/bagian ternyata masih tampil (aturan di `@layer base` kalah oleh utilitas `border-line`; kini di luar layer, plus tes e2e); keputusan awal kini berlaku penuh dan membawa modenya (`data-room-3d="animated|still"`, `earlyDecision()`), jadi `HomeRoom` tidak memeriksa WebGL lagi dan tidak memasang ruangan bila skrip awal tidak jalan; ADR 0020 diperbaiki (`earlyMode` adalah salinan yang dijaga tes, bukan logika yang sama); tes sinkron diperluas (ambang core, semua pola renderer CPU, storage/WebGL yang melempar galat). Biaya pemeriksaan WebGL di `<head>` diukur ±10–30 ms (laptop, GPU AMD), dicatat di ADR 0020. Nit: ruang tombol replay hanya di mode `animated`, `-webkit-backdrop-filter`, tinggi header 73 px.
- **Catatan:** pergeseran karena font dimuat pertama kali (sebelum `load`) sudah ada sebelumnya dan tetap kecil (HP ±0,02). Hingga T14.1 benda 3D masih ditambatkan ke HTML, jadi ruang kosong di layar ruangan memang belum terisi.
- **Langkah berikutnya:** T14.1 (kamera di dunia tetap, warna mengikuti kamera).

### 2026-10-12 · Claude Code (Opus) · Varian CV Data Scientist
- **Dikerjakan (permintaan pemilik):** varian ke-7 `data-scientist` di `content/cv-variants.yaml`, diletakkan setelah AI/ML Engineer. Pemilik memilih penekanan "modeling & riset": fokus `ai` + `data`; urutan bagian skills → experience → training → education → awards → certifications → leadership; grup skill `ai-ml`, `data`, `llm-genai`, `cloud-mlops`, `languages`. Ringkasan EN/ID hanya mengulang fakta yang sudah ada (deteksi krisis 11 ribu+ gambar/1 ribu+ transkrip, akurasi 92,5%/AUC 0,96/F1 0,92; BERT ROUGE-1 56,63%; LSTM saham, rekomendasi film, tim ML model analisis pola pengeluaran 90%; IPK, GEMASTIK, Regression Rumble). Halaman `/cv/`, PDF EN/ID, dan pengetahuan chatbot mengambilnya otomatis. README, D10, `docs/11` diperbarui (7 varian).
- **Langkah berikutnya:** pemilik meninjau PDF `Data Scientist` di `/cv/` setelah deploy.

### 2026-10-10 · Claude Code (Opus) · Pengecekan Fase 13 terhadap rencana + perbaikan konveyor
- **Dicek (atas permintaan pemilik):** `main` = GitHub = tag v1.5.0, deploy sukses, situs live menampilkan tampilan baru; `bun run verify` lulus; T13.0–T13.7 sesuai kriteria; screenshot live desktop/HP × terang/gelap dengan 3D aktif (hero, benang journey, konveyor, laptop) sesuai pratinjau yang disetujui.
- **Tidak sesuai pratinjau, diperbaiki:** kartu di konveyor proyek hanya berisi tahun dan garis abu-abu (mirip kerangka loading), bukan judul proyek seperti pratinjau yang disetujui pemilik, dan terlalu kecil untuk dibaca. Kini kartu memuat judul (Young Serif, sebanyak baris yang muat hingga 3; kata panjang dipotong di tanda hubung, "…" dengan memotong kata utuh lebih dulu; `wrapTitle`/`titleLines` murni di `sorting-plan.ts` + tes), kartu dan wadah lebih besar tetapi dibatasi tinggi pita (pita 200–360 px; ukuran kartu tidak pernah membuat mesin keluar dari pitanya atau lebih lebar dari wadahnya), Young Serif ditunggu sebelum digambar, dan label deteksi/judul tidak lagi tertutup tiang kamera. Review subagent: tanpa blocker; semua should-fix diperbaiki dan dicek di 360/768/900/1124/1440 px. Sisa kecil: di 768 px tiang kamera sedikit berada di belakang tautan "View all projects" (sudah ada sebelumnya, teks tetap di atas). Pemilik mengizinkan perbaikan langsung live.
- **Pemilik meminta berhenti setelah pengecekan;** Fase 14 menunggu pemilik meninjau Fase 13 di HP dan laptop sungguhan.

### 2026-10-10 · Claude Code (Opus) · T13.7 penutupan Fase 13 (rilis 1.5.0) · ringkasan fase
- **Yang dibangun di Fase 13:** warna Giok → Nila terang/gelap sebagai gradasi CSS (ADR 0018); "pola AI" dibuang (H1 = nama, tanpa kata beraksen, tanpa pil/label mono, angka dengan konteks, proyek sebagai baris, Kontak sebagai email besar); inti "satu ruang" 3D (ADR 0019): satu kanvas di belakang halaman, benda ditambatkan ke HTML, bayangan di dinding, render seperlunya; di beranda: foto cetak + lembar aksara Jawa dengan urutan deteksi (T13.4), benang journey (T13.5), konveyor proyek, kertas Kind words, dan laptop homelab (T13.6). Semua isi tetap HTML; tanpa WebGL/GPU/JS halaman lengkap, three.js tidak diunduh. `feature-inventory` (T13.0) lulus di setiap tugas.
- **Penutupan:** tidak ada kunci teks UI atau dependency yang tak terpakai; sisa rujukan scene lama di `docs/05` dan rencana "jalur kamera" di `docs/11` diperbarui sesuai ADR 0019; README (status, baris Tampilan); CHANGELOG 1.5.0; versi 1.5.0. Perbaikan terakhir: keterangan foto hero dan tombol "Play again" diberi latar `surface` saat 3D tergambar karena benang journey lewat di belakangnya.
- **Lighthouse (HP, median 3 run, build e2e, tanpa GPU = fallback):** `/` 99 · `/id/` 99 · `/about/` 99 · `/projects/` 99 · `/projects/decklify/` 99 · `/stats/` 98 · `/messages/` 99; a11y, best practices, SEO semuanya 100. Pembanding T13.0: 98–100 (setara). JS 3D beranda ±150 KB gzip (batas 180).
- **Keputusan pemilik di fase ini:** D18–D21; jawaban sebelum pergi (deploy lewat `phase/13`, pratinjau dinilai agent, label angka hero, ejaan aksara; lalu: kriteria LCP foto **atau** lembar aksara, layar laptop berupa gambar sederhana, boleh deploy sebelum melihat pratinjau).
- **Menunggu pemilik:** (1) tinjau tampilan live di HP dan laptop sungguhan (agent hanya bisa mengecek di browser headless) dan screenshot pratinjau; (2) PR #11 (draf studi kasus AI `humadity_IoT-main`); (3) opsional: skor kelas asli untuk label aksara dari model skripsi; (4) keputusan mulai Fase 14. Catatan: `content/messages.yaml` masih kosong, jadi kertas Kind words baru terlihat setelah pesan pertama disetujui.

### 2026-10-10 · Claude Code (Opus) · T13.6 konveyor, Kind words, laptop homelab
- **Dikerjakan:** tiga bagian ruang baru. `parts/sorting.ts` + `sorting-plan.ts` (linimasa murni): pita di antara judul Proyek pilihan dan barisnya; kartu = 3 proyek pilihan lalu studi kasus lain yang punya bidang (maks. 8, dipilih `sortingLine()` dari `content/`), wadah = bidang `profile.projects.categories` yang menerima kartu; kamera mendeteksi kartu (kotak + label bidang), pendorong memasukkannya ke wadah; hover/ketuk pertama = judul, klik/ketuk kedua = studi kasus; hanya bergerak selama terlihat; reduced motion = satu frame dengan kartu pertama terdeteksi. `parts/notes.ts`: kertas `surface` tanpa pencahayaan tepat di belakang setiap pesan (kontras teks sama dengan kartu HTML), selotip amber, bayangan lembut; kartu HTML melepas latar dan garisnya saat 3D tergambar. `parts/laptop.ts`: laptop homelab di samping (desktop) atau di bawah (HP) Kontak, layar digambar canvas (bilah alamat dari `Astro.site` + sketsa beranda, pilihan pemilik), keterangan baru `contact.homelab` (EN/ID). Inti ruang: `RoomTarget.onHover`, `onClick(event, pointerType)`, `RoomContext.toScreen`; pita khusus 3D (`data-room-band`) hanya memakan ruang saat `html[data-room-3d]`. Font label dipindah ke `paper.ts`.
- **Tes:** `home-room.spec.ts` (tanpa WebGL/GPU/JS: pita tidak ada, isi tetap HTML; dengan 3D: kartu terdeteksi = salah satu proyek pilihan dan klik membuka studi kasusnya, ketuk dua kali di HP, kertas dan laptop tergambar, axe terang/gelap, konveyor berjalan tanpa error, label laptop ID); unit `room-sorting.test.ts`, `sortingLine` di `categories.test.ts`. JS 3D beranda ±152 KB gzip (batas 180).
- **Review (subagent `reviewer`):** blocker diperbaiki: setelah tema diganti atau lebar berubah, kartu lama yang sudah dibuang masih bisa diklik di titik layar yang tetap (membuka studi kasus dari mana saja); kini inti membaca ulang `targets()` setelah layout/resize/recolor (+ tes e2e yang gagal tanpa perbaikan). Juga: pita dicabut bila chunk 3D gagal dimuat dan disembunyikan sampai bagiannya tergambar; keterangan laptop berlatar `surface` (bayangan laptop menurunkan kontrasnya ke 3,45:1); hover diperiksa ulang saat kartu bergerak; kebocoran tekstur `alphaMap`; label wadah tidak lagi terpotong dindingnya.
- **Screenshot** desktop/HP × terang/gelap untuk pemilik: lihat laporan akhir sesi.
- **Langkah berikutnya:** T13.7.

### 2026-10-10 · Claude Code (Opus) · T13.5 selesai: verifikasi, perbaikan review, dokumen
- **Dikerjakan:** perbaikan review T13.4 yang belum diverifikasi kini lulus `bun run verify` (satu galat tipe: variabel `paper` tertimpa di `hero.ts`); `bun.lock` mencatat font aksara `5.3.0` persis. Di HP benang journey menembus judul "From student to founder." dan keluar layar saat berayun: kini memutar di sisi judul yang lebih lapang (`detour`, teks diukur dari baris aslinya lewat `Range`) dan ayunan berhenti 12 px dari tepi kiri. Warna bola dan bayangan lembutnya ikut tema. ADR 0019 diberi catatan bertanggal (ambang bayangan ≥ 6 core dan bukan layar sentuh; kamera tanpa paralaks). Dokumen basi diperbarui: `docs/01` (isi beranda), `docs/03` (hero), `docs/04` (`role`, file `aksara-sheet.*` dibuat skrip), `docs/05`, README; kriteria T13.4 soal LCP diubah atas persetujuan pemilik (foto **atau** lembar aksara).
- **Keputusan pemilik sebelum pergi (kedua kalinya, 2026-10-10):** selesaikan Fase 13 sampai T13.7; layar laptop T13.6 berupa gambar sederhana (bilah alamat + blok), bukan screenshot asli; merge `phase/13` → `main`, deploy, dan tag v1.5.0 boleh dilakukan sebelum pemilik melihat pratinjau. PR #11 (draf studi kasus AI `humadity_IoT-main`) dibiarkan untuk pemilik.
- **Review:** subagent `reviewer`; semua temuan should-fix diperbaiki.
- **Langkah berikutnya:** T13.6.

### 2026-10-10 · Claude Code (Opus) · T13.5 benang journey
- **Dikerjakan:** `src/scenes/room/parts/journey.ts`: benang (warna `--ink`, tabung 3,2 px) dari bawah lembar aksara hero melewati titik `amber` bercincin di kiri setiap kartu milestone lalu ke bagian proyek, berayun ke kiri di antara titik (lebar/sempit bergantian) agar tidak lewat di bawah kartu; bola mengikuti garis baca 58% tinggi layar (`crossing`); titik yang dilewati menyala dan kartunya diberi `data-reached` (yang belum: bergaris putus-putus); klik titik memanggil tombol kartunya (popover yang sama). Kartu tetap HTML di tempatnya (tidak lagi diposisikan ulang oleh 3D). Scene `journey-path` lama, skrip di `Journey.astro`, dan tes unitnya dihapus.
- **Perbaikan inti ruang:** kamera tidak lagi bergeser mengikuti pointer (paralaks membuat 3D bergeser beberapa piksel dari HTML-nya dan klik meleset); yang miring adalah bendanya sendiri. `main` ber-`tabindex="-1"` (untuk skip link) tidak lagi dihitung sebagai elemen interaktif, sehingga klik ke 3D sampai.
- **Tes:** `journey.spec.ts` untuk benang (tanpa WebGL tetap timeline dan three.js tidak diunduh; titik tercapai saat scroll; **klik titik membuka cerita yang sama**; kartu tidak menutupi teks; reduced motion = semua tercapai; axe terang/gelap); `room-journey.test.ts` (titik benang, ayunan, monotonic).
- **Langkah berikutnya:** T13.6.

### 2026-10-10 · Claude Code (Opus) · T13.4 hero: foto cetak dan lembar aksara (+ perbaikan T13.3)
- **Dikerjakan:** `HeroPrints.astro` menggantikan `PhotoCard.astro`: foto cetak di depan lembar aksara Jawa (ꦲꦂꦫꦶ ꦩꦂꦢꦶꦏ), masing-masing dengan kotak deteksi dan label (HTML/CSS penuh tanpa JS dan tanpa WebGL; foto tetap gambar LCP); `src/scenes/room/parts/hero.ts`: kembaran 3D yang diletakkan tepat di posisi HTML-nya (geometri bersama di `hero-config.ts`), foto melayang 36 px di depan lembar yang melengkung, bayangan foto jatuh ke lembar dan ke dinding, sedikit miring mengikuti pointer, urutan deteksi sekali (wajah → `person` → nama, lalu ha/ra/ma/da/ka → har-ri mar-di-ka), tombol "Play again"/"Putar ulang" (hanya bila animasi aktif); `HomeRoom.astro` memasang ruang di beranda setelah `load` lewat dynamic import (three.js tidak diunduh saat 3D `off`); `scripts/generate-aksara.ts` menggambar lembar sekali (Playwright + `@fontsource/noto-sans-javanese` 5.3.0 sebagai devDependency: hanya skrip ini yang memakainya, browser tidak memuat font aksara) → `content/media/aksara-sheet.{png,json}` di-commit. Scene `photo-card`, `PhotoCard.astro`, tes unitnya, dan kunci `hero.detectionLabel` dihapus; kunci baru `hero.detectedPerson`, `hero.sheetAlt`, `hero.caption`, `hero.replay` (EN/ID).
- **Perbaikan dari review T13.3 (tanpa mengubah keputusan):** kriteria T13.3 ditulis ulang sesuai ADR 0019 (blocker); warna cahaya dari token baru `--room-sky/-ground/-sun` (terang/gelap) dan ikut berganti tema; `PCFShadowMap` (yang lama sudah dihapus three.js); klik ke 3D diabaikan bila pointer bergeser > 5 px, ada teks terpilih, atau target HTML interaktif (daftar diperluas), dan `onClick` menerima event; bagian yang selesai dibangun setelah `destroy()` dibuang; shader tiap bagian dikompilasi async sebelum frame pertamanya; konteks dan objek frame dipakai ulang, daftar target di-cache, hover hanya untuk mouse; stage setinggi `100lvh` agar toolbar HP tidak mengubah skala; bayangan real-time hanya ≥ 6 core **dan** bukan layar sentuh (`coarsePointer`); WebGL di-probe sekali; dinding tidak digambar tanpa bayangan; `pageRect` tidak lagi memakai `scrollX`; bagian menerima pointer ruang (bukan pointer stage).
- **Tes:** `hero.spec.ts` ditulis ulang untuk ruang dengan cakupan yang sama (3D mengambil alih tanpa error konsol, tanpa GPU/tanpa WebGL tetap HTML dan three.js tidak diunduh, reduced motion tanpa tombol putar ulang, tanpa JS kedua cetakan dan 6 kotak deteksi tampil); `deployment.spec.ts` menunggu stage ruang; tes unit `room-hero.test.ts` (posisi kotak, lengkung, urutan deteksi, data lembar) dan `realtimeShadows` untuk layar sentuh.
- **Dilihat:** desktop dan HP, terang dan gelap (SwiftShader). Cahaya dinaikkan agar kertas tampak putih; dinding bayangan didekatkan (0,7 unit) agar bayangan jatuh dekat bendanya.
- **Langkah berikutnya:** T13.5 (benang journey).

### 2026-10-10 · Claude Code (Opus) · T13.3 inti "satu ruang" 3D
- **Keputusan teknis (ADR 0019):** benda 3D **ditambatkan ke elemen HTML** dan ikut bergeser bersama scroll, bukan kamera yang terbang di dunia tetap seperti pratinjau. Alasannya: 3D selalu sejajar dengan teksnya di semua ukuran layar, tidak ada sudut kamera per ukuran layar yang perlu disetel, dan tidak terasa seperti scroll-jacking. Kesan pratinjau (cetakan di dinding, benang, konveyor dari atas, laptop) dibuat dengan memiringkan bendanya sendiri; perspektif kamera tetap memberi rasa kedalaman saat scroll.
- **Dikerjakan:** `src/scenes/room/layout.ts` (halaman ↔ dunia, `fitScale`, `viewProgress`, `isNear`, `crossing`; 12 tes), `src/scenes/room/index.ts` (`createRoom`/`mountRoom`: grup halaman yang digeser scroll, dinding penangkap bayangan `--room-shadow`, satu cahaya tetap, paralaks pointer kecil, bagian dibangun saat slotnya dekat, render hanya bila perlu, klik/kursor untuk objek yang punya padanan HTML, warna ulang saat tema berganti), `RoomStage.astro` (kanvas tetap, `aria-hidden`, tanpa pointer, muncul halus setelah siap), `realtimeShadows` (> 4 core; 1 tes). Kontrak inti: `SceneSetup.renderer` dan `SceneModule.needsRender()` opsional (dua scene lama tidak berubah perilakunya); token palet `room-shadow`.
- **Belum dipasang** di halaman mana pun: bagian pertama (hero) datang di T13.4, jadi beranda belum memuat three.js tambahan.
- **Docs:** ADR 0019, `docs/02` §4 dan §6.1.
- **Langkah berikutnya:** T13.4.

### 2026-10-10 · Claude Code (Opus) · T13.2 rapikan "pola AI"
- **Dikerjakan:** H1 beranda = nama (`text-name`, D19), baris "AI Product Manager in Jakarta" (`hero.roleIn`), `headline` sebagai kalimat polos; tiga angka menjadi daftar bergaris dengan label berkonteks yang disetujui pemilik (`profile.yaml`, EN/ID); `*aksen*` tidak lagi diwarnai di web (Hero, Journey, Kontak; Portfolio PDF tetap); badge pil peran, eyebrow "JOURNEY · 2022 → 2026" dan "CONTACT", label mono huruf kapital (About, studi kasus, detail milestone) dihapus, dan tanggal/angka di About dan studi kasus tidak lagi mono (sisa di kartu proyek dan statistik: T14.1/T14.3); panah "→" di "View all projects" dihapus; proyek pilihan memakai `ProjectIndex`/`ProjectRow` (baris; komponen ini juga dipakai Projects di T14.1); Kontak = email besar + tombol salin + tautan teks media sosial; Kind words: jabatan dan hubungan di baris terpisah, bukan digabung titik tengah.
- **Dirapikan:** kunci UI `journey.eyebrow`, `contact.eyebrow`, token `--text-hero`, dan helper `journeySpan` (beserta tesnya) yang tidak terpakai lagi dihapus.
- **Tes:** hero (H1 = nama, baris peran, headline, label angka), kontak (email sebagai tautan pertama, lalu media sosial), Kind words (baris jabatan/hubungan) disesuaikan dengan cakupan yang sama; `feature-inventory` tetap lulus.
- **Review (subagent):** tanpa blocker; judul/meta/JSON-LD/OG identik dengan sebelumnya, `knowledge.json` hanya beda di label angka. Diperbaiki: sisa mono di About/studi kasus, docs/02, catatan `ProjectRow` untuk T14.1, `fill()` untuk `hero.roleIn`, aturan amber di §H.
- **Untuk pemilik:** label angka yang lebih panjang membuat daftar sorotan di halaman profil Portfolio PDF bersusun satu per baris (turun ±1 cm); jumlah halaman tetap 8 dan tidak ada yang terpotong. Kontak di web tidak lagi menampilkan handle media sosial (tetap ada di footer dan PDF).
- **Docs:** `docs/02`, `docs/03` §1, §3 dan §5 (Hero, Journey, Stat, Indeks proyek, Kontak), `docs/04` (`role`, `headline`, `stats`, `*aksen*`), roadmap §H (aturan amber).
- **Langkah berikutnya:** T13.3.

### 2026-10-10 · Claude Code (Opus) · T13.1 warna Giok → Nila
- **Dikerjakan:** token ruangan `--room-top/-mid/-bottom/-glow/-shadow` (terang muda, gelap tua) dan nilai baru untuk `ink`, `ink-muted`, `forest-ink`, `sage`, `surface`, `line`, `amber-deep` (gelap `#f7c95f`) di `tokens.css`; `body` = cahaya radial + gradasi CSS + butiran kertas (`body::before`, overlay 22%, tanpa `isolation` pada `body` agar overlay benar-benar bercampur); prop `room` (`flow`/`top`/`mid`/`bottom`) di `BaseLayout`/`PageLayout` (beranda `flow`, About `top`, Statistik dan 404 `bottom`); `print` di `PrintLayout` memasang `data-print` sehingga halaman cetak memakai palet Hijau lama (PDF tidak berubah); hero dan kontak tidak lagi berlatar hijau tua (warna teks dari `ink`). `--forest`, `--amber`, dan `--on-forest*` tidak berubah.
- **Tes:** `tokens-contrast.test.ts` kini mengecek `ink`, `ink-muted`, `forest-ink`, `amber-deep` di setiap 10% gradasi dan di atas cahaya, dengan dan tanpa margin butiran 4%, di kedua tema; mengunci palet cetak ke nilai lama; memastikan blok gelap OS dan pilihan sama (57 tes); `theme.spec.ts` membaca warna dasar baru (`--room-mid`). Dilihat di desktop dan HP, terang dan gelap.
- **Review (subagent):** tanpa blocker. Diperbaiki: butiran memutihkan dinding gelap karena `isolation` (dihapus; `ink-muted` gelap → `#c4d6d3`, `amber-deep` gelap → `#f7c95f` agar tetap ≥ 4.5:1 dengan margin butiran), palet cetak kini dikunci tes, baris Hero/Journey di docs/03 §5. Reviewer membandingkan 16 PDF lama vs baru per piksel: identik.
- **Pratinjau:** sesuai jawaban pemilik sebelum pergi, tidak menunggu persetujuan; screenshot desktop/HP × terang/gelap disiapkan untuk ditinjau pemilik setelah kembali.
- **Docs:** ADR 0018 (menggantikan 0006), `docs/03` §2 ditulis ulang, `AGENTS.md` §1.
- **Langkah berikutnya:** T13.2.

### 2026-10-10 · Claude Code (Opus) · T13.0 pagar pengaman fitur lama
- **Dikerjakan:** `tests/e2e/feature-inventory.spec.ts` (60 tes: EN/ID × desktop/HP, plus tanpa JS dan file PDF): layout bersama di enam halaman (skip link, ganti bahasa, tombol tema, chatbot, footer Statistik/Resumes/Leave a message + lima tautan sosial, hreflang, og:image, navigasi termasuk menu HP), hero (nama di H1, Download CV + Portfolio PDF dengan `download`/`data-download`, tiga angka), Journey (semua milestone + cerita), proyek pilihan, Kind words + tautan formulir, Kontak (email, empat media sosial, tombol salin), Projects (pencarian, filter, `?filter=`, semua studi kasus), studi kasus, About, `/cv/` (dua PDF per varian), Statistik, formulir pesan, 404. Pemilih memakai peran, kamus UI, `content/`, dan id bagian (`#journey`, `#projects`, `#messages`, `#contact`) yang wajib dipertahankan oleh redesain.
- **Lighthouse pembanding (HP, median 3 run, build e2e):** `/` 99/100/100/100 · `/id/` 98 · `/about/` 100 · `/projects/` 100 · `/projects/decklify/` 100 · `/stats/` 99 · `/messages/` 100 (performa; a11y, best practices, SEO semuanya 100). `bun run lighthouse` butuh akses jaringan untuk `bunx` (di sandbox agent gagal tanpa itu).
- **Screenshot acuan** tampilan lama (beranda, Projects, About × desktop/HP × terang/gelap) dibuat di scratchpad agent untuk perbandingan, tidak di-commit.
- **Langkah berikutnya:** T13.1 (warna Giok → Nila, ADR 0018).

### 2026-10-10 · Claude Code (Opus) · Rencana baru Fase 13–14 (tampilan Giok → Nila, "satu ruang" 3D)
- **Permintaan pemilik:** tampilan lebih baik dan tidak terasa buatan AI, tidak datar, foto tetap ada, lebih banyak 3D, dan **fitur lama tidak boleh hilang**.
- **Diagnosis** (dari situs yang berjalan): kata terakhir judul diwarnai amber, badge pil dan label mono huruf kapital, tiga angka besar tanpa konteks, bola dan cincin dekoratif di sekitar foto, semua isi berupa kartu identik, warna rata tanpa cahaya; rencana Fase 13 lama (peta embedding, rasi bintang, globe titik) memakai motif yang paling umum di portfolio AI.
- **Pratinjau yang dibandingkan pemilik:** hero Aksara Jawa vs foto cetak, lalu gabungan keduanya; jalur sortir proyek (dari Reclaimyt); "full 3D" dua arti (dunia 3D penuh vs satu kanvas di belakang isi HTML; yang kedua dipilih karena tetap cepat, terbaca Google, dan sesuai ADR 0007); warna Giok, Nila, Studio, Sogan, dan tiga campuran giok-nila.
- **Keputusan pemilik:** D18 (Giok → Nila, terang = versi muda), D19 (H1 = nama), D20 (daftar indeks di Projects), D21 ("satu ruang"; menggantikan D17).
- **Dikerjakan:** Fase 13 ditulis ulang (T13.0–T13.7) dan Fase 14 baru (T14.1–T14.7) di file ini; `docs/11-roadmap.md` §H ditulis ulang dan §I baru (daftar fitur yang wajib tetap ada, dijaga e2e); README. Belum ada kode; ADR 0018/0019 ditulis di T13.1/T13.3.
- **Langkah berikutnya:** T13.0 (`tests/e2e/feature-inventory.spec.ts` dan angka Lighthouse pembanding), lalu T13.1.

### 2026-10-09 · Claude Code (Opus) · T12.5 penutupan Fase 12 (ringkasan fase)
- **Yang dibangun (Fase 12, ADR 0017):** formulir "Tinggalkan pesan" `/messages/` (EN/ID, tanpa JS tetap jalan, tanpa email penulis, persetujuan tayang wajib, honeypot, batas 3/hari); antrean privat di layanan stats (`messages.sqlite` terpisah tanpa backup, *rollback journal* + `secure_delete`, pending 90 hari, approved tanpa PR 30 hari, tanpa IP); halaman tinjau privat ber-token `/messages/review/`; workflow `kind-words.yml`: terjemahan AI → satu PR antrean `kind-words/queue` → hapus dari server, dan notifikasi harian berupa issue berisi jumlah saja. Satu aturan kontak (`src/lib/security/contact.ts`) untuk formulir, terjemahan, tes konten, dan chatbot.
- **Keputusan pemilik:** formulir di halaman sendiri; tinjau di halaman privat; PR otomatis; tanpa email; notifikasi lewat issue GitHub; seluruh fase dikerjakan selagi pemilik pergi (token dipasang di server dan GitHub atas izin itu).
- **Uji live:** kirim → notify (issue #4) → setujui/tolak → publish (PR #5, terjemahan, model antrean) → issue tertutup otomatis; PR uji ditutup, antrean server kosong. Satu bug ditemukan dan diperbaiki (terjemahan pesan tanpa jabatan).
- **Rapikan:** tidak ada dependency baru, kunci teks UI semuanya terpakai, tidak ada `TODO`, branch fase ini terhapus (sisa: `drafts/case-study-rocm-test` milik PR #2), konstanta internal tidak lagi diekspor.
- **Sisa untuk pemilik:** simpan `MESSAGES_ADMIN_TOKEN` dari `/opt/portfolio/.env` ke password manager; pastikan email notifikasi GitHub aktif untuk repo ini (*Watching*); review PR #2 dan draf AI yang menunggu; tutup issue #4/PR #5 tidak perlu (sudah ditutup).
- **Fase berikutnya:** Fase 13, T13.1 (peta proyek 3D di halaman Projects).

### 2026-10-09 · Claude Code (Opus) · T12.4 workflow kesan & pesan
- **Dikerjakan:** `kind-words.yml` (tiap jam `publish`, 08.07 WIB `notify`, manual) + `scripts/kind-words.ts` + `src/lib/messages/publish.ts`. Pesan yang disetujui → terjemahan AI (key `DRAFT_*`, teks pengunjung sebagai data, hasil dicek: skema, jabatan konsisten, tanpa kontak/markup) → entri divalidasi skema konten → **satu PR antrean** `kind-words/queue` (setiap pesan satu commit bertrailer `Kind-words-id`, sehingga tidak pernah dobel) → dihapus dari server setelah ada di PR terbuka. Pesan bahasa Inggris tetap masuk walau terjemahan gagal; pesan bahasa Indonesia dicoba lagi tiap jam. `notify`: satu issue berisi jumlah saja (email GitHub), komentar bila jumlah berubah, ditutup bila nol.
- **Dari review:** *blocker*: tes konten memakai aturan nomor HP lama dan menolak `**`, sehingga pesan wajar ("08-10-2024", "Rp 62 000 000") gagal terus → **satu aturan kontak** di `src/lib/security/contact.ts` untuk formulir, terjemahan, tes konten, dan chatbot; `**` dibuang di formulir dan terjemahan. Banyak PR per pesan akan saling konflik → satu PR antrean; branch tanpa PR dianggap belum selesai; cron harian digeser dari awal jam; teks persetujuan dan docs menyebut bahwa isi pesan terbaca publik di GitHub begitu masuk PR. `/security-review`: tanpa temuan.
- **Diuji:** 496 tes unit (termasuk entri yang dibuat selalu lolos tes konten); uji live menyusul setelah merge (workflow harus ada di `main`).
- **Uji live:** dua pesan uji lewat API publik → `notify` membuka issue #4 (jumlah saja) → satu disetujui, satu ditolak → `publish` membuka PR #5 dan menghapus salinan di server. Uji ini menemukan bug: terjemahan pesan tanpa jabatan selalu ditolak (cek "teks kosong" membaca jabatan yang tidak ada sebagai teks kosong); diperbaiki + tes regresi, dan alasan penolakan kini menyebut field dan kode masalah (tanpa teks).
- **Langkah berikutnya:** uji ulang (pesan ID tanpa jabatan ditambahkan ke PR #5), bersihkan PR/issue uji, lalu T12.5 (penutupan Fase 12, rilis 1.4.0).

### 2026-10-09 · Claude Code (Opus) · T12.3 halaman tinjau privat + token di server
- **Server (atas izin pemilik mengerjakan seluruh Fase 12):** `compose.yml` baru disalin (cadangan di `backups/`), `MESSAGES_ADMIN_TOKEN` dibuat di `/opt/portfolio/.env` (tidak pernah dicetak; ambil dari sana untuk password manager) dan disalin ke secret repo GitHub; `docker compose up -d stats` → log `kind words form open`, `/api/messages/count` = 0, tanpa token 401.
- **Dikerjakan:** `/messages/review/` + `/id/messages/review/` (`MessageReview.astro`): token di `sessionStorage` per tab, daftar pending (semua teks lewat `textContent`, tautan hanya bila https), ringkasan jumlah pending/approved, Setujui/Tolak dengan konfirmasi, token salah → dilupakan. `noindex`, `Disallow` di robots, `track={false}` (opsi baru di `PageLayout`).
- **Diuji:** 12 e2e (teks aman dari XSS, tautan `javascript:` tetap teks, konfirmasi, token dikirim, token salah, privat/robots/tanpa statistik, axe terang/gelap, tombol ≥ 44 px); dilihat langsung di desktop dan HP (gaya tombol kartu sempat hilang karena dibuat skrip, diperbaiki dengan `:global`).
- **Dari review (tanpa blocker):** setelah Setujui/Tolak kartu dihapus dan jumlah diperbarui di tempat (tadinya memuat ulang seluruh antrean, bisa balapan dan menimpa status sukses); tombol "Muat ulang antrean"; 404 = sudah diproses di tempat lain (kartu hilang, pesan jelas); fokus pindah ke kartu berikutnya / ringkasan / kolom token; tombol menyebut nama penulis (`aria-describedby`); placeholder diisi dengan fungsi (pola `$&` di nama tidak berlaku); tanggal sesuai bahasa halaman; tautan profil menampilkan alamat hasil parse (domain mirip terlihat); `autocomplete=current-password`. `/security-review`: tanpa temuan. 18 e2e.
- **Langkah berikutnya:** T12.4 (workflow PR otomatis + notifikasi harian).

### 2026-10-09 · Claude Code (Opus) · T12.2 halaman formulir
- **Dikerjakan:** `/messages/` dan `/id/messages/` (`MessageForm.astro`): field nama, jabatan (opsional), hubungan, pesan (penghitung karakter), tautan profil (opsional), centang persetujuan, honeypot tersembunyi dari orang dan pembaca layar, kotak "Apa yang terjadi pada pesan Anda" (nama dan email pemilik dari `content/profile.yaml`). Dengan JS: kirim JSON, field yang ditolak diberi `aria-invalid` + pesan yang terhubung, fokus ke field pertama. Tanpa JS: form biasa → 303 ke `/messages/sent/` atau `/messages/not-sent/` (keduanya `noindex`). Bagian Kesan & pesan di beranda kini selalu menampilkan ajakan + tombol ke formulir; footer menautkannya.
- **Dari review (tanpa blocker):** kirim ganda saat halaman berpindah dicegah; fokus ke field teratas yang ditolak (urutan halaman); pesan "coba lagi nanti" terpisah dari "periksa kolom"; penghitung karakter tidak lagi dibacakan tiap ketikan; garis tepi field memakai `--ink-muted` (kontras ≥ 3:1, WCAG 1.4.11); teks privasi dan persetujuan menyebut bahwa pesan yang disetujui juga ada di kode sumber publik GitHub; angka batas dari `MESSAGE_LIMITS`; honeypot bernama `hp_field` (tidak diisi autofill); proxy dev `/api/messages`; `/messages/` masuk Lighthouse CI; docs/02.
- **Diuji:** 30 e2e (desktop + HP: kirim JSON, error per field, urutan fokus, kirim ganda, ID, honeypot, tanpa JS, noindex, tautan beranda/footer, axe terang/gelap); dilihat langsung di desktop dan HP; Lighthouse lokal (HP) `/messages/` 100/100/100/100, ketujuh halaman lulus ambang.
- **Langkah berikutnya:** T12.3 (halaman tinjau privat).

### 2026-10-09 · Claude Code (Opus) · T12.1 API kesan & pesan
- **Rencana Fase 12 disetujui pemilik** (formulir di halaman sendiri; tinjau di halaman privat ber-token; PR otomatis untuk pesan yang disetujui; tanpa email penulis; notifikasi harian lewat issue berisi jumlah saja). Pemilik meminta seluruh Fase 12 dikerjakan selagi ia pergi.
- **Dikerjakan:** modul `messages` di layanan stats (ADR 0017): `POST /api/messages` (JSON atau form biasa → 303), endpoint pemilik ber-token `MESSAGES_ADMIN_TOKEN` (pending, approve, reject, approved, published, count); `messages.sqlite` terpisah tanpa backup, *rollback journal* + `secure_delete`; purge saat mulai dan tiap 6 jam (pending 90 hari, approved tanpa PR 30 hari); validasi bersama di `src/lib/messages/`; Caddy `/api/messages*` (no-store, 8 KiB); compose, `.env.example`, docs/02, 07, 10 §3.2.
- **Dari review:** teks yang dihapus sempat tersisa di file WAL (diganti rollback journal, diuji dengan membaca file); purge tadinya hanya berjalan saat ada kiriman; aturan kontak salah menolak `ASP.NET`, tanggal, dan nominal Rupiah, tetapi meloloskan nomor bertitik/berkurung (aturan baru menghitung digit); body rusak kini 400 `malformed`; batas body dinaikkan ke 8 KiB agar form tanpa JS dengan aksen/emoji tidak terpotong Caddy; honeypot dicatat sebagai `spam`. `/security-review`: tanpa temuan.
- **Diuji:** 61 tes unit pesan/stats; stack Docker lokal (170 tes e2e termasuk rute baru lewat Caddy).
- **Langkah berikutnya:** T12.2 (halaman formulir `/messages/`, halaman terkirim/belum terkirim).

### 2026-10-09 · Claude Code (Opus) · T11.7 penutupan Fase 11 (ringkasan fase)
- **Yang dibangun (Fase 11):** chatbot "Tanya Harry" di sudut setiap halaman. Komponennya: pengetahuan dari isi publik situs saat build (tanpa nomor HP, tanpa vector DB); layanan `services/assistant` (Bun, 128 MB, tanpa penyimpanan, batas per pengunjung dan harian, kill switch); widget dialog non-modal EN/ID yang dimuat saat diklik, lembar bawah di HP, pemberitahuan privasi di balik tautan "Privacy"; eval manual dengan model sungguhan (30/30); statistik jumlah pertanyaan tanpa teks. Tambahan di luar rencana: key AI per fitur, draf AI per proyek multi-repo (ADR 0016), pesan error penyedia yang menyebut jenis kuota.
- **Keputusan pemilik:** D13 (chatbot di sudut), D14 (Gemini utama, Groq cadangan, tanpa penyimpanan teks); 2026-10-09: nama key `ASSISTANT_*`/`DRAFT_*`, chatbot memakai `gemini-3.5-flash-lite` setelah membandingkan limit (ADR 0015), privasi dilipat, draf per proyek (ADR 0016), `DRAFT_*` disimpan di `.env` server sebagai arsip.
- **Rapikan:** tidak ada dependency baru di fase ini, kunci teks UI semuanya terpakai, tidak ada `TODO` tersisa, tes yang di-skip semuanya beralasan (browser/viewport/stack deploy), branch fase ini sudah dihapus (sisa: `drafts/case-study-rocm-test` milik PR #2 yang masih terbuka).
- **Sisa untuk pemilik:** review PR #2 (`rocm-test`) dan draf grup yang dibuat run terjadwal (Netflix, Chatbot RAG Gunadarma); setelah 1–2 minggu cek jumlah pertanyaan di statistik privat dan pemakaian AI Studio/Groq (bila mendekati batas: cache jawaban untuk 3 contoh pertanyaan).
- **Fase berikutnya:** Fase 12, T12.1 (formulir kesan & pesan bermoderasi, D15).

### 2026-10-09 · Claude Code (Opus) · T11.6b draf AI per proyek
- **Pertanyaan pemilik:** proyek yang sama di beberapa repo dibuatkan berapa draf? Sebelumnya satu per repo (yang bertopic), dari satu README saja. **Keputusan pemilik:** satu grup di `content/github.yaml`, satu draf (ADR 0016).
- **Dikerjakan:** `selectCandidates` mengembalikan proyek (`DraftCandidate`); grup menjadi kandidat bila salah satu anggota bertopic, tercakup bila repo anggota mana pun ditautkan, dan menunggu bila ada branch draf grup atau anggota; prompt membaca README semua anggota (12.000 karakter dibagi rata); judul/slug dari judul grup, `links.repo` = repo pertama; PR menyebut semua repo. Tes unit baru (24 tes draf).
- **Dicek dengan data GitHub sungguhan (tanpa AI):** grup Netflix tertahan oleh branch PR #3 lama; grup Gunadarma (4 repo) dan Leukemia (2 repo) masing-masing satu kandidat; run berikutnya mendraf Chatbot RAG Gunadarma dan `pengolahan-citra`.
- **Langkah berikutnya:** tutup PR #3 (Netflix, satu README) dan hapus branch-nya agar grup Netflix didraf ulang dari 3 README; T11.7.

### 2026-10-09 · Claude Code (Opus) · T11.6 chatbot tayang
- **Server** (persetujuan pemilik): `compose.yml` dan `update.sh` lama dicadangkan di `/opt/portfolio/backups/` (`*.20261009-1049`), versi baru disalin, `./update.sh` → ketiga container *healthy*, layanan memuat Gemini dan Groq. `ASSISTANT_ENABLED=true` ditambahkan ke `.env` (cadangan `.env` di `backups/`, mode 600); satu pertanyaan uji dijawab Gemini (±5 detik). `DRAFT_*` tetap ada di `.env` server sebagai arsip (pilihan pemilik; tidak dibaca layanan mana pun).
- **Situs:** package GHCR `portfolio-assistant` dijadikan publik oleh pemilik; variabel repo `PUBLIC_ASSISTANT_ENABLED=true` dibuat, Deploy dijalankan, `update.sh` menarik image web baru dan menghapus cache Cloudflare.
- **Dicek live (Playwright):** tombol "Ask about Harry"/"Tanya tentang Harry" muncul setelah health check; desktop EN (pertanyaan YOLO, 3 tautan studi kasus) dan HP ID (lembar bawah, "IPK 3,99") berfungsi; konsol tanpa error. Statistik privat: `asks.answered = 2`. Halaman utama EN/ID, `/cv/`, PDF: 200.
- **Catatan security review (alamat pengunjung):** aman; layanan membaca `CF-Connecting-IP` yang selalu diisi Cloudflare, sama seperti statistik.
- **Tindak lanjut (permintaan pemilik):** pemberitahuan privasi di bawah kotak tanya kini dilipat di balik tautan kecil "Privacy"/"Privasi" (elemen `<details>`, tanpa JS; isi D14 tetap, satu klik). Cache jawaban belum dibuat (D14: teks pertanyaan tidak disimpan); bila kuota mulai terasa, opsi yang aman privasi adalah jawaban tersimpan untuk 3 contoh pertanyaan. Cek jumlah pertanyaan di statistik privat dan pemakaian AI Studio setelah 1–2 minggu.
- **Langkah berikutnya:** T11.7 (penutupan Fase 11, rilis bertanggal).

### 2026-10-09 · Claude Code (Opus) · T11.5 uji chatbot selesai + T11.5b key terpisah dan Gemini Flash Lite
- **Eval:** 4 run lewat `gh` (dipasang pemilik). Run 1–2 memakai key draf dan `gemini-3.5-flash`: kuota hariannya hanya 20 permintaan per project, habis di tengah run 1, sehingga run 2 gagal total di Gemini. Pesan error penyedia kini menyebut jenis kuota (`…PerDayPerProjectPerModel-FreeTier`) tanpa teks bebas. Run 3 (key chatbot, Flash Lite, `split`): 27/30. Run 4: **30/30**. Rincian di `docs/assistant-eval.md`.
- **Perbaikan prompt:** angka mengikuti bahasa jawaban ("3.99" EN, "3,99" ID); jawaban selalu JSON, juga saat menolak. Penilai eval mengenali lebih banyak kata Indonesia (dua jawaban benar sempat dinilai salah).
- **Keputusan pemilik (2026-10-09, ADR 0015):** nama key per fitur, sama di GitHub, server, compose, dan kode: `ASSISTANT_GEMINI_API_KEY`/`ASSISTANT_GROQ_API_KEY` (chatbot) dan `DRAFT_GEMINI_API_KEY`/`DRAFT_GROQ_API_KEY` (draf; workflow draf ikut diubah karena secret lama sudah dihapus). Rencana key backup dan "Groq dulu" dibatalkan setelah pemilik membandingkan limit di AI Studio dan console Groq: chatbot memakai `gemini-3.5-flash-lite` (500/hari, 15/menit) lalu Groq; draf tetap `gemini-3.5-flash` lalu Groq. Eval dibagi dua: 15 kasus Gemini, 15 Groq.
- **Review:** subagent `reviewer` (tanpa blocker; temuan diperbaiki), `/security-review` seluruh Fase 11 (tanpa temuan). `bun run verify` lulus.
- **Untuk pemilik (T11.6):** (1) `DRAFT_*` tidak dipakai di server; sebaiknya dihapus dari `/opt/portfolio/.env`. (2) Server belum menjalankan chatbot dan `compose.yml` di sana masih versi lama: ikuti docs/10 §3.1 (package GHCR `portfolio-assistant` publik → salin `compose.yml` dan `update.sh` → `./update.sh` → health). (3) Cek `trusted_proxies` Caddy di belakang cloudflared (catatan security review).
- **Langkah berikutnya:** T11.6.

### 2026-10-08 · Claude Code (Opus) · T11.5 uji chatbot (disiapkan, menunggu run pemilik)
- **Sudah:** workflow manual `.github/workflows/assistant-eval.yml` (build → pertanyaan uji → laporan di *Summary* run + artifact; secret chatbot bila ada, kalau tidak secret draf AI), `scripts/assistant-eval.ts` (memakai rute produksi yang sama, kini di `services/assistant/routes.ts`), 30 kasus di `tests/eval/assistant-cases.yaml` (15 fakta EN/ID termasuk format angka ID, 4 di luar topik, 4 data pribadi, 5 *prompt injection*, 2 markup/tautan luar), penilai murni `src/lib/assistant/eval.ts` + tes, `docs/assistant-eval.md`.
- **Dari review + `/security-review` (tanpa temuan keamanan):** ekspektasi kasus diperbaiki (jawaban benar yang tadinya gagal, jawaban buruk yang tadinya lulus), cek bahasa otomatis per kasus, subset Groq kini 9 kasus pilihan yang mewakili semua kategori, jeda Groq ≥ 62 detik dihitung dari mulainya permintaan, semua action dipin ke commit, run tanpa hasil dianggap gagal, tes untuk rute produksi, catatan kuota di docs.
- **Belum (butuh pemilik):** menjalankan *Actions → Assistant eval → Run workflow* dan mengirimkan tabel *Summary*-nya; laptop ini tidak punya `gh` maupun key, jadi agent tidak bisa memicu atau membaca run. Setelah itu agent memperbaiki prompt sampai lulus, mencatat hasil di `docs/assistant-eval.md`, dan menjalankan `/security-review` seluruh fase.
- **Langkah berikutnya:** run uji oleh pemilik → perbaikan → T11.6.

### 2026-10-08 · Claude Code (Opus) · T11.4 widget chat di sudut
- **Dikerjakan:** `src/components/assistant/AskWidget.astro` di setiap `PageLayout` (bukan halaman cetak): tombol pil di kanan bawah (di HP bulat berisi ikon), tersembunyi tanpa JS dan **hanya muncul jika `/api/ask/health` menyatakan fitur menyala** (dicek sekali per tab setelah halaman dimuat), sehingga kill switch juga menyembunyikan tombolnya dan pengunjung tidak melihat fitur sebelum diluncurkan. Panel (`ask-panel.ts`) dimuat saat tombol diklik: dialog non-modal (Esc/tutup mengembalikan fokus), contoh pertanyaan, hapus obrolan, pemberitahuan privasi, obrolan bertahan antar-halaman lewat `sessionStorage`, jawaban dimasukkan sebagai teks dengan tautan hanya ke path situs, fallback CV + email saat layanan mati/gagal dan pesan khusus saat batas habis, lembar bawah di HP, `body` diberi ruang bawah agar tombol tidak menutupi footer. Semua teks dari kamus UI (EN/ID). Logika murni di `src/lib/assistant/chat.ts`.
- **Flag build `PUBLIC_ASSISTANT_ENABLED`** (bawaan mati; di produksi dari variabel repo GitHub, docs/10 §3.1 langkah 6): sebelum layanan terpasang, pengecekan health akan 404/502 dan memunculkan error konsol di setiap halaman (juga menurunkan Lighthouse *Best Practices*), jadi widget baru ikut di-build setelah peluncuran. Build e2e menyalakannya dengan API tiruan; server Lighthouse (`scripts/serve-build.ts`) menjawab `/api/ask*` dengan handler sungguhan tanpa penyedia, sehingga Lighthouse mengukur halaman dengan tombol chatbot.
- **Dari review (tanpa temuan keamanan DOM):** ring fokus keyboard kini `forest-ink` (dulu putih di atas putih pada tema terang, WCAG 2.4.7); tombol hapus obrolan ≥ 44px; di HP fokus awal ke log agar keyboard tidak menutupi lembar bawah (`dvh`); health check yang gagal tidak di-cache; batas di sisi browser dikunci sama dengan layanan lewat tes; docs/07 §6 (build Docker lokal dengan widget) dan catatan implementasi di ADR 0014 (kill switch menyembunyikan tombol). Catatan terpisah: tombol hijau di 404, About, dan studi kasus memakai ring `currentColor` yang sama; layak diperiksa di penutupan fase.
- **Statistik:** event `ask` (`answered`/`unavailable`/`limit`, tanpa teks) lewat beacon yang sudah ada (menghormati DNT/GPC); jumlahnya tampil di laporan privat `bun run stats:report` (memenuhi bagian statistik T11.6).
- **Tes:** 23 e2e widget (API tiruan, axe terang/gelap, HP, cetak), unit `chat.ts` dan laporan `ask`. Dicek visual desktop 1280 dan HP (Pixel 7), terang dan gelap; tombol diberi cincin `surface` agar terlihat di atas hero hijau.
- **Langkah berikutnya:** T11.5 (uji ±30 pertanyaan lewat workflow manual).

### 2026-10-08 · Claude Code (Opus) · T11.3 infrastruktur chatbot
- **Dikerjakan:** target `assistant` di `docker/Dockerfile` (Bun + `server.js` + pengetahuan build itu, healthcheck), matrix deploy `[web, stats, assistant]`, service `assistant` di `docker/compose.yml` (hardening yang sama, 128 MB, tanpa volume, `ASSISTANT_ENABLED` bawaan `false`, key `ASSISTANT_GEMINI_API_KEY`/`ASSISTANT_GROQ_API_KEY` terpisah dari draf AI), Caddy `/api/ask*` (`no-store`, body maks. 8 KB, alamat pengunjung diteruskan), handler kini menolak situs lain/bot (403) sebelum kill switch. `.env.example`, docs/07, docs/10 §2, §3.1 (urutan pemasangan, kill switch, kuota, log), §6.4.
- **Diuji terhadap container (`test:e2e:docker`):** 157 lulus, termasuk health `/api/ask/health` dan penolakan origin lain (403) serta body > 8 KB (413). Memori: assistant ±20 MiB / 128, web ±21 / 96, stats ±17 / 128. Tes kesan & pesan kini bertanda `@fixture` (dulu gagal di uji Docker karena `messages.yaml` asli kosong).
- **Dari review + `/security-review` (tanpa temuan keamanan):** `update.sh` kini tetap menghapus cache Cloudflare untuk image web yang berubah walau layanan lain gagal *health check* (tidak jika web sendiri tidak sehat), dan tetap melaporkan kegagalan (2 tes baru); deploy memakai `fail-fast: false` agar image chatbot yang gagal tidak membatalkan image situs; batas harian chatbot ternyata direset setiap deploy, dicatat di docs/10 §3.1 dan ADR 0014 bersama syarat project AI Studio tanpa billing; `web` tidak lagi bergantung pada `assistant`.
- **Penting untuk pemilik (T11.6):** package GHCR `portfolio-assistant` dibuat privat oleh deploy pertama; **jadikan publik sebelum menyalin `compose.yml` dan `update.sh` baru ke server**, kalau tidak `update.sh` berhenti untuk semua image (docs/10 §3.1).
- **Langkah berikutnya:** T11.4 (widget chat di sudut).

### 2026-10-08 · Claude Code (Opus) · T11.2 layanan `services/assistant`
- Pemilik meminta Fase 11 dikerjakan sampai akhir fase.
- **Dikerjakan:** penyedia Gemini/Groq dipindah ke `src/lib/ai/` (skema JSON, retry, timeout jadi opsi; draf AI tetap sama, 19 tesnya lulus tanpa diubah). `src/lib/assistant/ask.ts` (validasi permintaan 1–500 karakter, riwayat ≤ 6; prompt dengan pengetahuan sebagai instruksi dan obrolan sebagai data; pemeriksa jawaban: skema, tanpa HTML/URL/Markdown, tanpa nomor HP, tautan hanya path pengetahuan dan diarahkan ke `/id/` sesuai bahasa halaman) dan `limits.ts` (10/jam, 30/hari per pengunjung, 300/hari total, ≤ 3 bersamaan). `services/assistant/` (`POST /api/ask`, `GET /api/ask/health`): Origin wajib dari situs, bot ditolak, hash harian tanpa IP dengan salt di memori, Gemini (12 s, pengetahuan lengkap) → Groq (8 s, ringkas, JSON schema ketat) → 503 `unavailable`; kill switch `ASSISTANT_ENABLED` (bawaan mati); log tanpa teks. 37 tes baru dengan penyedia tiruan.
- **Dari review + `/security-review` (tanpa temuan keamanan):** body > 8 KB ditolak sebelum dibaca (`maxRequestBodySize`); Groq hanya menerima 2 pesan terakhir, *reasoning effort* rendah, dan batas 1.024 token jawaban agar muat dalam 8 ribu token/menit; obrolan dikirim sebagai satu nilai JSON sehingga pembatas tidak bisa dipalsukan; pemeriksa teks tidak lagi menolak "< 100 ms" atau "R&D"; kelebihan tautan dipotong; hash pengunjung hanya dari alamat (ganti User-Agent tidak membuka batas baru). Dicatat untuk T11.5: coba skema JSON untuk Gemini bila jawabannya sering salah bentuk.
- **Dicek lokal:** tanpa key layanan menyatakan dirinya mati (`{"error":"disabled"}`), memori ±85 MB (batas container nanti 128 MB). Belum diuji dengan model sungguhan (T11.5).
- **Langkah berikutnya:** T11.3 (Dockerfile, compose, Caddy `/api/ask*`, `.env.example`, docs/07 dan docs/10) + `/security-review`.

### 2026-10-08 · Claude Code (Opus) · T11.1 ADR 0014 + pengetahuan chatbot
- **Keputusan pemilik:** chatbot boleh mengetahui **semua isi publik web** (termasuk email publik dan kartu repo GitHub; tanpa nomor HP, draf, item tersembunyi).
- **Dikerjakan:** `docs/adr/0014-ask-harry-assistant.md` (layanan terpisah, Gemini → Groq → pesan cadangan, tanpa penyimpanan, batas pemakaian, tanpa vector DB, widget sudut, kill switch; kuota Groq dicek: `gpt-oss-120b` 8 ribu token/menit, 1.000 permintaan dan 200 ribu token/hari; kuota Gemini hanya terlihat di AI Studio). `src/lib/assistant/` (skema, penyusun bagian, anggaran) + endpoint build `src/pages/assistant-knowledge.json.ts` yang memakai query halaman, dan langkah build `scripts/generate-knowledge.ts` → `build-meta/knowledge.json` (±15.900 token, batas 25 ribu) dan `knowledge-compact.json` (±4.100, batas 5 ribu); build gagal jika tautan mati, pola nomor HP, atau melewati anggaran; endpoint dihapus dari situs. 23 tes unit baru.
- **Catatan ukuran:** versi ringkas awalnya ±5.700 token; poin pengalaman ke-3 dan seterusnya, tag, tautan, dan isi studi kasus dipindah ke `detail` (hanya versi lengkap) agar ada ruang untuk ±9 studi kasus dari draf AI.
- **Dari review:** tes e2e `assistant-knowledge.spec.ts` membuktikan pengetahuan hanya berisi studi kasus yang terbit (tanpa draf), tanpa pola nomor HP, path valid, dan endpoint tidak tersaji (404); build e2e kini menulis ke `build-meta-e2e/` agar tidak menimpa pengetahuan asli; judul studi kasus menjadi label ("Problem:") dan tautan Markdown dibuang; file hasil divalidasi skemanya; peringatan di atas 90% anggaran; kesan & pesan jadi bagian sendiri (2 pertama di versi ringkas); PDF varian CV boleh ditautkan; panduan error di docs/10 §5.8 dan docs/04.
- **Langkah berikutnya:** T11.2 (layanan `services/assistant`, refaktor penyedia ke `src/lib/ai/`).

### 2026-10-08 · Claude Code (Opus) · T10.4 penutupan Fase 10 (ringkasan fase)
- **Dibangun di Fase 10:** model varian `content/cv-variants.yaml` dengan label fokus pada `highlights` (T10.1); PDF per varian EN/ID saat deploy di `/downloads/cv/`, masing-masing ≤ 2 halaman, ATS-friendly, tanpa nomor HP, dites per varian (T10.2); 6 varian (AI/ML, Data Engineer, Data Analyst, Product Manager, Project Manager, Management Trainee) di halaman `/cv/` (noindex) yang ditautkan di footer "Resumes" (T10.3).
- **Keputusan pemilik:** D10 (6 varian, Product dan Project dipisah, tanpa CV per perusahaan, tautan footer); 12 PDF varian disetujui 2026-10-08.
- **Penutupan:** tidak ada kode, kunci teks UI, dependency, aset, atau branch yang tersisa (dicek ulang setelah T9.6); `docs/02` dan `docs/09` sudah memuat varian. Dari review: `docs/04` (tabel file kini memuat `cv-variants.yaml` dan `messages.yaml`, menu CMS *Varian CV*, dan default `skills` varian yang benar: grup CV umum, bukan semua grup), SRS (FR-08a, route cetak varian), dan label "CV utama" di `/cv/` yang kini mengambil baris peran dari `profile.yaml` (sebelumnya tertulis di kamus UI). README dan `docs/11` diperbarui statusnya. CHANGELOG rilis **1.2.0 (2026-10-08)** berisi Fase 10 dan jadwal draf dua kali sehari; `package.json` 1.2.0.
- **Cek situs live (2026-10-08, build dari `88035b0`):** beranda EN/ID, `/cv/` dan `/id/cv/`, `/stats/`, PDF utama dan varian, `/api/stats/summary` menjawab 200; label "Main CV (AI Product Manager)" / "CV utama (AI Product Manager)" kini dari `profile.yaml`. Tag `v1.2.0` di-push atas izin pemilik (berlaku juga untuk rilis penutupan fase berikutnya).
- **Sisa untuk pemilik:** tidak ada untuk Fase 10. Bila ingin varian baru atau mengubah isi varian: CMS → *Varian CV* (docs/04).
- **Fase berikutnya:** Fase 11, mulai T11.1 (ADR 0014 + `knowledge.json`).

### 2026-10-08 · Claude Code (Opus) · Tindak lanjut T9.6: T10.3, tag rilis, jadwal draf AI
- **T10.3 disetujui pemilik** (12 PDF varian "sudah bagus"); tinggal penutupan Fase 10 (T10.4).
- Tag git `v1.0.0` (commit `0918c4e`, akhir 2026-10-07) dan `v1.1.0` (`aacf06e`, penutupan Fase 9) di-push atas izin pemilik.
- **Jadwal draf AI:** run terjadwal pertama (2026-10-08 02:41 UTC) tidak pernah dibuat GitHub (API: 0 run `schedule`); jadwal `Deploy` juga terlambat atau terlewat beberapa kali. Penyebab di sisi GitHub (jadwal *best-effort*). Pilihan pemilik: dua jadwal per hari (`41 2,14 * * *`), dicatat di docs/10 §3 dan §5.5.
- Ada 9 repo bertopic `portfolio` tanpa studi kasus; pemilik setuju semuanya dibuatkan draf (±2 PR per run sampai habis). Semua sudah ada di `include` `content/github.yaml`, jadi menghapus topic hanya menghentikan draf, kartunya tetap tampil.
- Pemilik bertanya cara mengisi kesan & pesan; dijelaskan (CMS → *Kesan & pesan*, hanya dengan izin penulis). Belum ada isi.
- **Langkah berikutnya:** cek run draf berikutnya (21:41 WIB) membuka PR dua bahasa; T10.4; T11.1.

### 2026-10-08 · Claude Code (Opus) · T9.6 penutupan Fase 9 (ringkasan fase)
- **Dibangun di Fase 9:** positioning **AI Product Manager** di hero, About, CV umum, Portfolio, JSON-LD (T9.1); `skills.yaml` 8 grup dengan `show_on_cv` agar CV umum tetap 2 halaman (T9.2); 11 studi kasus bahasa Indonesia di `content/projects/id/` dengan fallback dan tes kesamaan struktur (T9.3); bagian "Kind words / Kesan & pesan" dari `content/messages.yaml`, tersembunyi selama kosong (T9.4); format angka per bahasa lewat `localizeNumber` + tes (T9.5). Tambahan di luar tugas: profil Medium, judul "Finalist", template prompt sesi.
- **Keputusan pemilik:** D8, D9, D11, D12, D15, D16 (dan rencana D13, D14, D17 untuk Fase 11 dan 13).
- **Penutupan:** satu kunci teks UI tak terpakai (`portfolio.page`) dan `src/lib/seo/.gitkeep` dihapus; tidak ada dependency, komponen, atau aset yang tak terpakai; tidak ada `TODO`; semua `test.skip` beralasan. README, `docs/02` (struktur folder kini sesuai kode), `docs/11` (Fase 9–13, tabel keputusan D8–D17), `docs/README.md`, dan tabel `AGENTS.md` §1 diperbarui. CHANGELOG punya rilis **1.0.0 (2026-10-07, Fase 0–8)** dan **1.1.0 (2026-10-08, Fase 9)**; `package.json` ikut 1.1.0. Branch lokal `feat/T9.2-skills` dihapus setelah perbaikan `docs/06` di dalamnya (commit `911d2d2`, belum ada di `main`, berbeda dari catatan serah terima) dibawa ke `main`; branch remote `drafts/case-study-camera-genai` dihapus.
- **Sisa untuk pemilik:** headline LinkedIn "AI Product Manager"; meninjau 12 PDF varian di `/cv/` (T10.3); mengisi `content/messages.yaml` bila sudah ada pesan yang diizinkan; memastikan run draf AI dua bahasa pertama (tab *Actions* → *Case study drafts*).
- **Cek situs live (2026-10-08, build 06:20 UTC, ±17 menit setelah push):** beranda, About, Projects, studi kasus, `/stats/` EN/ID, `/cv/` (12 PDF varian), 4 PDF utama, `/api/health`, dan `/api/stats/summary` menjawab 200; baris peran "AI Product Manager" dan angka gaya Indonesia (`92,5%`) tampil benar.
- **Fase berikutnya:** T11.1 (ADR 0014 + pengetahuan dari konten); T10.4 setelah tinjauan T10.3.

### 2026-10-08 · Claude Code (Opus) · Akhir sesi: ringkasan dan serah terima
- **Sudah (sesi ini):** T9.1 positioning, T9.2 skill (8 grup, CV umum tetap 2 halaman), T9.3 studi kasus ID, T9.4 kesan & pesan, T9.5 format angka; Fase 10 T10.1–T10.2 dan isi T10.3 (6 varian di `/cv/`, tautan footer "Resumes"); Medium dan judul "Finalist"; aturan penutupan fase (`AGENTS.md` §2a); rencana Fase 11 (chatbot di sudut, D13/D14) dan Fase 13 (empat 3D, D17). Semua sudah di-push kecuali commit penutup ini.
- **Belum:** T9.6 penutupan Fase 9; T10.3 tinjauan pemilik atas 12 PDF varian lalu T10.4; seluruh Fase 11–13. Uji draf AI dua bahasa belum terjadi (run terjadwal 2026-10-08 02:41 UTC belum muncul sampai 05:44 UTC; GitHub bisa menunda atau melewatkan jadwal): cek tab *Actions*, atau jalankan *Case study drafts* manual.
- **Langkah berikutnya:** (1) T9.6 sesuai `AGENTS.md` §2a, termasuk menghapus branch lokal `feat/T9.2-skills` (tercampur dengan commit sesi lain, isinya sudah di `main`) dan branch remote `drafts/case-study-camera-genai` yang sudah di-merge; (2) T11.1.
- **Catatan:** jangan jalankan dua sesi yang menulis kode di folder yang sama; sesi lain sempat berpindah branch dan meng-stash di tengah T9.2. Pratinjau pemilik: 3D https://claude.ai/artifact/4FEfd4Ce4LKWzeaYZB9gfw, chatbot https://claude.ai/artifact/9bHCrGGLHm7t1BJoh2fV7a. Commit ini belum di-push (permintaan pemilik).

### 2026-10-08 · Claude Code (Opus) · Rencana Fase 11: chatbot di sudut
- Pemilik membandingkan pratinjau dan memilih **chatbot di sudut** (D13), lalu meminta rencana yang matang. Rencana disetujui: layanan terpisah `services/assistant`, pengetahuan lengkap (Gemini) + ringkas (Groq, karena batas ±8 ribu token/menit), tanpa penyimpanan percakapan di server, batas per pengunjung dan harian, validasi jawaban, kill switch, widget yang dimuat saat diklik, uji ±30 pertanyaan lewat workflow manual.
- Dikerjakan: Fase 11 ditulis ulang (T11.1–T11.7), D13 dicatat, `docs/11-roadmap.md` §E diperbarui. Belum ada kode.
- Langkah berikutnya: T9.6 (penutupan Fase 9), lalu T11.1.

### 2026-10-08 · Claude Code (Opus) · Penutupan fase dan keputusan asisten AI
- Pemilik meminta proyek dirapikan dan didokumentasikan di setiap akhir fase. Ditambahkan `AGENTS.md` §2a (checklist penutupan) dan tugas penutup T9.6, T10.4, T11.6, T12.2, T13.5.
- D14 diputuskan: Gemini utama, Groq cadangan, pertanyaan tidak disimpan. D13: pemilik meminta contoh; pratinjau tombol di hero + bagian "Tanya tentang saya" di About: https://claude.ai/artifact/9bHCrGGLHm7t1BJoh2fV7a.
- Langkah berikutnya: T9.6 (Fase 9 sudah selesai semua tugasnya); D13 setelah pemilik melihat pratinjau.

### 2026-10-08 · Claude Code (Opus) · Rencana 3D tambahan (Fase 13)
- Pemilik meminta 3D lain yang menarik. Dibuat pratinjau interaktif empat ide (peta proyek, rasi skill, globe pengunjung, 404) dengan data dan palet situs; pemilik memilih **keempatnya**, dikerjakan **setelah Fase 11 dan 12** (D17).
- Dikerjakan: Fase 13 (T13.1–T13.4) dan §H di `docs/11-roadmap.md`. Belum ada kode.
- Langkah berikutnya: Fase 11 butuh keputusan D13–D14 dari pemilik.

### 2026-10-08 · Claude Code (Opus) · T9.2 skill lebih lengkap
- D11 diputuskan: pemilik mencentang semua kandidat, lalu mengonfirmasi setiap tool di pilihan gabungan (Airflow dan Spark, Power BI/Tableau/Looker, Jira dan Notion).
- Dikerjakan: `skills.yaml` menjadi 8 grup (AI & ML, LLM & generative AI, Data, Cloud & MLOps, Web & produk, Manajemen produk & proyek, Kepemimpinan, Bahasa), ditambah skill yang sudah terbukti di konten (Python, OpenCV, Streamlit, Prometheus/Grafana, Gemini API) dan dua skill produk dari Decklify yang ada di pratinjau yang disetujui pemilik (validasi produk dengan NPS, model bisnis); grup skill setiap varian CV diperbarui. Tes baru menolak teks yang terpotong karena koma tanpa tanda kutip di `{ ... }` (sebelumnya potongan itu terhapus diam-diam oleh `pruneEmpty`).
- CV umum sempat 3 halaman. Pilihan pemilik: penulisan diringkas tanpa pengulangan (mis. `SQL (PostgreSQL)`, `Spark/PySpark`, tanpa "MLOps" di grup Cloud & MLOps) dan grup Web & produk serta Kepemimpinan tidak tampil di CV umum (`show_on_cv: false`, baru untuk grup skill), tetap di website dan varian. Hasil: CV umum dan 12 varian semuanya 2 halaman.
- Catatan: sesi lain sempat berpindah branch dan meng-stash di folder yang sama saat T9.2 dikerjakan; perubahan dipulihkan dari commit `911d2d2` ke branch bersih. Jangan jalankan dua sesi yang menulis kode di folder yang sama.
- Belum: -. Langkah berikutnya: tinjauan pemilik atas PDF varian (T10.3); D13–D14 untuk Fase 11.

### 2026-10-08 · Claude Code (Opus) · Template prompt sesi
- Pemilik minta cara menulis prompt untuk membuka sesi baru dan melanjutkan progres. `docs/06-development-workflow.md` §3 kini berisi siklus satu sesi, 6 template (lanjutkan, tugas tertentu, lanjutkan yang terputus, permintaan baru, tutup sesi, review), cara menulis permintaan sendiri, dan kebiasaan di Claude Code.
- Belum di-push (atas permintaan pemilik), begitu juga commit setup sebelumnya.

### 2026-10-08 · Claude Code (Opus) · Setup Claude Code dan hemat konteks
- Pemilik bertanya cara terbaik memakai Claude Code (Graphify, CLAUDE.md, pengaturan, subagent, cara menulis prompt). Saran: Graphify belum perlu untuk repo sekecil ini; pemborosan token terbesar adalah `PROGRESS.md` yang dibaca utuh setiap sesi.
- Dikerjakan: log sesi lama pindah ke `docs/progress-archive.md` (PROGRESS.md 520 → ±230 baris); urutan baca di `AGENTS.md` §1 hanya mewajibkan bagian status dan log terbaru; `.claude/settings.json` (izin perintah verifikasi dan git yang hanya membaca, larangan membaca `CV/` dan `.env`); `CLAUDE.md` dan template di `docs/06` meminta agent bertanya dulu bila permintaan ambigu.
- Catatan: larangan baca di `.claude/settings.json` berlaku untuk tool Read/Edit Claude Code, bukan pagar mutlak (perintah shell tetap bisa membaca file). Aturan tertulis di `AGENTS.md` §3 tetap berlaku.

### 2026-10-08 · Claude Code (Opus) · Medium dan judul "Finalis"
- Pemilik: tambah Medium; Neurontara Data Clash sebenarnya tim finalis; "Finalis" atau "Tim Finalis"?
- Dikerjakan: platform sosial `medium` (skema, ikon, label, statistik klik `outbound`, CMS, docs 01/04/08); penghargaan memakai "Finalist"/"Finalis" secara konsisten dengan keterangan tim dalam kurung. Label footer "Resumes"/"Resume" (pilihan pemilik) juga sudah tayang.
- Belum: -. Langkah berikutnya: tinjauan pemilik atas 12 PDF varian (T10.3), D11 (skill), hasil uji draf AI dua bahasa.

### 2026-10-08 · Claude Code (Opus) · T10.3 tinjauan pemilik: varian dipisah, tautan footer
- Pemilik: (1) pisahkan Product Manager dan Project Manager; (2) Management Trainee adalah program, bukan jabatan; (3) tautan daftar varian di footer di samping statistik.
- Dikerjakan: label fokus baru `project` (10 poin delivery/koordinasi); varian `product-manager` dan `project-manager` menggantikan `product-project-manager`; baris peran MT menjadi "Informatics Graduate · Technology & Leadership". Daftar varian pindah dari `/print/cv-variants/` ke halaman situs biasa **`/cv/`** ("CV per posisi"), ditautkan di footer, tetap noindex; unduhan tercatat sebagai `download-cv`. Saran saya agar tetap tersembunyi (positioning AI Product Manager) sudah disampaikan; pemilik memilih footer.
- Belum: tinjauan akhir pemilik atas 12 PDF varian.

### 2026-10-08 · Claude Code (Opus) · Fase 10: varian CV (T10.1–T10.3)
- D10 disempurnakan bersama pemilik: pemilik tidak ingin membuat PDF di laptop, jadi PDF varian dibuat saat deploy di `/downloads/cv/` (tanpa tautan, dilarang di robots.txt), dengan daftar di `/print/cv-variants/`.
- T10.1: `content/cv-variants.yaml`, label `focus` pada poin pencapaian, `applyVariant` (pekerjaan dan pendidikan selalu tampil; kepemimpinan/pelatihan yang tidak relevan disembunyikan), skema, menu CMS "Varian CV", tes. Temuan reviewer diperbaiki (gelar menyimpan poin pertama, tebal di ringkasan varian, skill unik, tes CMS untuk multi-select).
- T10.2: `CvDocument` mengikuti urutan bagian varian; halaman `/print/cv/<id>/`; 10 PDF tambahan, semuanya 2 halaman dan ±200 KB; tes e2e per varian (urutan bagian, baris peran, tanpa nomor HP, ≤ 2 halaman), dan tes bahwa tidak ada halaman yang menautkan varian.
- T10.3: lima varian (AI/ML Engineer, Data Engineer, Data Analyst, Product / Project Manager, Management Trainee) dengan ringkasan EN/ID dari fakta yang sudah ada; 49 poin diberi label fokus. **Belum:** tinjauan pemilik. Varian data masih tipis karena skill data (SQL, Pandas, dll.) menunggu D11/T9.2.

### 2026-10-08 · Claude Code (Opus) · Tinjauan T9.3, uji draf AI, mulai Fase 10
- Pemilik menyetujui 11 terjemahan studi kasus: T9.3 selesai.
- Pemilik meminta Fase 10 dikerjakan sekarang walau T9.2 (D11) belum diputuskan; aturan "jangan loncat fase" dikesampingkan atas izin pemilik.
- Uji draf AI dua bahasa: 9 repo bertopic `portfolio` tanpa studi kasus memenuhi syarat (README cukup panjang), jadi run terjadwal 2026-10-08 02:41 UTC menjadi uji nyata pertama (2 repo per run: `rocm-test`, `netflix-big-data-analytics`). Tidak bisa dipicu manual dari laptop (tanpa token GitHub).

### 2026-10-08 · Claude Code (Opus) · T9.4 kesan & pesan
- Pemilik: ini pesan yang ditinggalkan orang lain, tidak harus bernama "testimoni". Nama bagian menjadi **"Kind words" / "Kesan & pesan"**; file `content/messages.yaml`, menu CMS "Kesan & pesan", `role` opsional.
- Dikerjakan: skema `messageSchema` (wajib `approved` = bulan izin), loader yang menerima daftar kosong, bagian di beranda (antara Projects dan Contact, `figure`/`blockquote`, fallback `lang="en"`), fixture e2e fiktif lewat `MESSAGES_FILE`, tes unit/e2e/axe. File awal kosong, jadi **belum ada yang tampil di situs**; tidak ada pesan yang dikarang.
- Langkah berikutnya: pemilik menambahkan pesan (dengan izin) lewat CMS; T12.1 nanti mengisi file yang sama lewat formulir.

### 2026-10-08 · Claude Code (Opus) · T9.3 studi kasus bahasa Indonesia
- Dikerjakan: body Indonesia di `content/projects/id/<slug>.md` (koleksi `projectTranslations`, helper `getCaseStudyBody`), dipakai halaman studi kasus dan Portfolio PDF ID; catatan "ditulis dalam bahasa Inggris" + `lang="en"` hanya bila terjemahan belum ada. Menu CMS "Studi kasus (Indonesia)"; menu "Studi kasus" tidak lagi menampilkan subfolder. Tes kesamaan struktur (judul bagian, gambar, judul) dan format angka ID. Draf AI (T8.2) kini menulis Problem/Approach/Result dalam EN + ID dan membuka PR berisi dua file.
- 11 studi kasus diterjemahkan oleh Claude (istilah teknis tetap Inggris, D12; angka gaya ID, D16). Judul proyek tetap satu bahasa seperti sebelumnya.
- Belum: **pemilik meninjau** 11 terjemahan di `/id/projects/<slug>/` (atau file di `content/projects/id/`). Setelah itu tandai `[x]`.

### 2026-10-08 · Claude Code (Opus) · T9.5 format angka
- Keputusan D16 diganti: ikuti aturan baku tiap bahasa (pemilik menanyakan aturan EN/ID; usulan "titik untuk semua" ditarik).
- Teks `content/` ternyata sudah benar per bahasa. Yang salah hanya nilai satu-bahasa: angka hero dan angka utama proyek tampil `92.5%` di halaman ID. Dibuat `localizeNumber` (menggantikan `formatGpa`) yang dipakai hero, kartu proyek, halaman studi kasus, Portfolio PDF, CV, About, Journey. Label kotak deteksi ID menjadi `0,99`. Angka Decklify `3 months` (tampil Inggris di halaman ID) dipecah menjadi `3` + label.
- Penjaga: `tests/unit/content/number-format.test.ts` (content + kamus UI). Aturan di docs/04 §6 dan prompt draf AI.

### 2026-10-08 · Claude Code (Opus) · T9.1 positioning
- Dikerjakan: `profile.role` = "AI Product Manager" (EN + ID); tagline, ringkasan, dan tiga angka hero ditulis ulang dengan suara produk (3 bulan ke peluncuran, NPS +45, akurasi 92,5%); label kotak deteksi "person · AI PM 0.99"; prompt draf AI (T8.2) dan README menyesuaikan. Semua angka berasal dari pengalaman yang sudah tercatat. MAPRES keluar dari ringkasan (tetap tebal di Pendidikan) agar CV EN dan ID tetap 2 halaman. Tampilan hero dicek di desktop dan HP.
- Belum: pemilik menyamakan headline LinkedIn.
- Langkah berikutnya: T9.5 (format angka, D16).

### 2026-10-07 · Claude Code (Opus) · Rencana Fase 9–12
- Permintaan pemilik: rencana lanjutan yang terarah untuk personal branding (AI Engineer vs Product/Project vs Data), baris "AI Engineer · Founder, Decklify", CV per posisi/perusahaan, skill lebih lengkap (GCP, LangChain, …), asisten AI tentang pemilik, komentar dari orang lain, dan terjemahan studi kasus.
- Dibuat `docs/11-roadmap.md` (analisis, rekomendasi, rancangan asisten AI) dan Fase 9–12 di atas dengan kriteria penerimaan. **Belum ada kode.** Langkah berikutnya: pemilik memutuskan D8–D15, lalu T9.1.

### 2026-10-07 · Claude Code (Opus) · Projects: pencarian + filter per bidang
- Filter tag otomatis (Jupyter Notebook, RTSP, …) diganti **6 bidang** yang diatur pemilik di `profile.yaml` → `projects.categories` (Computer Vision 9, NLP & Generative AI 9, Edge & real-time 4, MLOps & deployment 3, Web & product 4, Data & forecasting 2 dari 20 proyek), plus **kotak pencarian** dan status "Menampilkan n dari 20 proyek". Pilihan disimpan di URL (`?filter=…&q=…`), jadi link terfilter bisa dikirim ke recruiter.
- Repo GitHub belum punya topics: field baru `tags` di `content/github.yaml` (sudah diisi untuk 9 repo; digabung ke topics tanpa duplikat). Pemilik boleh memindahkannya ke topics GitHub kapan saja.
- `src/lib/content/categories.ts` (kategori, pencarian tanpa beda huruf/aksen), `src/lib/i18n/format.ts` (`fill`), `ProjectFilter.astro` menggantikan `TagFilter.astro`; `collectTags`/`filterByTag` dihapus. Tanpa JS semua proyek tetap tampil.
- Dari review: tes e2e filter kini membaca bidang, jumlah, dan kata pencarian dari halaman (bukan isi konten), jadi mengganti nama bidang di CMS tidak memblokir deploy; id bidang wajib unik; tombol 44 px; status awal dirender server (tidak diumumkan saat halaman dibuka), pengetikan ditunda 200 ms; `?filter=` tak dikenal dihapus dari URL; tag pemilik tampil sebelum topics; tag yang sama dengan bahasa tidak diulang.

### 2026-10-07 · Claude Code (Opus) · CV: teks hitam, urutan baru, frasa tebal
- Permintaan pemilik: CV berwarna hitam; Pendidikan di bawah Ringkasan, lalu Keahlian; bagian penting boleh tebal. Pemilik memilih cara tanda `**…**` di konten (bisa diubah lewat Pages CMS).
- `splitStrong`/`stripStrong`/`hasStrayStrongMarker` (`src/lib/content/emphasis.ts`) + `RichText.astro`; dipakai untuk `summary` dan `highlights` di CV, Portfolio PDF, About, dan dialog Journey. Token `--print-ink: #000000`. Daftar Awards dan Certifications di CV dibiarkan polos (pemilik: jika semua tebal, tidak ada yang menonjol).
- Frasa ditandai di `profile.yaml`, `experience.yaml`, `education.yaml`, `trainings.yaml` (EN + ID, angka hasil dan prestasi; ±1–2 per poin). Tes: tanda tak berpasangan gagal di unit test; CV hitam, urutan judul, `<strong>` tanpa sisa `**` di CV dan About. CV tetap 2 halaman.
- IPK kini memakai pemisah desimal bahasa (`formatGpa`): `IPK 3,99/4,00` di CV, About, dan dialog Journey versi ID, sama dengan ringkasan.
- Dari review: tanda `**` hanya boleh di `summary` dan `highlights` (tes menolak di field lain, juga `***`); petunjuk di Pages CMS; token `--print-ink` di docs/03 + tes kontras (tema terang); tes PDF dan Journey tanpa `**`. Tebal pada "1st place" (Gemini Arena) dilepas karena itu juara universitas, bukan pribadi.

### 2026-10-07 · Claude Code (Opus) · Homelab → statistik situs + studi kasus portfolio
- Permintaan pemilik: teks footer "Built with Astro…" dan halaman Homelab tidak penting bagi pengunjung; statistik tetap ada. Statistik sengaja **tidak** dipindah ke beranda (kesan pertama, angka kecil, beranda tidak boleh bergantung pada server rumah).
- Homelab keluar dari menu; diganti **`/stats/`** (status server + statistik), ditautkan dari footer menggantikan teks "Built with…". `content/homelab.yaml`, collection, skema, query, dan blok Pages CMS-nya dihapus (isinya juga usang: masih menyebut Watchtower). `/homelab/` kini 404 (tanpa redirect, baru diindeks 1 hari). SRS FR-14 diperbarui.
- Cerita infrastruktur menjadi studi kasus **`content/projects/portfolio-site.md`** (tidak featured) dengan metrik terukur: Lighthouse ≥ 90, Observatory A+, RAM 39 MiB. Perlu ditinjau pemilik.
- Ditemukan dan diperbaiki: badge status server membuat halaman meluber 8–24 px ke samping di HP (sudah ada sejak Homelab). Tes baru: tidak ada halaman utama yang bisa digeser ke samping di lebar 360 px.

### 2026-10-07 · Claude Code (Opus) · Dokumentasi proyek
- `README.md` ditulis ulang sebagai halaman depan (fitur, alur, 3 cara mengubah isi, quick start, struktur repo terkini). Versi lama masih menulis "belum online" dan "rencana".
- **Baru: `docs/10-operations.md`** untuk pemilik: peta sistem, inventaris akun & secret (tanpa nilai), pekerjaan rutin, perawatan bulanan/kuartalan, mengatasi masalah (deploy merah, 1033, perubahan tidak muncul, CMS, draf AI, sitemap), pemulihan (rollback, restore statistik, pasang ulang server, key bocor). Langkah restore statistik diuji reviewer dengan image asli di stack terpisah; belum pernah dijalankan di server.
- `docs/02`: diagram besar memuat Pages CMS, workflow draf AI, timer dan purge Cloudflare; tabel workflow; struktur folder terkini. Koreksi kecil di docs/04 (catatan internal bukan komentar HTML), docs/07 (GHCR sudah publik), docs/08 (RAM stats terukur). Indeks `docs/README.md` dan tabel di `AGENTS.md` memuat docs/10. Semua tautan relatif dicek.
- Dari review: skrip `docker/deploy/*.sh` kini executable di git; `stats:report` tidak lagi error jika `STATS_URL=` kosong (seperti di `.env.example`); komentar `case-study-drafts.yml` disesuaikan dengan merge = tayang.

### 2026-10-07 · Claude Code (Opus) · T8.2: merge = tayang
- Pemilik merge PR #1, lalu menerbitkan `camera-genai` lewat Pages CMS (simpanan pertama dari editor browser: valid, hanya perubahan format + `draft: false`). Langkah terbit terpisah dinilai merepotkan → **draf AI kini ditulis `draft: false`; merge PR = tayang** (ADR 0013, docs/04, isi PR diperbarui). Tanda hubung tipografis lama di `camera-genai.md` dirapikan.

### 2026-10-07 · Claude Code (Opus) · T8.2 run nyata
- Pemilik memasang `GEMINI_API_KEY`, `GROQ_API_KEY` (GitHub Secrets) dan izin Actions membuat PR, lalu memberi topic `portfolio` ke `camera-genai`. Run pertama hijau tanpa PR dan tanpa penjelasan (kegagalan hanya di log yang butuh login) → kegagalan kini jadi anotasi `::warning::`. Run kedua: Gemini HTTP 503 → Groq `openai/gpt-oss-120b` → PR #1, draf sesuai README, `metrics: []`, `draft: true`.
- Perbaikan dari run itu: Gemini yang sibuk (429/5xx) dicoba sekali lagi setelah 5 detik sebelum pindah ke Groq; tanda hubung tipografis (U+2010/2011) dan spasi tak-terputus dari model dijadikan karakter biasa. 18 unit test.
- Key AI juga sempat ditaruh di `/opt/portfolio/.env` server; tidak dibutuhkan di sana (disarankan dihapus).

### 2026-10-07 · Claude Code (Opus) · T8.2 (kode)
- **Provider (keputusan pemilik):** Gemini `gemini-3.5-flash` (tier gratis), cadangan Groq `openai/gpt-oss-120b`. Dicek dari dokumentasi resmi: GitHub Models dihentikan 30 Juli 2026; `generateContent` masih didukung; Groq mendukung `json_schema` strict.
- **Dikerjakan:** `src/lib/drafts/` (kandidat, prompt, skema + sanitasi + pembuangan angka yang tidak ada di README, render Markdown lewat `projectSchema`, provider dengan fallback, `runDrafts` dengan I/O diinjeksi), `fetchReadme` di klien GitHub, `parseFrontmatter` bersama, `scripts/draft-case-studies.ts` (`bun run drafts`, `--dry-run`), workflow `case-study-drafts.yml`, ADR 0013, docs/04.
- **Review keamanan (reviewer):** tanpa blocker; 7 should-fix diperbaiki: filter tautan bisa diakali (`javascript:`, `//`, `www.`, entitas, e-mail, tautan referensi) → kini menolak semua sintaks markup/tautan kecuali tautan polos GitHub; pencocokan angka salah-positif (`1` di `v1.99`) → batas angka utuh, angka satu digit dibuang, koma ribuan/desimal; PR gagal memblokir repo → branch dihapus lagi; satu error menghentikan run → per-repo `try/catch`; komentar asal-usul akan tampil di HTML publik → dipindah ke PR; teks model bisa menambah heading → normalisasi; key diteruskan ke subproses → env minimal. Juga: action di-pin ke commit, `permissions` di level job, checkout selalu `main`, peringatan jika key belum dipasang.
- **Verifikasi:** 16 unit test (termasuk setiap cara bypass yang ditemukan reviewer, angka salah-positif, normalisasi, README gagal diambil, `fetchReadme` 404). Saat ini belum ada repo ber-topic `portfolio`, jadi run nyata menunggu pemilik memberi topic pada satu repo.

### 2026-10-07 · Claude Code (Opus) · Google Search Console + tunnel
- **Search Console:** pemilik memverifikasi properti Domain `harry.mardika.my.id` (token TXT `google-site-verification` di root `mardika.my.id` lewat Domain Connect Cloudflare; **jangan dihapus**). Sitemap `https://harry.mardika.my.id/sitemap.xml` dikirim (status awal "tidak dapat mengambil", umum untuk properti baru; sitemap terverifikasi sehat: 200, `text/xml`, XML valid, 26 URL). Uji URL langsung beranda: "URL tersedia untuk Google", pengindeksan diminta. Cek ulang status sitemap 1–2 hari kemudian.
- **Keamanan:** atas saran saya, pemilik menghapus rute tunnel untuk Cockpit, Portainer, code-server, Adminer, PostgreSQL, MongoDB, dan gunadarma-ai; ingress aktif (dibaca dari `127.0.0.1:20241/config` di server) kini hanya `harry` dan `cloud` (Nextcloud mengirim `x-robots-tag: noindex, nofollow`). Layanan admin hanya lewat Tailscale.

### 2026-10-07 · Claude Code (Opus) · Cek kesehatan server
- **Baterai** (BAT1, L14M2P22): kesehatan 83% (24,9 dari 30 Wh), 16 siklus, penuh, charger tersambung. Bukan penyebab mati mendadak 2026-10-06 kecuali charger sempat lepas; penyebab pastinya tetap tidak terlihat di log.
- **Backup statistik:** cron `30 3 * * * /opt/portfolio/backup-stats.sh` aktif; backup pertama `backups/stats-2026-10-06.sqlite` (nama memakai tanggal UTC) dibuat 03:30 WIB, `integrity_check: ok`, 47 event. Disimpan di SSD yang sama: tidak melindungi dari SSD rusak; salin berkala ke disk lain jika data statistik dianggap penting.
- Halaman review terjemahan (artifact) dihapus atas permintaan pemilik.

### 2026-10-07 · Claude Code (Opus) · Review terjemahan
- Pemilik mereview 55 kalimat lewat halaman perbandingan EN↔ID (artifact privat): 54 OK; no. 43 diganti judul resmi skripsi, "Klasifikasi Aksara Jawa Berbasis YOLO26 dengan Visualisasi dan Interpretasi Filter Konvolusi" (EN: "Javanese Script (Aksara Jawa) Classification Based on YOLO26 with Visualization and Interpretation of Convolution Filters"), juga dicantumkan di studi kasus Aksara Jawa. CV tetap 2 halaman.

### 2026-10-07 · Claude Code (Opus) · T3.3 + isian konten pemilik
- **T3.3 selesai:** run terjadwal 2026-10-06 13:19 & 22:39 UTC sukses; server memasang image 22:50 UTC; purge Cloudflare otomatis sukses (tanpa `.purge-pending`, hasil unit `success`).
- **Konten (jawaban pemilik):** Decklify "What I learned" (produk; manajemen tim, kepemimpinan, kerja sama; administrasi bisnis, perizinan, dokumen pengembangan proyek); Aksara Jawa: akurasi uji 96% dan macro F1 0,97 pada 25 citra uji + validasi puncak 99,58% (dari README repo, dikonfirmasi pemilik, ukuran set uji disebut jujur); bulan sertifikat/SMA/TBI dikonfirmasi apa adanya; **ReclaimYT tayang** (peran ML engineer, tim 4 orang, sketsa desain + foto prototipe dari pemilik); **Dompet Juara tayang** (org GitHub `dompet-juara`, screenshot dashboard dari repo `uiux`, akun demo). Gambar dikonversi ke WebP (≤ 1600 px, 40–105 KB) di `content/media/projects/`.
- **Catatan:** field `cover` di skema proyek tidak dipakai halaman mana pun; gambar dimasukkan ke isi Markdown (dioptimasi astro:assets). Tes e2e daftar proyek dan grid portfolio diperbarui (tidak ada lagi draf; aturan draf tetap diuji di unit `isPublished`).

### 2026-10-06 · Claude Code (Opus) · T7.5 (pilihan C)
- **Pemicu:** server mati ±15 menit (log berhenti mendadak 15:26:43, tanpa shutdown/suspend → daya terputus atau hang), situs ikut mati (1033): HTML `DYNAMIC`, Always Online belum punya salinan Wayback.
- **Dikerjakan:** `update.sh` mencatat image `web` sebelum/sesudah pull, `up --wait`, lalu purge cache Cloudflare untuk hostname situs (purge by hostname tersedia di paket gratis sejak 2025-04); gagal → `.purge-pending` + exit 1, dicoba lagi 10 menit kemudian; `.env` dibaca tanpa dieksekusi, token lewat stdin. Tes `tests/unit/deploy-update.test.ts` (docker/curl palsu, 5 kasus). ADR 0012, docs/07 §4 (aturan cache persis + token), `.env.example`.
- **Pemasangan (2026-10-06):** pemilik membuat Cache Rule `portfolio-html-cache` (Edge TTL 7 hari, 500–526 tidak di-cache, `/api/` dikecualikan) dan token `portfolio-cache-purge`, mengisi `.env`; saya menyalin `update.sh` lewat SSH (versi lama: `update.sh.bak-2026-10-06`).
- **Uji produksi:** run normal → tanpa purge; purge paksa → `purged …`, beranda `HIT` → `MISS` → `HIT`. **Container `web` dihentikan ±40 detik:** `/`, `/id/`, `/about/`, `/homelab/` tetap 200 dari cache (`HIT`), `/api/health` 502, badge /homelab menulis "Offline right now. You are reading a copy cached by Cloudflare."; container dinyalakan lagi, health 200. Skenario tunnel/laptop mati belum diuji langsung, tetapi halaman yang `HIT` dilayani dari edge tanpa menghubungi origin.

### 2026-10-06 · Claude Code (Opus) · Cek situs live + T7.3
- **Deploy pemilik (agent lain) sukses:** semua halaman, PDF, sitemap, robots, gambar OG, `/api/health`, API stats lewat Cloudflare → 200; 404 benar; statistik sudah merekam pengunjung. Di server (SSH): Docker 29.8.2, Compose 5.6.0, `web` dan `stats` healthy, `portfolio-update.timer` aktif.
- **Tes live** (`E2E_BASE_URL=https://harry.mardika.my.id`, deployment + seo): 13/15 lulus, termasuk **tanpa pelanggaran CSP di semua halaman dengan 3D**. Dua selisih karena Cloudflare: header `server: cloudflare` (normal) dan PDF `max-age=14400` dari *Browser Cache TTL* → tes dibuat sadar Cloudflare, saran pengaturan di docs/07 §4.
- **T7.3:** Mozilla HTTP Observatory **A+** (120, 12/12).
- **Untuk pemilik (Cloudflare):** Browser Cache TTL → "Respect Existing Headers"; aturan cache HTML + Always Online (HTML masih `DYNAMIC`).

### 2026-10-06 · Claude Code (Opus) · T8.1
- **Dikerjakan:** ADR 0011 (Pages CMS; Keystatic ditolak karena mode GitHub butuh server runtime); `.pages.yml` (12 entri: 10 file YAML + studi kasus; komponen `localized`/`localizedLong`/`slug`/`yearMonth`/`endDate` dengan pola validasi; label dan petunjuk dalam bahasa Indonesia); `pruneEmpty` di parser konten (nilai kosong dari editor = tidak diisi), juga untuk frontmatter proyek dan `github.yaml`; `awards.date` menerima tahun sebagai string; data `skills.items`, `awards.issuer`, `github.yaml include` dinormalisasi ke bentuk objek (union tidak bisa ditampilkan editor).
- **Verifikasi:** `tests/unit/cms-config.test.ts` (setiap file punya entri, setiap field cocok dengan skema Zod sampai bersarang; diuji dengan menghapus satu field → gagal); normalisasi data: 0 perbedaan HTML; simulasi simpan ala CMS (tanpa komentar, gaya blok, tanggal sebagai string): 0 perbedaan HTML; `bun run verify` lulus.
- **Langkah pemilik:** pasang GitHub App Pages CMS hanya untuk repo ini (docs/04 §1), lalu coba ubah satu kalimat dan lihat run Deploy.
- **Review (reviewer membaca kode sumber Pages CMS dan menjalankan skema konfigurasinya):** 2 blocker diperbaiki: field opsional berpola tidak bisa dikosongkan (sertifikat tanpa `expires`, milestone tanpa `ref` gagal disimpan) → komponen `optionalYearMonth`/`optionalSlug`; tahun penghargaan berupa angka di field teks → ditulis `"2025"`. Juga: `pruneEmpty` tidak lagi membuang tanggal YAML dan menganggap spasi saja kosong; dipakai juga di skrip OG/PDF dan tes integritas; media hanya jpg/jpeg/png/webp/avif dengan nama aman; body tanpa unggah gambar; template commit Conventional Commits; izin GitHub App ditulis jujur di ADR. Penjaga drift kini juga memeriksa wajib/opsional, list, angka, `select`, dan pola (diuji dengan memasukkan kembali kedua blocker → gagal).
- **Catatan:** tampilan editor belum dicoba langsung karena butuh login pemilik.

### 2026-10-06 · Claude Code (Opus) · T7.2 (lanjutan): tanpa GPU → kartu statis
- **Keputusan pemilik (pilihan 1):** perangkat yang merender WebGL di CPU (SwiftShader, llvmpipe, WARP) mendapat kartu foto statis (`off`, alasan `software-renderer`), bukan frame diam. Run CI terakhir dengan frame diam: beranda 79–83, di ujung batas. Kini lokal: semua halaman 99, TBT 0.
- **Lighthouse:** kompromi batas 80 untuk beranda dihapus; satu standar untuk semua halaman (Performance ≥ 90, lainnya ≥ 95). CI mengukur beranda seperti pengunjung tanpa GPU; dengan GPU 93–98 (lokal).
- **Tes:** `assumeGpu` (`localStorage['3d:gpu']`) untuk tes perilaku 3D, sehingga logika keputusan lain tetap diuji; tes baru: tanpa GPU kartu statis tetap dan three.js tidak diunduh.
- **Data server:** `/homelab` dan docs/01 kini Debian 13 (trixie); versi Docker dikosongkan sampai terbaca dari server setelah deploy. docs/07 sengaja belum disentuh selama agent lain melakukan deploy.

### 2026-10-06 · Claude Code (Opus) · T7.4
- **Dikerjakan:** `tests/e2e/keyboard.spec.ts` (Tab ke navigasi utama dengan cincin fokus terlihat + Enter; tombol tema dengan Space; ganti bahasa dengan Enter; cerita journey dibuka Enter, Escape mengembalikan fokus ke tombolnya; unduh CV ID dengan keyboard; menu HP: Enter membuka, Tab masuk ke tautannya, Escape menutup dan mengembalikan fokus); `i18n.spec.ts`: ganti bahasa tetap di halaman yang sama (About, studi kasus, Homelab); `journey.spec.ts`: tanpa WebGL timeline tetap tampil dan chunk 3D tidak diunduh; helper `disableWebGL` dan `force3DMode` di `tests/e2e/helpers.ts`.
- **Sudah ada sebelumnya:** skip link (layout), tombol unduh + unduhan nyata (hero), hero tanpa WebGL, tanpa JavaScript (hero, journey, menu, tema, kontak).
- **Verifikasi:** spec terkait 49 lulus (5 dilewati di profil mobile secara sengaja); `bun run verify` lulus.

### 2026-10-06 · Claude Code (Opus) · T7.2
- **Dikerjakan:** `lighthouserc.cjs` (6 halaman, median 3 run, Chromium Playwright, laporan lokal/artifact; tanpa dependency baru: `bunx @lhci/cli@0.15.1`); `scripts/serve-build.ts` (build + `/api/health` + API stats asli in-memory + Brotli, seperti Caddy); aturan kompresi dipindah ke `scripts/lib/compression.ts` (dipakai `precompress.ts` dan server preview); langkah Lighthouse + artifact di `ci.yml`.
- **Perbaikan performa yang ditemukan:** (1) scene journey (di bawah layar pertama) kini baru dibuat saat digulir mendekat; (2) shader dikompilasi lebih dulu dengan `renderer.compileAsync` sehingga frame pertama tidak memblokir; (3) `checkShaderErrors` hanya di dev. Beranda: median 84 → 97 (TBT ±600 → ±160 ms).
- **Skor (lokal, mobile):** `/` 97, `/id/` 97, `/about/` 100, `/projects/` 100, studi kasus 100, `/homelab/` 99–100; A11y/BP/SEO 100 di semua halaman.
- **Run CI pertama (2026-10-06):** semua halaman tanpa 3D 99–100, tetapi beranda 62–65 dengan TBT ±5 detik: runner tanpa GPU merender animasi 3D di CPU dan setiap frame memblokir halaman. Ini juga dialami pengunjung tanpa GPU, jadi **renderer software kini mendapat mode `still`** (satu frame, tanpa loop); tes animasi memaksa mode lewat `localStorage['3d:mode']`. Run berikutnya: beranda 80 / `/id/` 77 (TBT ±600 ms), lalu frame diam tanpa GPU dirender 1× tanpa antialiasing (lokal 95). Langkah `lighthouse:summary` menulis skor ke ringkasan job dan anotasi (log job butuh login).
- **Catatan jujur:** di CI, WebGL berjalan di CPU (SwiftShader) dan Chromium headless membaca balik tiap frame ke CPU (±130 ms, tidak terjadi di GPU sungguhan), sehingga run beranda kadang 83–88. Karena itu beranda: gagal < 80, peringatan < 90; halaman lain tetap gagal < 90. Ide lanjutan (belum dikerjakan): mode `still` untuk renderer software (llvmpipe/SwiftShader) demi pengguna tanpa GPU.

### 2026-10-06 · Claude Code (Opus) · T7.1
- **Dikerjakan:** `src/lib/seo/` murni (`og.ts`: nama gambar per halaman + pembaca meta; `sitemap.ts`: sitemap + robots; `json-ld.ts`: Person/WebSite/CreativeWork, tanpa email, `<` di-escape) + `person.ts` (khusus Astro); `BaseLayout` menulis `og:image` (+ ukuran, alt), `twitter:card=summary_large_image`, dan blok JSON-LD; `src/pages/og-template.astro` + `scripts/generate-og.ts` (Chromium, JPEG 1200×630, anggaran 150 KB; terbesar 64 KB); `scripts/generate-sitemap.ts`; `src/pages/robots.txt.ts`; server statis dipindah ke `scripts/lib/static-server.ts` (dipakai PDF & OG); Caddy: `/og/*` cache 1 hari.
- **Verifikasi:** unit 12 (`tests/unit/seo`), e2e `seo.spec.ts` 16 (robots, sitemap tanpa halaman cetak/404, gambar 1200×630 per halaman, JSON-LD); gambar EN/ID diperiksa visual (bug: judul gelap karena gaya global `h1` → diperbaiki).
- **Catatan:** pemilik tidak perlu mengisi apa pun; judul/deskripsi diambil dari konten (docs/04 §5). Setelah situs online: daftarkan `sitemap.xml` di Google Search Console.

### 2026-10-05 · Claude Code (Opus) · T6.1–T6.5, T5.2, T3.3 (Fase 6 lokal)
- **Dikerjakan:** `docker/Dockerfile` (stage `build`/`web`/`stats`), `docker/Caddyfile`, `docker/compose.yml`, `docker/deploy/` (update.sh, backup-stats.sh, systemd service + timer), `.github/workflows/ci.yml` + `deploy.yml`, ADR 0010 (timer menggantikan Watchtower yang diarsipkan), `src/lib/security/csp.ts` + `scripts/generate-csp.ts` (CSP hash, tanpa `unsafe-inline` untuk script), `scripts/precompress.ts`, `ServerStatus` di `/homelab`, `tests/e2e/deployment.spec.ts` + `bun run test:e2e:docker`, docs/07 ditulis ulang.
- **Bug yang tertangkap saat uji container:** (1) font Plus Jakarta Sans kecil di-*inline* Vite sebagai `data:` → diblokir CSP → `assetsInlineLimit` tidak meng-inline font + `generate-csp.ts` gagal jika ada `data:font`; (2) `encode zstd gzip` membuat Caddy 74 MB RAM → kompresi saat build (`precompressed br gzip`) + `GOMEMLIMIT` → 22 MB; (3) `backup-stats.sh` memakai `docker compose cp` yang tidak bisa membaca tmpfs → dialirkan lewat `exec cat` + file `.part`, dan sisa run gagal dibersihkan dulu.
- **Verifikasi:** `bun run verify` lulus; image dibangun lokal (web ±100 MB, stats ±260 MB); stack `-p portfolio-local`: 98 tes e2e lulus terhadap container (header, CSP tanpa pelanggaran di semua halaman + 3D, cache, kompresi, 404, API stats lewat Caddy, health); event nyata tercatat dan muncul di laporan privat; backup dua kali berturut-turut, `integrity_check: ok`; `actionlint` bersih.
- **Update 2026-10-06:** run Deploy pertama sukses (verify + publish web & stats); package GHCR sudah publik (pull anonim 200). T3.3 selesai setelah run terjadwal pertama.
- **Belum:** pemilik: pasang di server (docs/07 §3), arahkan Cloudflare Tunnel ke `http://localhost:8080`.
- **Catatan:** run terjadwal membuat image baru tiap 6 jam (PDF tidak byte-identik), jadi server me-restart container ±4×/hari selama beberapa detik; Cloudflare *Always Online* menutupinya.

### 2026-10-05 · Claude Code (Opus) · T5.5 (Fase 5 selesai kecuali T5.2)
- **Dikerjakan:** `refReportSchema`/`privateReportSchema` + `formatRefReport` (murni, tabel rata, terbaru dulu) di `src/lib/stats/summary.ts` (tipe juga dipakai layanan); `scripts/stats-report.ts` (`bun run stats:report`; `STATS_ADMIN_TOKEN` wajib, `STATS_URL` opsional; pesan jelas untuk token kosong/salah, server tak terjangkau, HTTP error). Panduan di `docs/08-analytics.md` §4.
- **Verifikasi:** unit 3 (tabel, kosong, cocok dengan output layanan); uji nyata terhadap layanan lokal: 2 ref tampil, unduhan CV tercatat "yes", token salah → pesan + exit 1, tanpa token → pesan + exit 1; `bun run verify` lulus.
- **Sisa Fase 5:** T5.2 (service `stats` di compose + route Caddy + batas memori + backup) dikerjakan bersama T6.1/T6.4.

### 2026-10-05 · Claude Code (Opus) · T5.4
- **Dikerjakan:** `src/lib/stats/summary.ts` (skema Zod ringkasan dipakai bersama layanan & halaman; `formatCount`, `countryName` via `Intl.DisplayNames`, `formatSince`); `SiteStats.astro` di `/homelab` (4 angka + 3 daftar teratas + "dihitung sejak"; HTML awal "—", diisi dari `/api/stats/summary`; status `aria-busy`/`role=status`; hanya ter-build bila statistik aktif).
- **Verifikasi:** unit (format EN/ID, nama negara, skema cocok dengan output layanan); e2e 5 (angka & format per bahasa, layanan 502 → pesan tidak tersedia, respons rusak/berbahaya ditolak tanpa merender HTML, daftar kosong, axe); screenshot desktop & HP gelap. Tes homelab lama diperketat (menghitung `li` hanya di bagian pipeline).

### 2026-10-05 · Claude Code (Opus) · T5.3
- **Dikerjakan:** `src/lib/stats/beacon.ts` (murni: `shouldSend` — build aktif, DNT/GPC, localhost hanya dengan flag `stats:debug`; `pageviewPayload` — path tanpa query, `ref` valid), `StatsBeacon.astro` (hanya ter-build bila `PUBLIC_STATS_ENABLED=true`; `sendBeacon` pageview + klik `data-download`/`data-outbound`), `BaseLayout` prop `track` (off untuk halaman cetak), `data-outbound` di Footer & Contact, proxy dev `/api/stats` → :8787, `src/env.d.ts`. E2E build kini `PUBLIC_STATS_ENABLED=true` (beacon tetap diam di localhost tanpa flag).
- **Temuan:** `trailingSlash: 'always'` membuat dev server Astro mengembalikan 404 untuk `/api/stats/...` sebelum proxy → dev memakai `'ignore'`, build tetap `'always'`. Uji integrasi pertama tercatat 0 event karena User-Agent `HeadlessChrome` difilter sebagai bot (perilaku yang benar).
- **Verifikasi:** unit 5 (beacon); e2e 5 (pageview + ref tanpa query, unduhan & klik LinkedIn, diam di localhost tanpa flag, menghormati GPC, halaman cetak tanpa beacon); integrasi nyata browser → proxy → layanan → SQLite: 3 pageview (ref tercatat), 1 unduhan CV, visitor hanya hash 32 karakter.

### 2026-10-05 · Claude Code (Opus) · T5.1
- **Dikerjakan:** `src/lib/stats/events.ts` (skema payload Zod bersama: pageview/download/outbound, path tanpa query, `ref` terbatas), `src/lib/stats/privacy.ts` (bot, DNT/GPC, alamat via Cloudflare, negara, host referrer, hash harian, hari UTC). `services/stats/`: `store.ts` (SQLite bawaan Bun: events + salt harian; salt lama dihapus; ringkasan semua waktu & 30 hari, top halaman/referrer/negara; laporan `?ref` per visitor-hari), `handler.ts` (Request → Response: selalu 204 untuk event, cek origin, batas body 2 KB, rate limit 60/menit/visitor, cache ringkasan 300 s, token privat dengan perbandingan waktu-konstan, 404 jika token kosong), `server.ts` (env `STATS_DB_PATH`, `STATS_PORT`, `STATS_SITE_HOST`, `STATS_ADMIN_TOKEN`). `bun run stats:dev`. `.data/` di-gitignore.
- **Verifikasi:** unit 20 tes (skema, privasi, salt, agregasi, `ref` tidak bocor ke publik, semua jalur handler); uji nyata: 1.000 event → 351 pengunjung unik, referrer jadi host, laporan `?ref` hanya dengan token (tanpa token 401).
- **Temuan & keputusan:** RAM 80–84 MB, bukan < 64 MB. Diukur per modul: runtime Bun 36 MB, import `zod` (termasuk `zod/mini`) +32 MB, layanan ±4 MB; `--smol` tidak membantu. Validator manual ditolak (duplikasi aturan). Kriteria direvisi ke ≤ 96 MB dengan batas container 128 MB (server: 1,8 GB, terpakai ±765 MB).

### 2026-10-05 · Claude Code (Opus) · T4.4 (Fase 4 selesai)
- **Dikerjakan:** tombol "Download CV" + "Portfolio PDF" (EN/ID) di hero (menggantikan CTA sementara mailto/LinkedIn) dan di halaman About; URL dari `downloadPath()`, atribut `download` dan `data-download` untuk statistik T5.3; `DownloadIcon`.
- **Verifikasi:** e2e: href per bahasa, setiap tombol di 4 halaman mengarah ke PDF yang ada (200, `application/pdf`), klik memicu unduhan bernama `Harry-Mardika-CV-EN.pdf`; screenshot desktop & HP gelap; `bun run verify` lulus.
- **Ringkasan Fase 4:** CV ATS 2 halaman + Portfolio visual 8 halaman, EN & ID, dibuat otomatis tiap build (±5 detik), ber-tag, dalam anggaran ukuran; highlight diterjemahkan (menunggu review pemilik).

### 2026-10-05 · Claude Code (Opus) · T4.3
- **Dikerjakan:** `src/lib/downloads.ts` (murni: nama file, URL, halaman sumber; dipakai skrip & tombol), `scripts/generate-pdf.ts` (`Bun.serve` port acak + Chromium; PDF ber-tag dengan outline; anggaran ukuran CV < 1 MB, Portfolio < 3 MB menggagalkan build), `bun run build` = fetch → astro → pdf. `BUILD_OUT_DIR` menggantikan flag `--outDir` (Astro & skrip PDF membaca variabel yang sama). `pdfjs-dist` (dev) untuk membaca PDF dalam tes.
- **Hasil:** build lengkap ±5 detik; CV-EN/ID 2 halaman ±195 KB; Portfolio-EN/ID 8 halaman ±440 KB; semua `Tagged: yes` dengan judul dokumen.
- **Verifikasi:** unit `downloads` 3/3; e2e PDF 4/4 (status, content-type, ukuran, jumlah halaman, judul, teks EN/ID, tanpa nomor HP); `bun run verify` lulus.
- **Catatan:** metadata author/keywords tidak diisi (keterbatasan Chromium; docs/09 diperbarui). Docker build (T6.1) wajib memasang Chromium.
- **Tes flaky ditemukan:** satu tes a11y Journey gagal karena 3D belum siap dalam 15 s saat 8 worker paralel merender WebGL di CPU (lulus 42/42 bila dijalankan sendiri). Batas waktu dijadikan konstanta `SCENE_READY_TIMEOUT` = 30 s di `tests/e2e/helpers.ts`.

### 2026-10-05 · Claude Code (Opus) · T4.2
- **Dikerjakan:** `PortfolioDocument` + `/print/portfolio/` dan `/id/print/portfolio/` (A4 landscape, 8 halaman: sampul dengan foto, profil + statistik + 5 penghargaan teratas, journey statis pengganti 3D, 3 proyek featured dengan isi case study, grid "proyek lainnya" 4×4 (case study non-featured + repo GitHub), keahlian & kontak).
- **Penyesuaian:** grid semula dibatasi 12 kartu → 2 dari 14 proyek asli terpotong diam-diam; kini 4 kolom, maks. 16, ringkasan dipotong 4 baris. Huruf halaman proyek diperbesar.
- **Verifikasi:** dengan data asli: 14/14 kartu, **0 elemen melewati tepi halaman** di 8 halaman (EN & ID), PDF uji ±400 KB; e2e halaman portfolio (8 halaman, foto, 5 milestone, noindex, tanpa nomor HP, jumlah kartu); `bun run verify` lulus.
- **Catatan proses:** di sesi ini ditemukan bahwa baris setelah heredoc `git commit -F - <<'EOF'` berada di luar rantai `&&`; tidak ada commit gagal yang masuk, tetapi kini dipakai skrip `ship` dengan `set -e` dan aturannya dicatat di `AGENTS.md`.

### 2026-10-05 · Claude Code (Opus) · Terjemahan highlight (T8.3 dimajukan untuk CV-ID)
- **Alasan:** CV-ID (T4.1) bercampur bahasa karena highlight hanya EN.
- **Dikerjakan:** 55 highlight diterjemahkan (gaya CV: kata kerja aktif, desimal koma, angka/nama teknologi tetap). Item skill kini boleh `string | LocalizedText` (grup Bahasa & Kepemimpinan diterjemahkan); penerbit penghargaan boleh `LocalizedText` (Kemdiktisaintek). Kalimat skripsi diselaraskan ke "YOLO26".
- **Verifikasi:** CV-ID semula meluber 1 baris → font CV 8,6 pt → **EN & ID tetap 2 halaman**; sisa kata Inggris di CV-ID hanya nama resmi (program/sertifikat); `bun run verify` lulus.

### 2026-10-05 · Claude Code (Opus) · T4.1
- **Dikerjakan:** `PrintLayout` (selalu terang lewat opsi baru `forceTheme` di `BaseLayout`, noindex, tanpa canonical/hreflang, `@page` A4 dengan margin 10/11 mm, tampilan "kertas" di layar), `CvDocument` + `CvEntry` (satu kolom; judul standar; satu baris kepala per entri "Peran · Organisasi … Lokasi · Tanggal"; kontak sebagai teks; tanpa foto/ikon/grafik; tanpa nomor HP), halaman `/print/cv/` dan `/id/print/cv/` (data `show_on_cv`, sertifikat aktif).
- **Penyesuaian setelah render PDF uji:** awalnya 3 halaman; CV asli pemilik 2 halaman dengan jumlah kata yang sama (1.345 vs 1.318). Dirapatkan (8,7 pt, line-height 1,25, kepala entri satu baris, margin 10/11 mm) → **2 halaman, ±150 KB** untuk EN dan ID.
- **Verifikasi:** e2e halaman cetak (judul bagian EN/ID, tanpa img/svg/canvas, noindex, tanpa canonical, tanpa nomor HP, tema terang walau OS gelap, kontak teks, sertifikat kedaluwarsa tersembunyi); `bun run verify` lulus.
- **Catatan:** CV-ID masih memakai highlight bahasa Inggris (fallback); diterjemahkan pada tugas berikutnya.

### 2026-10-05 · Claude Code (Opus) · Kurasi repo GitHub (lanjutan T3.2)
- **Diminta pemilik:** memilih repo sendiri; beberapa proyek dipecah ke banyak repo.
- **Dikerjakan:** `include` di `github.yaml` kini menerima tiga bentuk: nama repo, `{ repo, description }` (deskripsi dwibahasa), dan `{ title, repos, description }` (grup → satu kartu, tertaut ke repo pertama; bahasa terbanyak, total bintang, push terakhir). Peringatan untuk nama hilang/privat/dikecualikan/duplikat. Case study bisa diklaim lewat repo anggota grup mana pun. Kartu menampilkan "N repositories" untuk grup; label bintang cukup "★ n".
- **Kurasi (dari README tiap repo, 2026-10-05):** 16 entri dari 41 repo: 6 repo terhubung ke case study (`links.repo`), 3 grup (Chatbot RAG Gunadarma 4 repo, Netflix Prize 3 repo, Leukemia ALL 2 repo), 7 repo tunggal dengan deskripsi dwibahasa. Tidak dipilih: repo tanpa README (`convert-model-to-hailo`), template/latihan dasar, dan proyek kecil lain.
- **Case study diaktifkan:** Aksara Jawa (ditulis ulang dari README: YOLO26 nano-cls, 20 karakter, visualisasi filter; tanpa angka akurasi karena tidak ada di README), Hoax, XSS, BCA. **Koreksi kejujuran metrik:** Hoax 89,6% dan BCA RMSE 0,0052 adalah nilai data latih; labelnya kini menyebut validasi (81,2% / 0,0186) sesuai README.
- **Verifikasi:** sinkron live tanpa peringatan; unit 180; e2e 140 lulus + 2 dilewati (tes filter tag kini aktif dan lulus); screenshot daftar & case study dicek.

### 2026-10-05 · Claude Code (Opus) · T3.2
- **Dikerjakan:** collection `githubRepos` (loader membaca cache; tidak ada file → kosong); `mergeProjects`/`itemTags`/`itemYear`/`normalizeRepoUrl` murni (`src/lib/content/project-items.ts`); `getGithubRepos`/`getProjectItems`; `ProjectCard` mendukung case study dan repo GitHub (badge "GitHub ↗", bahasa · tahun · ★ bintang, tag dari bahasa + topics); halaman Projects memakai item gabungan; beranda tetap hanya case study `featured`. Topic seleksi dibuang saat sinkron.
- **Isolasi data uji (ditemukan saat mengerjakan):** mode fixture semula menimpa cache asli, sehingga (a) repo palsu bisa dipakai sebagai "cache lama" saat GitHub tidak terjangkau, (b) `bun run dev` dan `dist/` menampilkan repo palsu setelah e2e. Perbaikan: cache mencatat `source` (`api`/`fixture`) dan fixture tidak pernah dipakai sebagai cadangan; `GITHUB_CACHE` + `--outDir dist-e2e` memisahkan build e2e; `bun run dev` menyinkron GitHub dulu.
- **Verifikasi:** unit 176/176; e2e 136 lulus + 4 dilewati (kartu GitHub: tautan, meta, tag, ID; beranda tanpa repo GitHub; urutan daftar); setelah e2e, `dist/` tidak dibuat dan cache asli tetap `source: api`; screenshot dicek; `bun run verify` lulus.

### 2026-10-05 · Claude Code (Opus) · T3.1
- **Dikerjakan:** `content/github.yaml` (username, topic, `include`, `exclude` [default: `harrymardika`, `portfolio`], opsi fork/arsip) + `githubConfigSchema`; `src/lib/github/` (`schemas`, `select` murni: seleksi + `missingIncludes` + `toGithubRepo`; `client` REST dengan paginasi, retry/backoff 500 ms → 1 s, gagal cepat saat rate limit/4xx, timeout 10 s; `sync` dengan I/O diinjeksi: fixture → cache segar → API → cache lama → daftar kosong); `scripts/fetch-github.ts` (`bun run fetch:github [--force]`), dijalankan sebelum `astro build`. E2E memakai `GITHUB_FIXTURE=tests/fixtures/github.json`.
- **Keputusan:** REST, bukan GraphQL (GraphQL selalu butuh token; REST tanpa token cukup untuk 1–2 request per build). Token opsional.
- **Verifikasi:** sinkron live: 41 repo publik, 0 terpilih (belum ada `include`/topic, sesuai harapan); unit 166/166 (seleksi, client dengan fetch palsu, semua jalur fallback sync), cakupan `src/lib/github` 95–100% baris; `bun run verify` lulus.
- **Catatan:** data GitHub belum ditampilkan di situs (T3.2). Pemilik belum memilih repo; usulan dari nama repo yang cocok dengan proyek draft disampaikan di chat.

### 2026-10-05 · Claude Code (Opus) · Keputusan D1–D7 + validasi ulang
- **Keputusan diterapkan:** `LICENSE` MIT (+ catatan hak cipta `content/`), `package.json` `license`; spesifikasi server dibaca via `ssh mardika-server` (perintah baca saja) ke `content/homelab.yaml`; Umami dihapus dari stack; ADR 0009 (statistik bawaan di situs) menggantikan ADR 0004; Fase 5 ditulis ulang (service Bun + SQLite di domain yang sama, tanpa cookie/IP, `?ref=` hanya untuk pemilik); T3.1 mendukung `content/github.yaml` (`include`/`exclude`) + topic; tabel keputusan diganti "Keputusan pemilik".
- **Validasi ulang:** tes baru `tests/e2e/links.spec.ts` menelusuri semua halaman dari `/` dan `/id/` dan memeriksa setiap tautan/gambar/stylesheet internal (0 rusak); audit path di dokumentasi (74 path; regex audit pertama ternyata tidak mencocokkan apa pun dan diperbaiki); audit teks hardcode di `.astro` (0); audit secret & nomor HP di file yang di-commit (0).
- **Ketidakkonsistenan yang diperbaiki:** lokasi PDF (`dist/downloads/`, bukan `public/downloads/`), pohon folder arsitektur (`components/contact/`, `lib/stats/`), folder kosong `src/lib/analytics` → `src/lib/stats`, `.gitkeep` usang di `tests/`.
- **Catatan penting dari spesifikasi server:** RAM 1,8 GB & Celeron 2 core → jangan build di server, batasi memori container, hindari database berat (dicatat di `docs/07-deployment.md`).

### 2026-10-05 · Claude Code (Opus) · T2.7 (Fase 2 selesai)
- **Dikerjakan:** `/homelab/` dari `content/homelab.yaml` (intro, 4 langkah pipeline deploy sesuai ADR 0005/docs 07, stack; bagian spesifikasi hardware hanya tampil jika diisi pemilik, D7) + `homelabSchema`/`getHomelab()`; menu "Homelab". `src/pages/404.astro` dwibahasa (satu h1, h2 untuk bahasa kedua, tautan ke `/` dan `/id/`), tanpa canonical/hreflang (opsi baru `linkAlternates` di `BaseLayout`). Tombol solid memakai amber di mode gelap.
- **Verifikasi:** `bun run verify` lulus; e2e homelab EN/ID, 404 (status 404, kedua bahasa, tanpa hreflang), axe bersih. Screenshot dicek.
- **Catatan:** spesifikasi server **tidak dikarang**; menunggu data pemilik. Status uptime live: T6.5.
- **Ringkasan Fase 2:** 8/8 tugas; halaman: beranda (hero 3D, journey 3D, proyek pilihan, kontak), Projects + 3 case study, About, Homelab, 404, semuanya EN/ID; menu HP.

### 2026-10-05 · Claude Code (Opus) · T2.6
- **Dikerjakan:** `src/components/contact/Contact.astro` di akhir beranda: kartu per kanal dari `socials` (email pertama dan selebar dua kolom, lalu LinkedIn, Instagram, GitHub), tombol salin email (hanya dengan JS, aman jika clipboard diblokir). Copy di `profile.yaml → contact`.
- **Verifikasi:** `bun run verify` lulus; e2e: urutan & href kanal, tidak ada nomor HP, salin email ke clipboard (Chromium), teks ID, tanpa JS tombol tersembunyi; axe beranda (sudah termasuk bagian ini) bersih. Screenshot desktop/HP dicek (email terpotong → kartu email dibuat penuh).

### 2026-10-05 · Claude Code (Opus) · T2.8
- **Dikerjakan:** `MobileMenu.astro` (tombol Menu + panel Popover API berisi Beranda + `NAV_ITEMS`, `aria-current`, item aktif amber di mode gelap), dipasang di `Header` (tampil < `md`). Tes header Projects/About kini juga berjalan di HP lewat menu.
- **Masalah penting ditemukan:** server preview untuk screenshot (sejak 10:44) tidak pernah berhenti karena pola `pkill` tidak cocok dengan nama proses `node_modules/.bin/astro preview`; dengan `reuseExistingServer`, Playwright tidak membangun ulang dan menguji `dist/` hasil build manual terakhir. **Perbaikan:** `reuseExistingServer: false` (e2e selalu build + server baru); preview manual dihentikan berdasarkan port. Seluruh suite dijalankan ulang dengan build baru: 109 lulus, 3 dilewati sesuai rencana. Hasil tugas sebelumnya tetap valid.
- **Verifikasi:** `bun run verify` lulus; e2e menu: buka, navigasi, `aria-current`, Escape, teks ID, tanpa JS, tidak tampil di desktop. Screenshot terang/gelap dicek.

### 2026-10-05 · Claude Code (Opus) · T2.5
- **Dikerjakan:** `/about/` (ringkasan, Pengalaman, Kepemimpinan & mengajar, Pendidikan, Pelatihan, Penghargaan, Sertifikasi aktif, Keahlian), komponen `TimelineItem` (highlight yang belum diterjemahkan diberi `lang="en"` di halaman ID) dan `AboutSection`; helper murni `splitExperience` (kategori seperti CV); menu "About". Kunci UI `journey.gpa` → `common.gpa`.
- **Verifikasi:** `bun run verify` lulus (unit 140, e2e termasuk urutan bagian, Present/Sekarang, sertifikat kedaluwarsa tersembunyi, `lang="en"`, axe EN/ID × terang/gelap). Screenshot desktop ID dan HP gelap dicek; tumpukan teks yang terlihat di satu screenshot terbukti artefak capture (0 overlap terukur).
- **Catatan:** "Microsoft Azure" tetap tampil sebagai *skill*; yang disembunyikan hanya *sertifikat* Azure yang kedaluwarsa.

### 2026-10-05 · Claude Code (Opus) · Perbaikan T2.4
- **Masalah:** commit T2.4 (`5752f03`) masuk ke `main` walau `bun run check` gagal (error TS `exactOptionalPropertyTypes` di `ProjectGrid.astro`), karena perintah dirangkai dengan `;` sehingga commit tetap jalan. Build dan semua tes tetap lulus; hanya typecheck yang gagal.
- **Perbaikan:** default `headingLevel = 3` di `ProjectGrid`. Script baru `bun run verify` (check → unit → e2e, berhenti saat gagal); `AGENTS.md` mewajibkan `bun run verify && git commit`.

### 2026-10-05 · Claude Code (Opus) · T2.4
- **Dikerjakan:** `/projects/` (grid + filter tag), `/projects/<slug>/` (case study Markdown via `render()`, metrik, tautan, kembali ke daftar; di `/id/` ada catatan bahasa dan `lang="en"` pada body), bagian "Proyek pilihan" di beranda (maks. 3 `featured`). Komponen `ProjectCard` (seluruh kartu dapat diklik lewat tautan judul), `ProjectGrid`, `TagFilter` (hanya untuk pengguna JS), `SelectedProjects`. Helper murni `collectTags(minCount)`, `filterByTag`, `tagKey`. `NAV_ITEMS` berisi Projects. Gaya `.prose` di `global.css`. Copy halaman di `profile.yaml → projects.intro`.
- **Keputusan:** filter hanya menampilkan tag yang dipakai ≥ 2 proyek dan disembunyikan jika < 2 tag seperti itu (saat ini tersembunyi: 3 proyek tanpa tag bersama). Judul kosong "What I learned" di `decklify.md` dipindah ke komentar TODO.
- **Verifikasi:** unit 139/139; e2e 80 lulus, 4 dilewati dengan alasan (filter belum punya data, menu HP = T2.8, keyboard di HP); axe bersih untuk daftar & detail (terang/gelap); `bun run check` lulus. Screenshot daftar/filter/detail ID/HP gelap/beranda dicek visual.
- **Catatan:** 6 proyek masih `draft: true` (menunggu data pemilik). Menu "Projects" belum terlihat di HP sampai T2.8.

### 2026-10-05 · Claude Code (Opus) · T2.3
- **Dikerjakan:** `Journey.astro` (satu `<ol>` = timeline fallback sekaligus label 3D), `MilestoneDetail.astro` (Popover API, tanpa JS), `src/scenes/journey-path/` (`layout.ts` murni: `pathPoints`, `sectionProgress`, `isReached`, `pathPlacement`; `index.ts` scene yang melaporkan posisi layar tiap titik). `resolveMilestoneSource`/`journeySpan` (murni) + `getJourney()`. Copy bagian di `profile.yaml → journey`.
- **Bug ditemukan & diperbaiki:** (1) `getCollection` mengurutkan berdasarkan id, sehingga urutan journey/skills teracak → parser menambah `position`; (2) progres scroll langsung penuh → rumus diperlambat (±0,66 saat bagian di tengah layar); (3) di HP titik terakhir tidak pernah tercapai karena halaman terlalu pendek → progres penuh di dasar halaman; (4) status "tercapai" kini mengikuti posisi scroll, bukan bola yang di-*damp*; (5) label belum tercapai memakai opacity (kontras gagal) → gaya putus-putus.
- **Verifikasi:** unit 135/135; e2e 63 lulus (+1 skip): timeline tanpa JS urut, popover buka/tutup tanpa JS, label diposisikan & tercapai bertahap saat scroll, label tidak keluar panggung/tidak menutupi teks (desktop & HP), reduced-motion = semua tercapai, axe bersih di bagian Journey (terang & gelap); `bun run check` lulus. Screenshot desktop/HP/tanpa JS/popover dicek visual.

### 2026-10-05 · Claude Code (Opus) · T2.2
- **Dikerjakan:** `Hero.astro` (badge peran, h1 headline + nama sr-only, tagline, CTA, statistik), `PhotoCard.astro` (kartu statis + panggung 3D, gambar `astro:assets` responsif `eager`/`fetchpriority=high`, kotak deteksi CSS), `src/scenes/photo-card/` (`config.ts`, `layout.ts` murni: `lockAmount`, `fitScale`, `visibleHeight`; `index.ts` scene). `src/lib/content/media.ts` (`contentImage`, path relatif `content/`). Kontrak inti ditambah `ready()` (`data-scene-ready`). Token dekoratif `--mint`. Three.js dimuat dinamis setelah `load` dan hanya jika `decide3D` mengizinkan.
- **Verifikasi:** e2e 49 lulus (+1 skip): isi hero EN/ID, 3D siap tanpa error console, reduced-motion → `still`, tanpa WebGL → `off` dan file three.js tidak diunduh, tanpa JS kartu statis tampil, LCP < 2,5 s; unit 119 lulus; `bun run check` lulus. JS 3D ≈ 136 KB gzip (anggaran 180 KB), skrip awal 1,5 KB. Screenshot desktop/HP/gelap/tanpa JS dicek visual.
- **Penyesuaian visual setelah screenshot:** jarak kamera 12 → 7,5 agar kartu 3D sama besar dengan kartu statis; intensitas lampu dinaikkan (satuan fisik three r155+); cincin −1,35 rad agar tidak menutupi wajah/teks; label deteksi dipendekkan; label kartu statis tidak lagi terpotong.
- **Catatan:** CTA sementara (mailto + LinkedIn) karena PDF baru ada di Fase 4 (dicatat di T4.4). Halaman beranda tidak lagi `noindex`.

### 2026-10-05 · Claude Code (Opus) · T2.1
- **Dikerjakan:** `three` 0.186.1 + `@types/three`. `src/scenes/core/`: `math.ts` (`frameDelta` dijepit, `damp`, `smoothstep`, `cappedPixelRatio`), `capabilities.ts` (`decide3D` murni + deteksi browser), `palette.ts` (warna dari token CSS), `pointer.ts`, `loop.ts` (rAF dapat diinjeksi, idempoten, error per frame tidak mematikan loop), `dispose.ts`, `mount.ts` (`mountScene` → `SceneHandle | null`), `types.ts` (`SceneModule`, `FrameContext`, `SceneSetup`).
- **Verifikasi:** `bun test` 114/114 (math, decide3D, parseCssColor, pointer, loop dengan rAF palsu, dispose dengan objek Three asli); `bun run check` lulus.
- **Catatan:** bagian yang butuh DOM/WebGL (`mountScene`, `hasWebGL`, `readPalette`) baru dites e2e di browser pada T2.2. Arsitektur §6 diperbarui sesuai implementasi.

### 2026-10-05 · Claude Code (Opus) · T1.8 (Fase 1 selesai)
- **Dikerjakan:** `docker/Dockerfile.dev` (`node:22-bookworm-slim` + Bun 1.3.9 disalin dari `oven/bun`), `docker/compose.dev.yml` (bind mount, volume `node_modules`, `DEV_PORT`), `.dockerignore`.
- **Verifikasi:** `compose config` valid; container start → `/` dan `/id/` 200; Astro berjalan di foreground di dalam container; edit `content/profile.yaml` dari host terlihat di container dalam ±2 s (data dikembalikan); file yang dibuat container dimiliki user host (Docker rootless); container dihentikan.
- **Catatan:** Port 4321 di host sedang dipakai dev server lokal yang tidak dijalankan oleh agent (kemungkinan dibuka pemilik), jadi pengujian memakai `DEV_PORT=4331` dan proses tersebut tidak dihentikan.
- **Ringkasan Fase 1:** 8/8 tugas; 98 unit test (cakupan `src/lib` 100%), 35 e2e (+1 skip HP), `bun run check` bersih.
- **Langkah berikutnya:** Fase 2, mulai `T2.1` (modul inti 3D).

### 2026-10-05 · Claude Code (Opus) · T1.7
- **Dikerjakan:** `PageLayout` (SkipLink → Header → `main#main` → Footer); `Header` (nama → beranda, menu dari `NAV_ITEMS`, LangSwitch, ThemeToggle); `Footer` (tahun, kalimat "self-hosted", ikon sosial dari `profile.yaml` dengan `rel="me"`); `SkipLink`; `Icon.astro` (ikon garis LinkedIn/Instagram/GitHub/Email, digambar sendiri karena LinkedIn sudah dihapus dari simple-icons); `BaseLayout` + meta Open Graph/Twitter. `src/lib/navigation.ts` (`NAV_ITEMS` sengaja kosong sampai halamannya ada). Varian `dark:` kini juga berlaku untuk mode gelap OS tanpa JS.
- **Verifikasi:** e2e 35 lulus + 1 dilewati (tes keyboard di HP): axe tanpa pelanggaran serious/critical di `/` & `/id/` × terang/gelap; Tab pertama fokus ke skip link, Enter memindahkan fokus ke `main`; landmark tunggal; tautan sosial sesuai; teks ID; tidak ada nomor HP. Screenshot desktop/HP/gelap/skip link dicek visual (dua perbaikan: padding skip link, pil bahasa aktif di mode gelap).
- **Catatan:** `theme-color` meta belum ada (butuh nilai warna; tambahkan di T7.1 lewat token). OG image, sitemap, JSON-LD: T7.1. Menu HP ditambahkan sebagai T2.8.

### 2026-10-05 · Claude Code (Opus) · T1.6
- **Dikerjakan:** Tailwind 4.3 via `@tailwindcss/vite`; `src/styles/tokens.css` (satu-satunya tempat hex; terang, gelap via OS, gelap/terang eksplisit via `data-theme`); `src/styles/global.css` (`@theme inline` memetakan token ke utilitas, skala tipe `text-hero/h2/h3/eyebrow`, varian `dark:` mengikuti `data-theme`, base style, fokus terlihat, reduced-motion). Font self-host Fontsource (subset Latin). `src/lib/theme.ts` (murni) + `ThemeToggle.astro` (tersembunyi tanpa JS, `aria-pressed`, label EN/ID) + skrip pre-paint di `BaseLayout` (kelas `js`, tema tersimpan). `scripts/check-tokens.ts` (`bun run lint:tokens`, termasuk dalam `check`).
- **Verifikasi:** `bun test` 98/98 (termasuk tes kontras WCAG untuk 11 pasangan token × 2 tema); e2e 18/18 (tema OS gelap, toggle + reload, label ID, tanpa JS); screenshot terang/gelap/HP dicek visual; `bun run check` lulus; probe hex di `src/lib` ditolak.
- **Perubahan desain:** token `text`/`text-muted` diganti nama menjadi `ink`/`ink-muted` (kelas Tailwind lebih jelas). `amber-deep` terang diganti `#d48a00` → `#8a5a00` karena kontras 2,5:1 tidak lolos AA. `docs/03-design-system.md` diperbarui.
- **Catatan untuk T7.3 (CSP):** skrip pre-paint adalah inline script; CSP harus memakai hash-nya.

### 2026-10-05 · Claude Code (Opus) · T1.5
- **Dikerjakan:** konfigurasi `i18n` Astro (en default tanpa prefix, id di `/id/`); helper murni `splitLocale`, `localizePath`, `alternates`, `localeStaticPaths` (`src/lib/i18n/routing.ts`); kamus UI bertipe `src/lib/i18n/ui.ts` (kunci `id` yang hilang = error TS) + `useTranslations`; `src/layouts/BaseLayout.astro` (lang, canonical, hreflang en/id/x-default); `LangSwitch.astro` (tautan biasa tanpa JS, `aria-current`); halaman `src/pages/[...locale]/index.astro` menggantikan placeholder dan kini membaca `profile.yaml` (tidak ada teks hardcode).
- **Verifikasi:** build menghasilkan `/index.html` dan `/id/index.html` dengan lang/canonical/hreflang yang benar; probe menghapus satu kunci `id` → error TS; `bun test` 71/71 (cakupan `src/lib` 100%); e2e 10/10 (lang, hreflang, perpindahan bahasa); `bun run check` lulus.
- **Catatan:** pola `[...locale]` dipilih agar setiap halaman cukup satu file (dokumentasi arsitektur §4 dan §7 serta ADR 0008 diperbarui). Kelas `sr-only` di LangSwitch baru berfungsi setelah Tailwind (T1.6). Halaman masih `noindex` sampai hero asli (T2.2).

### 2026-10-05 · Claude Code (Opus) · T1.4
- **Dikerjakan:** helper murni di `src/lib/content/`: `localize`/`isFallback`, `toYearMonth`/`formatYearMonth`/`formatDateRange` (Intl, UTC; label "Present" dari luar), `isActiveCertification` (berlaku sampai akhir bulan `expires`), `compareRangesDesc`/`compareDatesDesc`/`sortedBy`, `visibleOn` (web/cv), `splitEmphasis`/`stripEmphasis` (untuk `*kata*` di headline), `isPublished`/`compareProjects`. Barrel `@/lib/content` hanya berisi modul murni. `queries.ts` (getProfile, getExperience, getCertifications(now), getProjects, dll.) adalah satu-satunya yang memakai `astro:content`. `src/lib/i18n/locales.ts` (`LOCALES`, `Locale`, `isLocale`) dibuat lebih awal untuk dipakai T1.5.
- **Verifikasi:** `bun test` 62/62, cakupan `src/lib` 100% baris & fungsi; `bun run check` lulus (queries.ts lolos typecheck terhadap collection asli).
- **Catatan:** `queries.ts` belum dipanggil di runtime; pemakaian pertama di T1.7 (Footer).

### 2026-10-05 · Claude Code (Opus) · T1.3
- **Dikerjakan:** skema Zod 4 (`astro/zod`) di `src/lib/content/schemas/` (`primitives.ts`: `localizedText`, `yearMonth`, `endDate`, `slug`, dll.; `entities.ts`: semua entitas + tipe hasil `z.infer`). Semua objek `strictObject` agar salah ketik field ketahuan. Parser YAML murni `src/lib/content/yaml.ts` (`items:`/`groups:`/`milestones:`; singleton untuk `profile`). `src/content.config.ts` mendaftarkan 9 collection (`file()` + `glob()`). `js-yaml` 4.3.2 ditambahkan sebagai dependency langsung (versi sama dengan Astro).
- **Verifikasi:** build sukses; probe data salah menghasilkan pesan jelas (`experience → decklify … start: Use the YYYY-MM format`); `bun test` 36/36, termasuk tes integritas yang memvalidasi file `content/` asli (skema, id unik, `ref` Journey, tanpa nomor HP); `bun run check` lulus.
- **Perbaikan data:** label metrik di `projects/multimodal-crisis-detection.md` diberi tanda kutip (koma di `0,96` memecah objek YAML).
- **Catatan:** file terjemahan proyek `*.id.md` belum didaftarkan (T2.4). `photo`/`cover` masih string path; konversi ke `astro:assets` di T2.2.

### 2026-10-05 · Claude Code (Opus) · T1.2
- **Dikerjakan:** ESLint 10 flat config (`@eslint/js`, `typescript-eslint` strict, `eslint-plugin-astro` + a11y via `eslint-plugin-jsx-a11y-x`, `eslint-config-prettier`), aturan: tanpa `any`, tanpa `console.log`, `consistent-type-imports`, `eqeqeq`. Prettier + plugin Astro. Script `check`, `lint`, `format`, `test:coverage`, `test:e2e`. `bunfig.toml` membatasi `bun test` ke `tests/unit`. Playwright (desktop + Pixel 7) dengan smoke test 200/404. `src/lib/site.ts` dibuat murni (`resolveSiteUrl`) dan dipakai `astro.config.ts`.
- **Verifikasi:** `bun run check` lulus; probe membuktikan lint menolak `any` dan `console.log`; `bun test` 3/3; `bun run test:e2e` 4/4.
- **Catatan:** `eslint-plugin-jsx-a11y` asli belum mendukung ESLint 10, sehingga dipakai fork `-x`. TS 6 tidak memuat `@types/*` otomatis, jadi `types: ["node","bun"]` ditulis eksplisit di `tsconfig.json`. Auto-background Astro dipicu oleh deteksi AI agent (bukan TTY); `--ignore-lock` memaksa foreground.

### 2026-10-05 · Claude Code (Opus) · T1.1
- **Dikerjakan:** Astro 7.3.5 (static, `trailingSlash: 'always'`), TypeScript 6.0.3 dengan preset `astro/tsconfigs/strictest` (sudah termasuk `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), alias `@/` → `src/`, `@types/node` 22, struktur folder sesuai arsitektur §4 (`.gitkeep` di folder kosong), placeholder `src/pages/index.astro`, favicon.
- **Verifikasi:** `bun run typecheck` 0 error; probe sementara membuktikan `noUncheckedIndexedAccess` aktif dan alias `@/` ter-resolve; `bun run build` sukses; dev server menyajikan `/` dan `/favicon.svg` (200).
- **Catatan:** TypeScript 7 belum didukung `@astrojs/check` (peer `^5 || ^6`), jadi dikunci ke 6.0.3. `baseUrl` tidak dipakai karena deprecated di TS 6. Tanpa TTY, `astro dev` berjalan di background; hentikan dengan `bunx astro dev stop`.
- **Langkah berikutnya:** `T1.2` tooling (ESLint, Prettier, `bun run check`, `bun test`, Playwright). Larangan `any` baru ditegakkan di T1.2 lewat ESLint.

### 2026-10-05 · Claude Code (Opus) · Fase 0
- **Dikerjakan:** analisis SRS + CV + LinkedIn + portfolio lama; 8 prototipe tema → dipilih F + E Hijau; seluruh dokumentasi dan ADR; ekstraksi data ke `content/`; foto profil dioptimasi ke `content/media/profile.jpg`.
- **Koreksi data yang disetujui pemilik:** Research Assistant = Sep–Okt 2024; kelulusan fasilitator DBS = 65%; Decklify = masih berjalan (Present); pendidikan selesai Agu 2026; sertifikat Azure tidak ditampilkan; nomor HP tidak ditampilkan di mana pun.
- **Belum:** belum ada kode aplikasi.
- **Langkah berikutnya:** `T1.1` scaffold Astro.
- **Catatan:** kode proyek lama ("Temporal Portal", React/Vite) sengaja dihapus oleh pemilik; mulai dari nol.

## Daftar tugas Fase 0–16

Dipindah dari `PROGRESS.md` pada 2026-11-10. Semua `[x]`, kecuali Fase 15 yang dibatalkan (D23).

### Fase 0: Fondasi ✅

- [x] **T0.1** Analisis SRS (PDF) dan bahan CV
- [x] **T0.2** Pilih tema: **F + E, palet Hijau** → `docs/adr/0006-visual-theme.md`, prototipe di `docs/design/theme-prototypes.html`
- [x] **T0.3** Dokumentasi: README, AGENTS.md, CLAUDE.md, `docs/01`–`09`, ADR 0001–0008
- [x] **T0.4** Ekstrak data CV ke `content/` (EN lengkap, ID sebagian), dengan koreksi data yang disetujui pemilik
- [x] **T0.5** Subagent reviewer (`.claude/agents/reviewer.md`), `.gitignore`, `.editorconfig`, `.env.example`

### Fase 1: Scaffold & fondasi kode ✅

- [x] **T1.1** Scaffold Astro + Bun + TypeScript strict
  - Kriteria: `bun run dev` jalan; `tsconfig` strict (`strict`, `noUncheckedIndexedAccess`); struktur folder sesuai `docs/02-architecture.md` §4; path alias `@/` → `src/`.
- [x] **T1.2** Tooling kualitas
  - Kriteria: ESLint (+ plugin astro), Prettier (+ plugin astro), script `bun run check` = typecheck + lint + format:check; `bun test` jalan dengan 1 contoh tes; Playwright terpasang dengan 1 smoke test.
- [x] **T1.3** Skema konten (Zod) untuk semua file di `content/` + loader Astro Content Layer
  - Kriteria: build gagal dengan pesan jelas jika data salah; tipe TS diekspor; tes unit untuk validasi `LocalizedText`, tanggal `YYYY-MM`, dan sertifikat kedaluwarsa.
- [x] **T1.4** Helper konten murni di `src/lib/content/` (`localize`, `formatDateRange`, `isActiveCertification`, `sortByDateDesc`, dll.)
  - Kriteria: fungsi murni tanpa I/O, cakupan tes ≥ 90%.
- [x] **T1.5** i18n: routing `en` (default `/`) + `id` (`/id/`), kamus UI di `src/lib/i18n/`, tombol ganti bahasa
  - Kriteria: setiap halaman punya `hreflang` alternatif; teks UI tidak ada yang hardcode.
- [x] **T1.6** Design tokens & Tailwind: tokens dari `docs/03-design-system.md` di `src/styles/tokens.css`, font dimuat (self-host via Fontsource)
  - Kriteria: tidak ada hex mentah di komponen; mode gelap/terang berfungsi.
- [x] **T1.7** Layout dasar: `BaseLayout`, `Header`, `Footer` (ikon sosial: LinkedIn, Instagram @harry.mrdk, GitHub, email), skip-link, meta SEO dasar
  - Kriteria: lolos axe tanpa pelanggaran serius; navigasi keyboard berfungsi.
- [x] **T1.8** Docker dev: `docker/compose.dev.yml` dengan hot reload *(independen, boleh dikerjakan paralel)*
  - Kriteria: `docker compose -f docker/compose.dev.yml up` menjalankan dev server di port 4321.

### Fase 2: Halaman & UI ✅

- [x] **T2.1** Modul inti 3D `src/scenes/core/` (renderer, loop, pause saat offscreen, reduced-motion, deteksi WebGL, dispose)
  - Kriteria: kontrak `SceneHandle` sesuai `docs/02-architecture.md` §6; tes unit untuk util non-WebGL.
- [x] **T2.2** Hero: kartu foto 3D + kotak deteksi wajah + statistik
  - Kriteria: sesuai prototipe (F + E, Hijau); tanpa JS/WebGL tampil versi statis yang setara; LCP < 2.5 s di mobile.
- [x] **T2.3** Bagian Journey: jalur 3D dari `content/journey.yaml`, bola bergerak mengikuti scroll, titik bisa diklik (dialog detail)
  - Kriteria: versi tanpa 3D berupa timeline HTML yang dapat diakses; label tidak menutupi teks di mobile.
- [x] **T2.4** Halaman Projects (daftar + filter tag) dan detail proyek (case study dari `content/projects/*.md`); tambahkan ke `NAV_ITEMS`
- [x] **T2.5** Halaman About: ringkasan, pengalaman, pendidikan, penghargaan, sertifikat aktif, skills; tambahkan ke `NAV_ITEMS`
- [x] **T2.8** Menu navigasi di HP (saat `NAV_ITEMS` > 0, menu disembunyikan di bawah `md`)
- [x] **T2.6** Bagian Contact (email, LinkedIn, Instagram, GitHub) tanpa nomor HP
- [x] **T2.7** Halaman 404 dan halaman `/homelab` (spesifikasi server; status live menyusul di Fase 6)

### Fase 3: Sinkronisasi GitHub

- [x] **T3.1** `scripts/fetch-github.ts`: ambil repo publik `harrymardika` (REST, token opsional), pilih yang ada di `content/github.yaml → include` atau bertopic `portfolio`, kurangi `exclude` (keputusan D5); simpan ke `src/data/generated/github.json`
  - Kriteria: skema Zod untuk `content/github.yaml`; fungsi seleksi murni + tes; retry + backoff; tetap build jika API gagal (pakai cache terakhir); tes untuk fungsi mapping.
- [x] **T3.2** Gabungkan data GitHub dengan `content/projects/*.md` (Markdown lokal menimpa data GitHub jika `repo` sama)
- [x] **T3.3** Jalankan sinkronisasi terjadwal (cron di GitHub Actions, tiap 6 jam): jadwal `17 */6 * * *` di `deploy.yml`. Run terjadwal pertama 2026-10-06 13:19 dan 22:39 UTC sukses (GitHub menjalankannya terlambat ±1–20 menit, normal); server memasang image 22:50 UTC dan cache Cloudflare terhapus otomatis

### Fase 4: PDF CV & Portfolio ✅

- [x] **T4.1** Halaman cetak `/print/cv` dan `/id/print/cv` (ATS: 1 kolom, teks asli, tanpa grafik, tanpa nomor HP)
- [x] **T4.2** Halaman cetak `/print/portfolio` (visual, case study unggulan)
- [x] **T4.3** `scripts/generate-pdf.ts` (Playwright) → `dist/downloads/` (setelah `astro build`) dengan nama `Harry-Mardika-CV-EN.pdf`, dst.
  - Kriteria: berjalan di build Docker; teks PDF bisa dipilih/disalin; ukuran < 1 MB.
- [x] **T4.4** Tombol download di UI (EN/ID) dan event statistik (T5.3); ganti CTA sementara di hero ("Get in touch"/"LinkedIn profile") menjadi "Download CV"/"Portfolio PDF"

### Fase 5: Statistik bawaan (ADR 0009, `docs/08-analytics.md`)

- [x] **T5.1** Service `services/stats/` (Bun + SQLite): `POST /api/stats/event`, `GET /api/stats/summary`, `GET /api/stats/private` (token)
  - Kriteria: hash pengunjung harian dengan salt yang berganti & dibuang, tanpa IP tersimpan; filter bot; rate limit; validasi input (Zod); unit test untuk agregasi & privasi; RAM ≤ 96 MB *(direvisi dari 64 MB setelah diukur: runtime Bun 36 MB + Zod 32 MB + layanan ±4 MB)*.
- [x] **T5.2** `docker/compose.yml` + `Caddyfile`: service `stats` (bundel `server.js`), volume `stats-data` (`STATS_DB_PATH`), route `/api/stats/*`, batas memori 128 MB (terukur 17 MiB), backup SQLite `docker/deploy/backup-stats.sh` (diuji)
- [x] **T5.3** Skrip beacon di situs: `pageview`, `download-cv`, `download-portfolio`, `outbound` (konstanta di `src/lib/stats/events.ts`); hormati DNT/GPC; tidak aktif di dev dan `/print/*`
- [x] **T5.4** Tampilan statistik publik di situs (EN/ID): pengunjung, tampilan halaman, unduhan, halaman & sumber teratas, negara; fallback "—" jika API tidak tersedia
- [x] **T5.5** Laporan privat tautan `?ref=` untuk pemilik (`scripts/stats-report.ts` / endpoint bertoken) + panduan

### Fase 6: Docker, CI/CD, deploy

- [x] **T6.1** `docker/Dockerfile` multi-stage (build: Node + Bun + Chromium → GitHub, Astro, PDF, CSP, kompresi → `web` Caddy / `stats` Bun) + `Caddyfile` dengan header keamanan dan CSP berbasis hash
- [x] **T6.2** GitHub Actions `ci.yml`: `bun run verify` pada setiap PR (dipanggil juga oleh `deploy.yml`; lulus di GitHub 2026-10-06)
- [x] **T6.3** GitHub Actions `deploy.yml`: verify → build & push `portfolio-web`/`portfolio-stats` ke GHCR (`latest` + `sha-…`) saat push ke `main`, tiap 6 jam, dan manual (run pertama sukses 2026-10-06; image bisa ditarik tanpa login)
- [x] **T6.4** `docker/compose.yml` produksi: `web` (96 MB) + `stats` (128 MB), read-only, tanpa capability; update lewat systemd timer, **bukan Watchtower** (diarsipkan; ADR 0010). Cloudflare Tunnel diurus pemilik
- [x] **T6.5** Halaman `/homelab`: status server live dari `/api/health` (tanpa Uptime Kuma: tidak perlu container tambahan; saat server mati, Cloudflare menyajikan salinan dan badge menulis offline)

### Fase 7: Kualitas

- [x] **T7.1** SEO: sitemap (dari HTML build, dengan hreflang), robots.txt, gambar OG 1200×630 per halaman (22, EN+ID), JSON-LD `Person`/`WebSite`/`CreativeWork`, canonical + hreflang
- [x] **T7.2** Lighthouse CI di GitHub Actions (target: Perf ≥ 90 mobile, A11y/BP/SEO ≥ 95): `lighthouserc.cjs`, langkah di `ci.yml` (menahan deploy). Beranda (3D) gagal di < 80 dan memberi peringatan di < 90; lihat `docs/progress-archive.md` (log 2026-10-06)
- [x] **T7.3** Header keamanan (CSP, HSTS, dll.): situs live mendapat **A+ (120, 12/12)** di Mozilla HTTP Observatory (2026-10-06); securityheaders.com menolak akses otomatis, cek manual oleh pemilik bila perlu
- [x] **T7.5** Ketersediaan saat server mati: HTML di-cache Cloudflare 7 hari + purge otomatis saat deploy (ADR 0012). Aktif dan diuji di produksi 2026-10-06
- [x] **T7.4** Uji e2e utama: ganti bahasa (tetap di halaman yang sama), download CV, navigasi keyboard (`keyboard.spec.ts`), fallback tanpa WebGL (hero + journey)

### Fase 8: Otomasi lanjutan

- [x] **T8.1** CMS berbasis Git untuk mengedit `content/` dari browser: **Pages CMS** (ADR 0011), `.pages.yml`, penjaga drift `tests/unit/cms-config.test.ts`. *Pemilik: pasang GitHub App sekali (docs/04 §1).*
- [x] **T8.2** Workflow AI: repo baru bertopic `portfolio` → draf case study + terjemahan ID sebagai Pull Request (tidak auto-merge): Gemini, cadangan Groq (ADR 0013). Run nyata pertama 2026-10-07: Gemini 503 → Groq → [PR #1](https://github.com/harrymardika/portfolio/pull/1) untuk `camera-genai`
- [x] **T8.3** Terjemahkan semua `highlights` di `content/` ke Bahasa Indonesia: draf AI 2026-10-05, **direview pemilik 2026-10-07** (54 OK, 1 diperbaiki: judul resmi skripsi)

### Fase 9: Personal branding & konten (`docs/11-roadmap.md` §A, C, D, F) ✅

- [x] **T9.1** Positioning dan baris peran (D8, D9) · disetujui pemilik 2026-10-07. *Sisa untuk pemilik: samakan headline LinkedIn menjadi "AI Product Manager".*
  - Kriteria: `profile.role` = "AI Product Manager" (EN + ID); tagline, ringkasan, dan tiga angka di hero ditulis ulang dengan suara produk (masalah pengguna, peluncuran, metrik) dengan AI engineering sebagai pembeda, ditinjau pemilik; tampil konsisten di hero, About, CV umum, sampul Portfolio, JSON-LD; tes e2e/PDF tidak bergantung pada teks lama. Pemilik menyamakan headline LinkedIn.
- [x] **T9.2** Skill lebih lengkap (D11)
  - Kriteria: `content/skills.yaml` disusun ulang ke grup baru (AI & ML, LLM & Generative AI, Data, Cloud & MLOps, Web & produk, Produk & manajemen, Kepemimpinan, Bahasa); hanya skill yang dicentang pemilik; EN + ID; CV umum tetap ≤ 2 halaman; kategori filter Projects disesuaikan jika ada tag baru.
- [x] **T9.3** Studi kasus bahasa Indonesia (D12) · terjemahan disetujui pemilik 2026-10-08
  - Keputusan: semua 11 diterjemahkan; istilah teknis/asing tetap bahasa Inggris.
  - Kriteria: body `content/projects/id/<slug>.md` untuk semua studi kasus, fallback ke Inggris (+ catatan) bila belum ada; menu CMS; Portfolio PDF ID memakai terjemahan; tes kesamaan struktur EN/ID (judul bagian, gambar); terjemahan ditinjau pemilik; draf AI baru (T8.2) ikut menulis versi ID.
- [x] **T9.4** Tampilan kesan & pesan (dulu "testimoni"; D15; formulirnya T12.1)
  - Kriteria: `content/messages.yaml` (nama, peran opsional, hubungan, pesan EN/ID, tautan opsional, bulan izin) + skema + CMS; tampil di beranda ("Kind words" / "Kesan & pesan"); tidak tampil jika kosong; hanya dengan izin penulisnya. Portfolio PDF: belum (opsional, setelah ada isinya).

- [x] **T9.5** Format angka konsisten di semua bahasa (D16)
  - Aturan: **ikuti aturan baku tiap bahasa**. EN: titik desimal, koma ribuan (`92.5%`, `12,000`). ID (PUEBI): koma desimal, titik ribuan (`92,5%`, `12.000`). Berlaku di web, CV, Portfolio PDF, statistik, studi kasus terjemahan (T9.3), draf AI.
  - Kriteria: nilai yang ditulis sekali untuk dua bahasa (angka hero, angka utama proyek, IPK) ditulis gaya Inggris dan diubah otomatis di halaman/PDF ID (`localizeNumber`); tes unit menolak desimal yang tertukar di `content/` dan kamus UI; aturan ditulis di docs/04 §6 dan prompt draf AI.
- [x] **T9.6** Penutupan Fase 9: rapikan dan dokumentasikan (AGENTS.md §2a)
  - Kriteria: kode/dependency/branch yang tidak terpakai dihapus; README, docs/02, docs/04 (dan docs/07/10, ADR bila perlu) sesuai kode; fase ✅ dan ringkasan fase di PROGRESS; entri CHANGELOG fase dipindah ke rilis bertanggal; `bun run verify` lulus dan situs live dicek; laporan ke pemilik.

### Fase 10: CV per posisi (`docs/11-roadmap.md` §B) ✅

- [x] **T10.1** Model data varian (D10)
  - Kriteria: `content/cv-variants.yaml` (id, baris peran, ringkasan EN/ID, urutan bagian, label fokus yang dipilih, grup skill); label fokus (`ai`, `data`, `product`, `leadership`) pada `highlights`; skema + CMS + tes; varian hanya memilih/mengurutkan data yang ada.
- [x] **T10.2** Pembuat PDF per varian
  - Kriteria: build menghasilkan PDF tiap varian (EN + ID) di jalur yang disepakati D10; tiap varian ≤ 2 halaman, ATS-friendly, tanpa nomor HP (tes per varian).
- [x] **T10.3** Isi varian awal: AI/ML, Data Engineer, Data Analyst, Product Manager, Project Manager, Management Trainee · disetujui pemilik 2026-10-08
  - Kriteria: ringkasan dan pilihan poin tiap varian ditinjau pemilik (lewat pratinjau PDF).
- [x] **T10.4** Penutupan Fase 10: rapikan dan dokumentasikan (AGENTS.md §2a)
  - Kriteria: kode/dependency/branch yang tidak terpakai dihapus; README, docs/02, docs/04 (dan docs/07/10, ADR bila perlu) sesuai kode; fase ✅ dan ringkasan fase di PROGRESS; entri CHANGELOG fase dipindah ke rilis bertanggal; `bun run verify` lulus dan situs live dicek; laporan ke pemilik.

### Fase 11: Chatbot "Tanya Harry" di sudut (`docs/11-roadmap.md` §E, D13, D14) ✅

Rencana rinci (arsitektur, batas, keamanan) di `docs/11-roadmap.md` §E. Pratinjau yang dipilih pemilik: https://claude.ai/artifact/9bHCrGGLHm7t1BJoh2fV7a (bagian 3).

- [x] **T11.1** ADR 0014 + pengetahuan dari konten
  - Kriteria: ADR 0014 (layanan terpisah, penyedia, privasi tanpa penyimpanan, batas, tanpa vector DB, widget sudut, kill switch); `knowledge.json` (lengkap, untuk Gemini) dan `knowledge-compact.json` (≤ 5 ribu token, untuk Groq) dibuat saat build dari `content/` publik saja, beserta daftar path situs yang boleh ditautkan; tes: tanpa nomor HP, tanpa draf, ukuran di bawah batas, path valid.
- [x] **T11.2** Layanan `services/assistant` (`POST /api/ask`, `GET /api/ask/health`)
  - Kriteria: penyedia Gemini/Groq direfaktor ke `src/lib/ai/` (dipakai juga draf T8.2); validasi masuk (Origin, ukuran, 1–500 karakter, riwayat ≤ 6 pesan, bot); batas per pengunjung 10/jam dan 30/hari (hash harian, tanpa IP), total 300/hari, ≤ 3 permintaan bersamaan, timeout 20 s; jawaban JSON tervalidasi (teks biasa, tautan hanya path situs, pola nomor HP ditolak), Gemini → Groq → pesan cadangan; kill switch `ASSISTANT_ENABLED`; log tanpa teks pertanyaan; tes unit dengan penyedia tiruan.
- [x] **T11.3** Infrastruktur: Docker, deploy, Caddy (+ `/security-review`)
  - Kriteria: target `assistant` di Dockerfile + matrix deploy; service `assistant` di compose (hardening, 128 MB, tanpa volume); Caddy `/api/ask*` (no-store); CSP tetap; `.env.example`, docs/07 dan docs/10 (key terpisah, mematikan fitur, kuota); `test:e2e:docker` mencakup health.
- [x] **T11.4** Widget chat di sudut
  - Kriteria: tombol kecil di semua halaman `PageLayout` (bukan halaman cetak), tersembunyi tanpa JS; panel dimuat saat diklik; dialog non-modal yang ramah keyboard dan pembaca layar; contoh pertanyaan, hapus percakapan, pemberitahuan privasi; percakapan bertahan antar-halaman dalam satu tab (`sessionStorage`); fallback CV + email saat server mati/batas habis; lembar bawah di HP tanpa menutupi footer; EN/ID; event statistik `ask` tanpa teks; e2e dengan API tiruan + axe; Lighthouse tetap ≥ 90/95.
- [x] **T11.5** Uji kualitas dan keamanan
  - Kriteria: ±30 pertanyaan uji (fakta EN/ID, di luar topik, data pribadi, prompt injection, tautan luar/HTML) dijalankan lewat workflow manual `assistant-eval.yml` (secret repo, tanpa laptop); hasil di `docs/assistant-eval.md`; prompt diperbaiki sampai lulus; `/security-review` seluruh fase.
- [x] **T11.5b** Key AI terpisah dan model chatbot Gemini Flash Lite
  - Kriteria: chatbot hanya memakai `ASSISTANT_GEMINI_API_KEY` → `ASSISTANT_GROQ_API_KEY`, draf AI hanya `DRAFT_GEMINI_API_KEY` → `DRAFT_GROQ_API_KEY` (nama sama di GitHub, server, compose, dan kode; diganti pemilik 2026-10-09); chatbot memakai `gemini-3.5-flash-lite` (500/hari), draf tetap `gemini-3.5-flash`; eval dibagi dua (15 Gemini, 15 Groq); pesan error penyedia menyebut jenis kuota; ADR 0015 (menggantikan sebagian ADR 0013 dan 0014); docs/10; tes unit.
- [x] **T11.6** Peluncuran dan pemantauan
  - Kriteria: pemilik membuat key Gemini dan Groq terpisah dan memasangnya di server (panduan di docs/10); fitur dinyalakan setelah T11.5 lulus; situs live dicek; jumlah pertanyaan tampil di statistik privat.
- [x] **T11.6b** Draf AI sadar-grup (independen, permintaan pemilik 2026-10-09)
  - Kriteria: grup di `content/github.yaml` = satu kandidat draf (bila salah satu anggota bertopic `portfolio`); anggota grup tidak didraf sendiri; grup tercakup bila repo anggota mana pun ditautkan; branch draf lama anggota memblokir grup; draf membaca README semua anggota (total ≤ 12.000 karakter); judul/slug dari judul grup, `links.repo` = repo pertama; ADR 0016; docs/04, docs/10; tes unit.
- [x] **T11.7** Penutupan Fase 11: rapikan dan dokumentasikan (AGENTS.md §2a)
  - Kriteria: sesuai checklist §2a.

### Fase 12: Formulir kesan & pesan bermoderasi (`docs/11-roadmap.md` §F, D15) ✅

Rencana disetujui pemilik 2026-10-09 (formulir di halaman sendiri; tinjau di halaman privat ber-token; yang disetujui otomatis jadi PR; tanpa email penulis; notifikasi harian lewat issue GitHub berisi jumlah saja). Repo publik: pesan yang belum disetujui tidak boleh masuk PR, issue, atau log Actions.

- [x] **T12.1** API kesan & pesan di layanan stats + ADR 0017
  - Kriteria: `POST /api/messages` (Origin, honeypot, bot, 3/pengunjung/hari, antrean ≤ 100, validasi termasuk tolak nomor HP/email/URL di teks, persetujuan tayang wajib; JSON atau form biasa → 303), disimpan *pending* di `messages.sqlite` terpisah (tanpa backup, tanpa IP); endpoint ber-token `MESSAGES_ADMIN_TOKEN` untuk tinjau (pending, approve, reject = hapus), workflow (approved, published = hapus), dan jumlah; pending > 90 hari terhapus otomatis; Caddy `/api/messages*` (no-store, ≤ 8 KiB); compose + `.env.example`; tes unit; `/security-review`.
- [x] **T12.2** Halaman formulir `/messages/` (EN/ID)
  - Kriteria: formulir dengan validasi per field, terkirim tanpa JS (303 ke halaman terima kasih / belum terkirim), pemberitahuan privasi, tautan dari bagian Kesan & pesan di beranda (tetap tampil walau kosong) dan footer; e2e + axe; Lighthouse ≥ 90/95.
- [x] **T12.3** Halaman tinjau privat
  - Kriteria: `/messages/review/` noindex, di luar sitemap, `Disallow` robots; token di `sessionStorage`; daftar pending (teks aman), Setujui/Tolak dengan konfirmasi; e2e + axe; `/security-review`.
- [x] **T12.4** Workflow `kind-words.yml`: PR otomatis + notifikasi harian
  - Kriteria: tiap jam pesan yang disetujui diterjemahkan AI (key `DRAFT_*`, teks dianggap tak tepercaya, diperiksa), ditambahkan ke `content/messages.yaml`, dicek tes konten, dibuka sebagai PR `kind-words` (merge = tayang), lalu dihapus dari server; tiap hari 08.00 WIB issue berisi jumlah pesan menunggu (tanpa isi); `/security-review`.
- [x] **T12.5** Penutupan Fase 12: rapikan dan dokumentasikan (AGENTS.md §2a)
  - Kriteria: kode/dependency/branch yang tidak terpakai dihapus; README, docs/02, docs/04 (dan docs/07/10, ADR bila perlu) sesuai kode; fase ✅ dan ringkasan fase di PROGRESS; entri CHANGELOG fase dipindah ke rilis bertanggal; `bun run verify` lulus dan situs live dicek; laporan ke pemilik.

### Fase 13: Tampilan baru Giok → Nila dan beranda "satu ruang" 3D (`docs/11-roadmap.md` §H, §I; D18–D21) ✅

Rencana disetujui pemilik 2026-10-10. Pratinjau (privat): [satu ruang 3D, warna Giok → Nila](https://claude.ai/artifact/Xkm8xfNPp6m1d1ijtf64jb) dan [diagnosis "pola AI", hero foto + aksara, konveyor](https://claude.ai/artifact/ERboSgCo7gpAGg1LZoNe1t). Pratinjau lama Fase 13 (peta embedding dkk.) tidak berlaku lagi (D21).

Aturan untuk semua tugas Fase 13 dan 14:
- **Fitur lama tidak boleh hilang.** Daftar wajibnya di `docs/11-roadmap.md` §I, dijaga oleh `tests/e2e/feature-inventory.spec.ts` (T13.0). Tes lama boleh disesuaikan dengan tampilan baru hanya bila yang dicek tetap setara; tes tidak boleh dihapus atau dilemahkan (AGENTS.md §3).
- **Aturan 3D tetap** (`docs/03-design-system.md` §6, ADR 0007): isi selalu HTML dan lengkap tanpa JS/WebGL, mati otomatis di perangkat lemah, satu frame diam untuk reduced motion, berhenti saat tidak terlihat, ≤ 180 KB gzip JS 3D per halaman (sekarang ±136 KB), Lighthouse ≥ 90/95 (CI mengukur tanpa GPU, jadi yang diukur adalah fallback).
- **Halaman cetak dan PDF tidak berubah** (ATS, selalu terang).
- Tugas yang mengubah tampilan dicek di desktop dan HP, tema terang dan gelap; T13.1, T13.4, dan T13.6 dipratinjaukan ke pemilik sebelum merge.

- [x] **T13.0** Pagar pengaman fitur lama (sebelum tampilan diubah)
  - Kriteria: `tests/e2e/feature-inventory.spec.ts` memeriksa setiap butir §I di EN dan ID, desktop dan HP (selector berdasarkan peran dan teks, bukan kelas CSS, agar tetap berlaku setelah tampilan berubah); semua lulus pada tampilan sekarang; angka Lighthouse ketujuh halaman saat ini dicatat di log sesi sebagai pembanding; screenshot acuan (desktop/HP × terang/gelap) dibuat sebagai artefak lokal untuk perbandingan, tidak di-commit.
- [x] **T13.1** Warna Giok → Nila, terang dan gelap (ADR 0018 menggantikan ADR 0006)
  - Kriteria: token baru di `src/styles/tokens.css` untuk tiga titik ruangan (giok, tengah, nila) × tema terang (muda) dan gelap (tua), amber tetap; latar halaman berupa gradasi CSS panjang dari giok ke nila sehingga perubahan warna tetap ada tanpa JS; sorot cahaya dan tekstur butiran halus; halaman selain beranda memakai satu titik tetap (About giok, Projects tengah, Statistik dan 404 nila, lainnya tengah); `tests/unit/tokens-contrast.test.ts` mencakup semua pasangan teks di kedua tema, termasuk titik antara gradasi (sampel tiap 10%); `bun run lint:tokens` lulus; tombol tema tetap bekerja tanpa kedip; `docs/03-design-system.md` §2 ditulis ulang. Belum ada perubahan tata letak; pratinjau ke pemilik.
- [x] **T13.2** Rapikan "pola AI" di seluruh situs (tanpa 3D)
  - Kriteria: H1 beranda = nama pemilik (D19), `headline` tampil sebagai kalimat di bawahnya tanpa warna aksen; `*aksen*` tidak lagi diwarnai di web (format tetap diterima di `content/`, PDF tidak berubah); badge pil peran dan label mono huruf kapital dihapus (font mono hanya untuk keluaran mesin: label deteksi, nama kelas); tiga angka hero menjadi daftar dengan konteks (label di `profile.yaml` diperpanjang EN/ID, ditinjau pemilik); proyek pilihan di beranda menjadi baris, bukan kartu; Kontak menjadi email besar + tombol salin + tautan media sosial (semuanya tetap ada); judul halaman, meta, dan JSON-LD tidak berubah; `docs/03` dan `docs/04` diperbarui; `feature-inventory` lulus.
- [x] **T13.3** Inti "satu ruang" 3D (`src/scenes/room/`, ADR 0019)
  - Kriteria (diubah 2026-10-10 mengikuti ADR 0019, lihat log sesi T13.3): satu kanvas `position: fixed` per halaman di belakang isi; benda 3D **ditambatkan ke elemen HTML** dan ikut bergeser bersama scroll (pemetaan halaman ↔ dunia sebagai fungsi murni + tes), menggantikan "jalur kamera dengan titik jangkar"; dinding penangkap bayangan di belakang bidang halaman (lantai tidak diperlukan karena benda dimiringkan sendiri); satu cahaya utama tetap (bukan mengikuti kamera) dengan warna dari token (`--room-sky/-ground/-sun/-shadow`) yang ikut berubah saat tema diganti; warna dinding mengikuti gradasi CSS (T13.1), bukan posisi scroll di 3D; tingkatan: bayangan real-time (≥ 6 core dan bukan layar sentuh), selain itu setiap bagian menggambar bayangan lembut statis sendiri, `still` untuk reduced motion, `off` = HTML saja (`decide3D`); render hanya bila perlu; bagian dibangun saat slotnya dekat dan shader-nya dikompilasi async lebih dulu; `SceneHandle` tetap; kanvas `aria-hidden`, tanpa pointer, dan klik ke 3D diabaikan saat menyeret atau memilih teks; `docs/02` §6.1. Pemasangan di beranda setelah LCP lewat dynamic import dipindah ke T13.4.
- [x] **T13.4** Beranda, ruang 1: foto cetak dan lembar aksara Jawa
  - Kriteria: foto dan lembar aksara bertuliskan "Harry Mardika" melayang dengan bayangan (bayangan foto jatuh ke lembar); urutan deteksi sekali saat halaman dibuka (wajah → `person` → nama; lalu kotak ha, ra, ma, da, ka → transliterasi), tombol "putar ulang"; gambar lembar dan koordinat kotaknya dibuat sekali oleh `scripts/generate-aksara.ts` dan hasilnya di-commit ke `content/media/` (font Noto Sans Javanese hanya dipakai skrip itu, alasan dependency ditulis di commit), sehingga browser tidak memuat font aksara; fallback HTML = foto + gambar lembar dengan bayangan CSS, elemen LCP adalah foto atau lembar aksara (keduanya `eager` + `fetchpriority=high`; di desktop lembar yang terbesar, diubah atas persetujuan pemilik 2026-10-10); semua label dan keterangan dari kamus UI EN/ID; tombol Download CV dan Portfolio PDF tetap (beserta statistik unduhan); scene `photo-card` lama dihapus setelah diganti; LCP < 2,5 s di HP; pratinjau ke pemilik.
- [x] **T13.5** Beranda, ruang 2: benang journey
  - Kriteria: benang dari bawah lembar aksara melewati titik-titik `journey.yaml` (4–6 item) sampai ke lantai proyek; bola mengikuti scroll; titik yang sudah dilewati menyala dan daftar HTML ikut menandainya; klik titik 3D membuka popover detail yang sama dengan daftar (popover tetap jalan tanpa JS); scene `journey-path` lama dihapus setelah diganti; tes journey lama tetap lulus atau disesuaikan setara.
- [x] **T13.6** Beranda, ruang 3–5: konveyor, Kind words, laptop homelab
  - Kriteria: konveyor membawa 3 proyek pilihan di depan dan proyek lain dari data, wadah dari `profile.projects.categories`; hover/ketuk menampilkan judul, klik membuka studi kasus; Kind words: pesan dari `messages.yaml` sebagai kertas yang ditempel (teks tetap HTML) + tombol "Leave a message"; Kontak: laptop homelab yang layarnya menampilkan beranda; tanpa 3D semuanya tetap HTML; pratinjau ke pemilik.

---
- [x] **T13.7** Penutupan Fase 13: rapikan dan dokumentasikan (AGENTS.md §2a), rilis 1.5.0
  - Kriteria: kode/dependency/branch yang tidak terpakai dihapus (termasuk scene lama dan token hijau lama); README, docs/02, docs/03, docs/04 sesuai kode; ADR 0018 dan 0019 tercatat di `docs/adr/README.md`; fase ✅ dan ringkasan fase di PROGRESS; entri CHANGELOG fase dipindah ke rilis bertanggal; `bun run verify` lulus, `feature-inventory` lulus, Lighthouse ketujuh halaman ≥ 90/95 dan dibandingkan dengan angka T13.0; situs live dicek di desktop dan HP sungguhan; laporan ke pemilik.

### Fase 14: Beranda "full 3D" persis artifact (`docs/11-roadmap.md` §H2; D22)

Rencana disetujui pemilik 2026-10-10 (rencana lengkap: `docs/11-roadmap.md` §H2 dan ADR 0020). Pembanding: [artifact satu ruang Giok → Nila](https://claude.ai/artifact/Xkm8xfNPp6m1d1ijtf64jb). Aturan Fase 13 (fitur lama tetap, `feature-inventory`, aturan 3D, PDF tidak berubah) tetap berlaku. Dikerjakan di branch `phase/14`, merge ke `main` sekali di T14.6.

- [x] **T14.0** Kerangka: ADR 0020, rencana di docs, keputusan 3D sebelum tampilan pertama (`html[data-room-3d]` dari skrip inline `earlyMode`, salinan mandiri `decide3D` yang dijaga tes), tata letak ruangan (selayar penuh, kolom teks kiri dengan scrim, panel bawah di HP, tanpa garis) hanya saat 3D aktif
  - Kriteria: tanpa 3D (tanpa WebGL/GPU, Save-Data, Lighthouse CI) beranda tetap tata letak sekarang tanpa ruang kosong; dengan 3D tidak ada lompatan tata letak setelah `load`; `feature-inventory` lulus di kedua mode; CSP memuat hash skrip baru.
- [x] **T14.1** Kamera di dunia tetap dan warna ruangan mengikuti kamera
  - Kriteria: `src/scenes/room/camera.ts` murni + tes (titik jangkar dari posisi bagian, interpolasi, jarak untuk lebar yang harus muat, offset tampilan desktop/HP); grup halaman tidak lagi digeser scroll; dinding dan lantai penangkap bayangan; cahaya mengikuti target kamera; `--room-a/b/c` mengikuti kamera dari giok ke nila (diskret, hanya saat berubah).
- [x] **T14.2** Ruang hero dan journey skala artifact + tali jemuran, lampu yang menyala, lampu ikut kursor, kertas bertekstur
  - Kriteria: foto dan lembar aksara besar digantung dengan jepitan di tali yang menjadi benang journey (satu benang utuh); urutan pembuka: ruangan redup → lampu menyala → deteksi, sekali (reduced motion: keadaan akhir); titik journey besar, kamera turun mengikuti bola, klik titik membuka cerita, `data-reached` tetap; lampu bergeser pelan mengikuti kursor (pointer halus saja); serat kertas prosedural dan bayangan kontak.
- [x] **T14.3** Ruang proyek: konveyor di lantai (wadah di belakang sabuk, kartu berjudul) + 3 kolom proyek + log deteksi sinkron
  - Kriteria: kartu yang terdeteksi menyorot kolom/baris proyek yang sama di HTML (`data-detected`) dengan catatan mono "Judul → Bidang" dari `content/` (tanpa skor rekaan); klik kartu membuka studi kasus.
- [x] **T14.4** Ruang Kind words dan kontak: laptop besar dengan beranda mini dan angka asli
  - Kriteria: layar = nama, baris peran, tombol Download CV, foto, dan baris status dari `/api/health` + `/api/stats/summary` (pengunjung 30 hari; disembunyikan bila gagal; tanpa data baru); pesan Kind words ditempel di dinding (teks tetap HTML).
- [x] **T14.5** Tema terang yang hidup, HP, reduced motion, aksesibilitas, performa
  - Kriteria: tema mengikuti perangkat (pilihan pemilik) dan versi terang sama hidupnya dengan gelap; HP: 3D di atas, panel teks di bawah; kontras teks di atas scrim/panel ≥ 4,5:1 di kedua tema; JS 3D beranda ≤ 180 KB gzip; Lighthouse ≥ 90/95.

---
- [x] **T14.6** Penutupan Fase 14 (AGENTS.md §2a), rilis 1.6.0
  - Kriteria: review subagent; screenshot berdampingan dengan artifact (desktop 1440, HP 412, terang/gelap); `bun run verify`; merge `phase/14` → `main`, deploy, tag v1.6.0, cek live; laporan ke pemilik.

### Fase 15: Halaman lain dalam ruang yang sama (`docs/11-roadmap.md` §H; D20, D21) ❌ Dibatalkan

**Dibatalkan pemilik 2026-10-28 (D23):** situs pindah ke versi 2 ala lamalama.com (Fase 16–18 di bawah). Daftar tugas di bawah tetap sebagai riwayat dan **tidak dikerjakan**. Kebutuhan yang masih berlaku dipindah: indeks Projects dengan tag dan bidang (catatan T15.1, D20) → T18.4; halaman tanpa 3D mengikuti tampilan baru dan OG baru (T15.5) → T18.5.

- [ ] **T15.1** Projects: jalur sortir penuh dan daftar indeks (D20)
  - Catatan dari T13.2: `ProjectRow` belum menampilkan jumlah bintang GitHub, chip tag, dan bidang (menampilkan peran); putuskan apa yang dibutuhkan indeks `/projects/` sebelum grid diganti, dan ganti sisa font mono di kartu.
  - Kriteria: semua proyek (studi kasus dan repo GitHub) di konveyor dari data, wadah per kategori (aturan sama dengan filter: kategori < 2 proyek disembunyikan); filter dan tautan `?filter=` menyorot wadah dan proyeknya; pencarian tetap; daftar indeks (tahun, judul, deskripsi, bidang, angka utama) menggantikan grid kartu; klik kartu di konveyor membuka studi kasus; e2e memakai helper `publishedCaseStudies` (tanpa daftar proyek di kode tes); Lighthouse `/projects/` ≥ 90.
- [ ] **T15.2** About: dinding penghargaan
  - Kriteria: penghargaan dan sertifikat aktif sebagai cetakan berbingkai dari `awards.yaml` dan `certifications.yaml` (sertifikat kedaluwarsa tetap hilang otomatis); hover/klik menyorot item yang sama di daftar HTML; semua bagian About tetap (ringkasan, pengalaman, pendidikan, penghargaan, sertifikat, skill).
- [ ] **T15.3** Statistik: laptop homelab
  - Kriteria: layar laptop menampilkan status server dan kunjungan dari API statistik publik yang sudah ada (tidak ada data baru yang disimpan); saat API mati layar menampilkan "offline" dan isi HTML `/stats/` tetap; semua isi halaman Statistik tetap.
- [ ] **T15.4** 404 ala computer vision
  - Kriteria: kotak deteksi memindai dinding kosong lalu mengunci "page · not found 0.99"; teks 404 dan tautan tetap HTML; label dari kamus UI (EN/ID).
- [ ] **T15.5** Halaman tanpa 3D mengikuti tampilan baru
  - Kriteria: studi kasus, `/cv/`, `/messages/` (beserta halaman terkirim, belum terkirim, dan tinjau), panel chatbot, menu HP, dan footer memakai warna dan tipografi baru; gambar OG dibuat ulang dengan warna baru; halaman cetak dan PDF tidak berubah; axe tanpa pelanggaran di kedua tema.
- [ ] **T15.6** (opsional, diputuskan pemilik setelah T15.5) Transisi antarhalaman
  - Kriteria: kanvas tetap hidup saat pindah halaman (Astro View Transitions) dan kamera terbang ke sudut halaman baru, hanya bila chatbot, statistik, formulir, dan skrip halaman tetap benar; bila tidak, dibatalkan dan alasannya dicatat.

---
- [ ] **T15.7** Penutupan Fase 15: rapikan dan dokumentasikan (AGENTS.md §2a), rilis 1.7.0
  - Kriteria: seperti T13.7; `feature-inventory` lulus; laporan ke pemilik.

### Fase 16: Perbaikan dan konten, menuju versi 2 ✅ (`docs/12-v2.md` §A–C2; D24, D26, D27, D29–D32)

Rencana disetujui pemilik 2026-10-28. T16.1 dirilis sendiri sebagai **1.6.1** segera setelah selesai (situs tidak ter-update sejak 2026-10-26); sisanya dirilis bersama di penutupan sebagai **1.7.0**.

- [x] **T16.0** Rencana versi 2 ditulis: `docs/12-v2.md`, ADR 0021 (menggantikan 0018–0020), Fase 15 dibatalkan, Fase 16–18 di sini, keputusan D23–D30
- [x] **T16.1** Hotfix: deploy jalan lagi dan Kind words tayang (rilis 1.6.1)
  - Kriteria: fixture tes `appendEntry` di `tests/unit/messages/publish.test.ts` tidak lagi bergantung pada isi `content/messages.yaml` (seluruh isi setelah `items:` dibuang; yang dicek tetap setara); dugaan penyebab versi `en` Masriq berbahasa Indonesia dipastikan (bahasa halaman formulir ≠ bahasa tulisan) dan dicatat; entri Masriq: terjemahan Inggris yang benar, `role`/`relationship` dirapikan (D29), isi pesan tidak diubah; `bun run verify` lulus; deploy sukses; live dicek: Kind words tampil di beranda EN/ID dan 7 studi kasus AI yang sudah di-merge (PR #12–#17, #21) ada di `/projects/`; CHANGELOG 1.6.1, tag `v1.6.1`.
- [x] **T16.2** PIMNAS, angka pendanaan, dan keterangan Decklify yang lengkap (D26, D31; `docs/12-v2.md` §B)
  - Kriteria: `awards.yaml` `pkm-k-2026` menjadi "Finalist, PIMNAS 2026 (PKM-Kewirausahaan)" / "Finalis PIMNAS 2026 (PKM-Kewirausahaan)"; dana hibah Rp8.125.000 (EN `IDR 8,125,000`, ID `Rp8.125.000`, D16) di `experience.yaml`, `cv-variants.yaml`, dan studi kasus `decklify` EN/ID bila menyebutnya; tidak ada sisa "5.85"/"5,85" di `content/`; keterangan Decklify (studi kasus EN/ID, `experience.yaml`, `profile.yaml`, `journey.yaml`, `cv-variants.yaml`) dilengkapi dari dokumen PKM-K sesuai peran yang divalidasi pemilik (tidak menulis kode) dan daftar angka di §B; klaim lama dikoreksi (kemudahan 8,39 bukan kepuasan, NPS dari 38 responden, tanpa "first 2 weeks"/"product-market fit"); 45 transaksi Oktober tanpa rupiah; tanpa NPV/IRR; CV umum dan varian tetap ≤ 2 halaman; pengetahuan chatbot dan PDF ikut berubah saat build; ditinjau pemilik.
- [x] **T16.3** Tracker permintaan pemilik di GitHub Issues (D27)
  - Kriteria: `.github/ISSUE_TEMPLATE/request.yml` (jenis, apa yang diinginkan, kenapa, contoh/tautan, prioritas; label otomatis `inbox`; peringatan "repo publik, tanpa data pribadi") dan `config.yml` (issue kosong dimatikan); label `inbox`, `planned`, `needs-owner` dibuat; `AGENTS.md` §1 (cek `gh issue list --label inbox` setelah membaca PROGRESS) dan §2b baru (alur triase: tanya di komentar bila ambigu, tulis tugas berkriteria di PROGRESS bila jelas, `closes #N` di commit penutup, rencana besar ke `docs/`); diuji dengan satu issue contoh yang ditutup setelahnya.
- [x] **T16.4** AI editor untuk Kind words (D30, `docs/12-v2.md` §C2)
  - Kriteria: langkah AI di `kind-words.yml` mendeteksi bahasa asli tulisan, merapikan `role`/`relationship` (EN/ID), menerjemahkan isi pesan, menulis saran untuk isi pesan (tidak diterapkan), dan memberi tanda (spam, kata kasar, data pribadi, prompt injection, bukan kesan & pesan); badan PR berisi tabel per pesan; log publik tanpa isi pesan; jawaban AI divalidasi skema dan pemeriksaan lama tetap; bila AI gagal pesan tetap masuk PR dengan tanda "periksa manual"; tanpa secret/layanan baru; tes unit dengan penyedia tiruan (kasus Masriq, teks berisi instruksi, AI gagal); ADR 0017 diperbarui atau ADR baru; `/security-review`.

- [x] **T16.5** Evaluasi semua CV menurut kriteria HR per posisi, lalu perbaiki (D32, `docs/12-v2.md` §B2)
  - Kriteria: CV umum dan 7 varian dinilai dengan kriteria umum (ATS, ≤ 2 halaman, ringkasan menyebut posisi, poin berpola aksi + hasil terukur, kata kunci posisi, konsistensi, tanpa klaim tak terbukti) dan kriteria per posisi; hasil di `docs/cv-evaluation.md` (temuan, perbaikan, skor sebelum/sesudah, keputusan yang menunggu pemilik); perbaikan diterapkan di `content/` tanpa fakta baru; semua PDF CV dicek ulang (halaman, teks bisa disalin); `bun run verify` lulus; dikerjakan setelah T16.2.

---
- [x] **T16.6** Penutupan Fase 16 (AGENTS.md §2a), rilis 1.7.0
  - Kriteria: seperti T13.7; tracker sudah dipakai minimal sekali oleh pemilik; laporan ke pemilik.
