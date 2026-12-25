# Rencana Fase 19: v2.1, kesetiaan penuh pada bahasa desain lamalama.com

> **Status: DISETUJUI 2026-12-20.** Pemilik menerima semua usul (★) D45–D56; Fase 17 berjalan bersamaan (D57); aturan kerja AI di `AGENTS.md` §2c (D58). **Dibangun 2026-12-24** (rilis 2.1.0); perbedaan dengan rencana: panel kanan melipat ke "Get in touch" di luar layar pertama beranda, agar tidak menutupi teks. **Diubah v2.2** (2026-12-25, [`14-v2.2-motion-visuals.md`](14-v2.2-motion-visuals.md)): intro rata kiri, bukan menjorok (D67), dan loader ±6 detik, bukan maks. 2,5 (D70 dan D76, mengubah D45).
> Ditulis 2026-12-20 oleh Claude Code (Opus) setelah mengamati lamalama.com secara langsung (desktop 1440 dan HP 412, beranda, Work, studi kasus, About, menu, hover, scroll, transisi halaman) dan mengukur situs kita dengan cara yang sama.
> Rilis tujuan: **2.1.0**. ADR terkait: [0025](adr/0025-v2-motion-stack.md). Dasar: [ADR 0021](adr/0021-v2-lamalama.md), [`docs/12-v2.md`](12-v2.md) §E2.

**Permintaan pemilik (2026-12-20):** "masih ada yang belum sesuai dengan lamalama.com … seperti ukuran font, tampilan loading di awal, efek ketika kursor gerak, efek ketika di-scroll, dan lain-lainnya. Rencanakan dengan detail dan lengkap."

**Ringkasan masalahnya.** Rilis 2.0.0 meniru *tata letak statis* lamalama (pil, label, chip, baris proyek, bilah info), tetapi tiga hal yang membuat lamalama terasa "lamalama" belum ada sama sekali:
1. **Skala tipografi salah.** Judul kita jauh terlalu besar dan terlalu tebal (H1 hero 176 px vs 72 px; judul baris proyek 56 px kapital vs 20 px huruf biasa).
2. **Tidak ada gerak.** lamalama hidup lewat loader, transisi halaman berpiksel, smooth scroll, teks yang muncul per baris, label mono yang "mengacak" saat hover, garis yang tergambar saat di-scroll, panel yang menutup saat di-scroll, dan label kursor.
3. **Tidak ada media.** Hampir setiap layar lamalama dipenuhi video/gambar, sering dirender ulang sebagai titik halftone. Situs kita hampir tanpa gambar (Fase 17 belum selesai).

---

## 1. Hasil pengamatan lamalama.com

Diukur dengan Playwright (Chromium) pada 2026-12-20. Angka adalah nilai terhitung (`getComputedStyle`). Screenshot pengamatan hanya disimpan lokal (`.playwright-mcp/lama/`, di-gitignore) dan **tidak** di-commit atau dipublikasikan, karena itu aset lamalama.

### 1.1 Teknologi yang terlihat
| Hal | Temuan |
|---|---|
| Smooth scroll | **Lenis**: konten berada di `div.ll-scroller.lenis` (posisi fixed, overflow auto); satu putaran roda 900 → ±1500 px (pengali ±1,67), gerak melambat halus. |
| Transisi halaman | **Swup** (`html.swup-enabled`): halaman tidak dimuat ulang; perpindahan memakai efek piksel/dither (§1.10). |
| Kanvas | `canvas.js-canvas` WebGL selayar (fixed) yang merender semua video/gambar sebagai `ll-part--webgl-video` (efek halftone/dither); `canvas.js-upper-canvas` (fixed, `pointer-events:none`, z 8) untuk transisi piksel; kanvas 36×36 untuk logo piksel di pil. |
| Kursor | Kursor sistem **tetap ada**; ditambah `div.js-cursor-label` (fixed, mengikuti kursor) yang menampilkan tag kecil berisi teks (mono, latar `bgSecondary`) di atas elemen tertentu. `html.primary-mouse` membedakan mouse dan layar sentuh. |
| Font | **SuisseBPIntl** 400 dan 700 (berbayar) untuk judul dan teks; **Sometype (Mono)** 400–700 untuk label/tombol (OFL, tersedia di Fontsource sebagai `@fontsource/sometype-mono`). |
| Grid | Desktop 12 kolom, margin **40 px**, gutter **24 px**; HP 6 kolom, margin **16 px**, gutter **10 px**. |
| Warna | Latar `rgb(26,28,28)` = **#1A1C1C**; teks `rgb(249,244,235)` = **#F9F4EB**; garis = teks dengan opasitas 20 %; chip hitam `#000`; kartu terang (Get in touch, tombol CTA) krem/abu muda. **Merah hanya pada titik jam.** Tidak ada tema terang. |

### 1.2 Loader di awal
1. Layar **hitam penuh** (`#000`, z 30), di tengah **angka persen mono kecil** (±10 px): `0%` … `62%` … `100%`. Durasi ±3–5 detik pada koneksi uji (mengikuti pemuatan video).
2. Setelah 100 %: **transisi grid piksel**: kotak-kotak abu (±36 px, berselang-seling seperti papan catur) muncul, membentuk ikon piksel di tengah, lalu larut.
3. Hero tampil lewat **glitch/scanline**: video hero muncul dengan garis-garis horizontal (pita-pita bergeser) dan blur, judul dan teks hero muncul per baris (§1.8).

### 1.3 Skala tipografi (desktop 1440 → HP 412)
| Peran | Desktop | HP | Gaya |
|---|---|---|---|
| Judul seksi besar ("WHAT WE DO.", "BRIEF US SOMETHING.", judul studi kasus) | **80 px** / lh 0,8 | ±40 px | 700, KAPITAL, ls −0,02em |
| H1 hero ("A CREATIVE DIGITAL AGENCY …", 3 baris) | **72 px** / lh 0,8 | **40 px** / lh 0,8 | 700, KAPITAL, ls −0,02em |
| Pernyataan besar (intro "We partner with brands…") | **40 px** / lh 1,0 | 32 px | 400, huruf biasa, ls −0,02em, **baris pertama menjorok** ±115 px (±2 kolom) |
| Pernyataan sedang ("We create meaningful brands…", "We're a crew…") | 32 px / lh 1,0 dan 48 px / lh 0,9 | 28,8 px | 400, huruf biasa |
| Judul kecil (nama proyek di baris, item menu) | **20 px** / lh 1,2 | 18 px | 400, huruf biasa |
| Teks | **16 px / lh 1,4** | 16 px | 400, ls −0,02em |
| Label, chip, tombol, bilah info | **10 px / lh 18 px** | 10 px | mono 500, KAPITAL, ls −0,02em |

### 1.4 Navigasi pil
- Tetap di tengah atas: lebar **438 px**, tinggi **50 px**, `top: 16 px`, sudut **4 px**, latar hitam dengan **`backdrop-filter: blur(4px)`** (konten di belakang terlihat samar).
- Kiri: **logo piksel** (kanvas 36×36) yang **berganti bentuk per seksi**: huruf "LL" berpiksel di hero, wajah tersenyum di "What we do", hati di "Team", dan seterusnya.
- Tengah: **teks per seksi yang jenaka**, bergantian dengan efek acak: "LET'S DO DAMAGE" → "BIG PROJECT ENERGY" → "CASES WITH TEETH" → "OUR PARTY TRICKS" → "THEY TRUSTED US ANYWAY" → "BLAME THESE PEOPLE" → "SLIDE INTO OUR INBOX". Di halaman Work: "STUFF WE'RE PROUD OF"; di About: "THIS IS WHY WE ARE LIKE THIS". Di studi kasus: kosong.
- Kanan: ikon hamburger (3 garis).
- HP: pil hampir selebar layar (margin 16 px).

### 1.5 Menu
- Klik hamburger: **pil memanjang ke bawah** menjadi panel selebar pil (bukan layar penuh). Hamburger berubah menjadi **"—"**.
- Item: Work, What we do, About us, Careers, Contact: **16 px, huruf biasa**, tinggi baris ±50 px, **garis pemisah tergambar dari kiri** dengan jeda bertahap (stagger); ikon titik-titik piksel kecil beranimasi di kanan beberapa item.
- Bawah: tombol garis "OUR PITCHDECK" (lebar penuh), lalu dua **tombol krem terisi** "SCHEDULE A CALL" dan "START A PROJECT".
- Latar halaman: **blur 16 px + gelap 40 %**. Di tengah bawah layar: avatar video bulat "THIS IS US".

### 1.6 Panel kanan atas (sticky)
- Kartu **"GET IN TOUCH"**: latar abu terang, avatar kecil, mono 10 px; lebar 160 px.
- Di puncak halaman, kartu kedua **terbuka**: "THIS IS US ( − )" berisi **video potret** (±136×200).
- **Saat mulai di-scroll, panel menutup** menjadi tumpukan kartu terpisah (gap 4 px, latar gelap blur): "THIS IS US ( + )", "PITCHDECK ( + )", "OUR AWWWARDS TALK ( + )". Kartu punya **garis progres** tipis di bawahnya.
- HP: panel disembunyikan (isinya ada di menu).

### 1.7 Bilah info (hero dan footer)
- Garis atas penuh (1 px krem), lalu satu baris mono 10 px diletakkan **pada kolom grid**: "20+ DIGITAL FREAKS" (kol 1) · "AMSTERDAM BASED" (kol 3) · jam `[ ● 14 : 12 : 56 ]` (kol 5–6, titik merah) · "FOLLOW US" · "INSTAGRAM +" · "LINKEDIN +" · saklar **EN ●○ NL** (toggle kecil).
- Di hero bilah ini **menempel di bawah layar** (`js-sticky-bar`) dan memudar saat hero di-scroll lewat. Teksnya muncul dengan efek acak saat halaman dimuat. Di HP hanya 2 item.

### 1.8 Gerak saat scroll dan saat muncul
| Efek | Detail |
|---|---|
| **Reveal judul per baris** | Setiap baris judul dibungkus; baris masuk dari bawah: `clip-path: inset(-10% -10% 120%)` + `translateY(100%)` → `inset(-10%)` + `translateY(0)`, bertahap per baris. Dipakai di H1, H2, deskripsi. |
| **Acak teks mono** (scramble/decode) | Semua label mono (±145 elemen) memakai `ll-part--mono-text-reveal`: saat muncul **dan saat hover**, huruf diganti karakter acak (`#`, `(`, `1`, …) lalu "terkunci" satu per satu dari kiri, ±200–400 ms. Salinan tak terlihat menjaga lebar agar tata letak tidak bergeser. |
| **Hero → halftone** | Saat hero di-scroll keluar, tepi bawah video **larut menjadi titik-titik halftone** berwarna (efek WebGL). |
| **Latar halftone** | Seksi "WHAT WE DO." memiliki video selayar yang dirender sebagai **titik halftone abu redup** di belakang teks. About: potret selayar sebagai titik/ASCII. |
| **Garis yang tergambar** | Garis pemisah (About "core values", menu) memanjang dari kiri sesuai posisi scroll. |
| **Media muncul** | Gambar/video punya blok abu (`#444`) sebagai pengganti sampai termuat, lalu memudar masuk. |
| **Logo/teks pil berganti** per seksi (§1.4). |
| **Panel menutup** saat scroll (§1.6). |
| **Tombol "WORK ( + )" lengket** | Tombol abu kecil di tengah bawah (fixed) selama seksi proyek terlihat, menuju halaman Work. |
| **Marquee logo klien** | Logo putih bergulir pelan, label `[ HAPPY CLIENTS ]`. |

### 1.9 Kursor dan hover
- **Label kursor**: tag mono kecil yang mengikuti kursor (offset ke atas) dan menampilkan teks kontekstual di atas media/baris (mis. lihat proyek). Hanya untuk mouse (`primary-mouse`).
- **Halftone di sekitar kursor**: pada hero, bentuk titik-titik putih muncul di sekitar posisi kursor (gangguan pada video halftone).
- **Tombol**: garis 0,6 px krem 20 %, tinggi **50 px**, padding 16 px, sudut 4 px, teks mono 10 px + **panah ↗ 7 px**. Hover: lapisan `js-backdrop-hover` mengisi tombol dengan krem (teks jadi gelap) dan teks mono **diacak**.
- **Baris proyek**: penanda `( + )` berubah menjadi **`( VIEW + )`** pada baris yang punya halaman studi kasus; media di strip berupa **video pendek yang terus bergerak**.
- **Tautan sosial** di bilah info: hover mengacak teks.

### 1.10 Transisi antarhalaman
Klik "View case": halaman lama **larut menjadi grid titik** (titik gelap di atas krem, lalu krem di atas gelap), halaman baru **muncul dari piksel dither** yang makin halus, ±1,5–2 detik. Pil dan panel tetap di tempat.

### 1.11 Beranda (urutan seksi)
1. Hero: video selayar + H1 72 px kiri bawah + paragraf 20 px kanan bawah + bilah info.
2. Intro: pernyataan 40 px menjorok + label `[ FEATURED WORK ]` di kanan bawah.
3. **Daftar proyek**: baris tinggi ±168 px, garis atas opasitas 20 %. Kolom: nama 20 px (kol 1–2) · chip hitam (kol 3–4) · `( + )` (kol 6) · strip media rata kanan yang **keluar dari tepi layar** (tinggi 120 px, lebar campuran 96/180 px, gap 8 px). **Klik baris = membuka di tempat**: `( − )`, deskripsi 16 px di kanan, tombol `VIEW CASE ↗` `VISIT WEBSITE ↗`, strip membesar menjadi **galeri horizontal setinggi ±400 px** yang bisa digeser.
4. "WHAT WE DO.": judul 80 px, chip tautan `BRANDING ↗` `DIGITAL ↗` `MARKETING ↗`, pernyataan 32 px, "TLDR" + kartu telepon, tiga kolom layanan (label `[ BRANDING ]`, daftar 16 px), latar halftone.
5. `[ HAPPY CLIENTS ]` + marquee logo.
6. Tim: dua foto kecil + satu foto besar (parallax ringan), keterangan mono, pernyataan 48 px menjorok, tombol `OUR CULTURE ↗`.
7. Kontak: "BRIEF US SOMETHING." 80 px, kartu telepon (avatar + nomor), label `[ GET IN TOUCH ]`, teks 20 px, tombol `START A PROJECT ↗` `SCHEDULE A CALL ↗`.
8. Bilah info (footer).

### 1.12 Halaman Work
Label tengah `[ NOTHING MORE, NOTHING LESS ]`, H1 tengah 72 px dua baris; daftar baris sama dengan beranda; **bilah filter mengambang di tengah bawah** (pil hitam): chip `ALL` (aktif = krem terisi), `BRANDING`, `CORPORATE`, … dan jumlah `[ 42 ]`.

### 1.13 Halaman studi kasus
Tombol hitam tetap `↖ BACK TO WORK` di kiri atas; judul 80 px; garis; tombol `VISIT WEBSITE ↗` di kanan; deskripsi 16 px di kolom kiri (±5 kolom); **galeri dua kolom** (gap 24 px) berisi gambar/video besar dengan tinggi bervariasi; blok abu sebelum termuat.

### 1.14 Halaman About
Hero: potret selayar dirender sebagai **titik/ASCII**, bilah info yang teksnya masih teracak (`#0`, `#1`), garis progres. Lalu baris "core values": label `[ CORE VALUE 01 ]`, judul 72 px kapital di kiri, teks 16–20 px di kanan, garis pemisah yang tergambar saat di-scroll.

### 1.15 HP (412 px)
H1 40 px; pil hampir penuh; panel kanan disembunyikan; hero halftone; baris proyek bertumpuk (nama + `( + )` di satu baris, chip di bawah, strip media yang bisa digeser 128×160); kolom layanan jadi kartu bergaris yang digeser horizontal; tombol "WORK ( + )" selebar layar; bilah info 2 item.

### 1.16 Logo
- **Tanda piksel satu warna, tanpa teks.** Logo lamalama adalah inisial yang disusun dari kotak-kotak persegi (±24×22 px di pil, krem di atas hitam): batang tegak, satu tangga kotak kecil, tanpa lengkung, tanpa gradasi, tanpa *anti-aliasing*. Nama "LAMA LAMA" tidak ditulis di samping logo; nama hanya muncul di label `[ WE ARE LAMA LAMA ]`.
- **Logo yang sama adalah "sistem":** grid kotaknya dipakai di loader (kotak-kotak abu yang membentuk lalu melarutkan tanda), di pil (kanvas 36×36 yang berubah menjadi ikon lain per seksi: wajah, hati, dsb.), dan di transisi halaman. Karena semuanya kotak di grid yang sama, perubahan bentuk terlihat seperti piksel yang berpindah.
- Sederhana sehingga tetap terbaca di ukuran favicon 16 px.
- **Situs kita sekarang:** pil memakai teks "HM" dengan font biasa; `public/favicon.svg` masih **sisa v1** (kotak hijau Giok #173D32, huruf "HM" Georgia emas #F2B134) dan tidak cocok lagi dengan tampilan v2.

---

## 2. Selisih dengan situs kita (2.0.0)

| Area | Situs kita sekarang | lamalama | Prioritas |
|---|---|---|---|
| H1 hero | 176 px, 800, lh 0,84, ls −0,035em (HP 64 px) | 72 px, 700, lh 0,8, ls −0,02em (HP 40 px) | **Tinggi** |
| Judul baris proyek | 56 px KAPITAL 800 | 20 px huruf biasa 400 | **Tinggi** |
| Teks | Plus Jakarta Sans 16/1,6 | grotesk sama dengan judul, 16/1,4, ls −0,02em | Tinggi |
| Label mono | IBM Plex Mono 11 px, ls +0,08em | Sometype Mono 10 px 500, ls −0,02em | Sedang |
| Warna | #17191A / #F3EEE4; merah di "TALK.", ✦ marquee, kotak aksara, titik hero | #1A1C1C / #F9F4EB; merah hanya titik jam | Sedang |
| Loader | tidak ada | persen + grid piksel + glitch | **Tinggi** (diminta) |
| Transisi halaman | muat ulang biasa | dither piksel | Tinggi |
| Smooth scroll | tidak ada | Lenis | Tinggi |
| Reveal teks | tidak ada | per baris + acak mono | **Tinggi** |
| Kursor | tidak ada | label kursor + gangguan halftone | **Tinggi** (diminta) |
| Hover tombol | opasitas/garis | isi krem + teks acak | Sedang |
| Logo | teks "HM" (font biasa) di pil; favicon hijau-emas sisa v1 | tanda piksel satu warna yang juga menjadi loader, ikon pil, dan transisi | **Tinggi** (diminta) |
| Pil | teks "HM", latar padat | logo piksel berganti per seksi, blur 4 px, teks jenaka diacak | Sedang |
| Menu | popover sederhana | pil memanjang, garis tergambar, CTA krem, latar blur | Sedang |
| Panel kanan | Get in touch + `<details>` Downloads | kartu-kartu terpisah, terbuka di puncak, menutup saat scroll, kartu video | Sedang |
| Hero | pola titik CSS + kanvas titik + kotak aksara | media selayar + halftone + glitch | **Tinggi** |
| Baris proyek | judul besar, `( + )` di bawah judul, strip di dalam kolom | kolom grid, strip keluar tepi, buka di tempat jadi galeri besar | **Tinggi** |
| Halaman Projects | filter dan cari di atas | judul tengah, bilah filter mengambang di bawah | Sedang |
| Studi kasus | `<dl>` fakta + teks | tombol kembali tetap, galeri 2 kolom | Sedang |
| Seksi "what I do" | tidak ada | ada | Sedang (perlu isi) |
| Media | 3 gambar di 2 proyek | media di semua proyek | **Tinggi** (Fase 17) |

---

## 3. Prinsip adaptasi (tidak boleh dilanggar)

1. **Hanya bahasa desain yang ditiru** (ADR 0021): ukuran, ritme, gerak, pola interaksi. Teks jenaka, logo, foto, video, ikon piksel, dan kode lamalama **tidak disalin**. Teks kita sendiri, dari `content/` dan `src/lib/i18n/`.
2. **Progressive enhancement** (ADR 0007): tanpa JS situs utuh dan terbaca: tidak ada loader, tidak ada teks yang tersembunyi menunggu animasi, semua `( + )` tetap `<details>`, transisi halaman jatuh ke navigasi biasa.
3. **Reduced motion**: semua gerak (loader, reveal, acak teks, smooth scroll, transisi, halftone bergerak, marquee) dimatikan atau diganti pudar sederhana ≤ 200 ms.
4. **Aksesibilitas**: teks yang dipecah per baris tetap satu teks bagi pembaca layar (span pecahan `aria-hidden`, teks asli tetap di DOM); acak teks hanya mengubah salinan visual, nama aksesibel tidak berubah; label kursor dekoratif (`aria-hidden`); fokus keyboard tidak pernah terhalang loader/overlay; smooth scroll tidak merusak skip link, anchor, dan `scroll-padding`.
5. **Performa**: Lighthouse HP ≥ 90 (kinerja) / ≥ 95 (lainnya) di semua halaman; LCP < 2,5 s HP; CLS < 0,05; JS beranda ≤ **30 KB gzip** (sekarang ±2 KB), halaman lain ≤ 20 KB; loader tidak menunda LCP (lihat T19.3).
6. **CSP tetap ketat**: tidak ada `unsafe-inline` untuk script; tidak ada `blob:`/worker kecuali ADR baru.
7. **Tidak ada fitur yang hilang** (`feature-inventory.spec.ts`): Download CV/Portfolio, statistik unduhan, chatbot, kesan & pesan, EN/ID, tema terang, cari dan filter proyek, `?filter=`/`?q=`.

---

## 4. Keputusan untuk pemilik (D45–D55)

Jawab cukup dengan nomor dan pilihan, mis. "D45 A, D46 A, …". **Usul** ditandai ★.

| # | Pertanyaan | Pilihan |
|---|---|---|
| **D45** | Loader di awal | **A★** sekali per sesi (kunjungan pertama), persen mono + grid piksel larut ke hero, maks. ±2,5 s dan bisa dilewati (klik/Esc); **B** setiap memuat beranda; **C** tidak ada |
| **D46** | Smooth scroll | **A★** Lenis (MIT, dependency baru, kecil; ukuran gzip diukur di T19.2), hanya desktop dengan mouse, mati untuk reduced motion dan layar sentuh; **B** scroll bawaan browser |
| **D47** | Transisi antarhalaman | **A★** View Transitions lintas-dokumen bawaan browser (`@view-transition`, tanpa library, tanpa mengubah cara script berjalan) + topeng dither piksel; Chrome/Edge/Safari dapat efeknya, Firefox berpindah biasa; **B** Astro `<ClientRouter />` (efek di semua browser, tetapi semua script harus ditulis ulang untuk navigasi SPA; risiko tinggi); **C** tanpa transisi |
| **D48** | Media hero | **A★** kanvas halftone yang bergantian menampilkan foto pemilik dan visual proyek (dibuat dari gambar yang ada, nuansa *computer vision* yang cocok dengan keahlian pemilik), transisi glitch/scanline; **B** A + video pendek dari pemilik (rekaman demo Decklify, video konveyor Reclaimyt; pemilik menyerahkan file); **C** tetap pola titik sekarang |
| **D49** | Warna aksen merah | **A★** seperti lamalama: hanya titik jam, piksel loader/transisi, dan garis progres; "TALK." dan ✦ jadi krem; **B** tetap seperti 2.0.0 |
| **D50** | Font | **A★** teks memakai Host Grotesk (sama dengan judul, seperti lamalama) dan label memakai **Sometype Mono** (font mono lamalama, OFL, Fontsource); PDF tetap; **B** hanya ganti font teks, label tetap IBM Plex Mono; **C** tidak ganti |
| **D51** | Seksi baru "WHAT I DO." di beranda | **A★** ya: tiga kolom dari `skills.yaml` (mis. `[ AI & ML ]`, `[ PRODUCT ]`, `[ WEB & DEVOPS ]`), chip tautan ke filter Projects, pernyataan 32 px (teks baru EN/ID ditulis agent dari fakta yang ada, disetujui pemilik); **B** tidak |
| **D52** | Teks pil per seksi | **A★** jenaka tetapi profesional, mis. `[ HELLO, I'M HARRY ]` → `[ THINGS I SHIPPED ]` → `[ HOW I WORK ]` → `[ PLACES I LEARNED ]` → `[ NICE THINGS PEOPLE SAID ]` → `[ SAY HI ]` (pemilik boleh mengubah); **B** tetap faktual seperti sekarang |
| **D53** | Journey di beranda | **A★** tetap di beranda, gaya baris "core value" lamalama (label `[ 2024 ]`, judul 40 px, teks kanan, garis tergambar); **B** pindah ke About saja |
| **D54** | Aksara ꦲ | **A★** jadi salah satu bentuk piksel yang muncul di pil/loader (logonya sendiri diputuskan di D56); kotak deteksi merah dihapus; **B** tetap kotak deteksi |
| **D55** | Panel kanan | **A★** kartu `GET IN TOUCH` + kartu yang terbuka di puncak `[ THIS IS ME ( − ) ]` (potret halftone bergerak), menutup saat scroll menjadi `THIS IS ME ( + )`, `DOWNLOAD CV ( + )`, `PORTFOLIO PDF ( + )`, `ASK HARRY ( + )`; **B** tetap Downloads seperti sekarang |
| **D56** | Logo baru (§5.6) | **A★** monogram piksel **HM** di grid 8×8 (dua huruf menyatu, satu "langkah" kotak sebagai ciri); **B** aksara **ꦲ** berpiksel (paling khas, tetapi kurang terbaca bagi orang asing); **C** satu huruf **H** berpiksel + satu kotak lepas (paling sederhana); **D** tetap teks "HM". Pemilik memilih dari pratinjau T19.0b (3–4 varian, dilihat di 16/32/48/200 px, gelap/terang, di pil, dan animasi loader). |

**Catatan D56:** logo **tidak boleh** berupa "LL" atau mirip tanda lamalama; yang ditiru hanya caranya (kotak di grid, satu warna, tanpa teks). Reviewer membandingkan keduanya berdampingan sebelum logo dipakai.

**D57 (dijawab pemilik 2026-12-20): Fase 17 (gambar proyek) dikerjakan bersamaan dengan Fase 19.** Pembagiannya:
- T17.2 (skrip gambar) di gelombang B, **setelah T19.1**, karena warna gambar diambil dari token yang berubah di T19.1. Contoh 2 proyek ditinjau pemilik sebelum T17.3.
- T17.3 (isi gambar semua studi kasus) berjalan per batch ±7 proyek dari gelombang B sampai C, tiap batch ditinjau pemilik. Baris proyek, galeri, dan studi kasus (T19.6–T19.8) dibuat agar tetap rapi tanpa gambar, lalu terisi saat batch masuk.
- T17.4 (Portfolio PDF bergambar) di gelombang C, setelah T17.3 selesai.
- T17.5 (penutupan Fase 17) digabung ke T19.Z: **tidak ada rilis 1.8.0 terpisah**; isi Fase 17 ikut rilis **2.1.0**.
- Gambar sampul T17.3 juga menjadi bahan hero halftone (T19.5) dan strip media.

---

## 5. Spesifikasi v2.1

### 5.1 Token (`src/styles/tokens.css`)
| Token | Gelap (bawaan) | Terang | Catatan |
|---|---|---|---|
| `--bg` | **#1A1C1C** (dari #17191A) | #F3EEE4 (tetap) | |
| `--fg` | **#F9F4EB** (dari #F3EEE4) | #1A1C1C | |
| `--line` | fg 20 % | fg 20 % | garis baris dan tombol (lamalama 0,6 px) |
| `--card` (baru) | #D9D4CB | #1A1C1C | kartu Get in touch, tombol CTA terisi |
| `--loader` (baru) | #000000 | #000000 | layar loader |
| `--placeholder` (baru) | #444444 | #D6D0C4 | blok media sebelum termuat |
| `--accent` | #FF4D2E | #FF4D2E | **D49**: hanya titik jam, piksel loader/transisi, garis progres |
| `--accent-text` | tetap | tetap | hanya bila D49 = B |
Kontras diuji ulang di `tokens-contrast.test.ts`; `:root[data-print]` tidak berubah.

### 5.2 Grid
Utilitas `.ll-container` / kelas Tailwind: desktop 12 kolom, margin 40 px (`2.5rem`), gutter 24 px (`1.5rem`); HP (< 1024 px) 6 kolom, margin 16 px, gutter 10 px. Semua seksi diletakkan pada kolom ini (nama proyek kol 1–2, chip kol 3–4, `( + )` kol 6, strip kol 7–12 + keluar tepi; teks kanan mulai kol 7 atau 9).

### 5.3 Tipografi (`global.css` `@theme`)
| Utilitas | Desktop ≥ 1024 | HP | Gaya |
|---|---|---|---|
| `text-display` (H1 hero, judul halaman) | 72 px / 0,8 | 40 px / 0,8 | 700, KAPITAL, −0,02em |
| `text-display-lg` (judul seksi, judul studi kasus) | 80 px / 0,8 | 40 px / 0,8 | 700, KAPITAL, −0,02em |
| `text-statement-xl` | 48 px / 0,9 | 32 px / 0,9 | 400 |
| `text-statement` (intro, menjorok `text-indent: calc(2 kolom)`) | 40 px / 1,0 | 32 px / 1,0 | 400 |
| `text-statement-sm` | 32 px / 1,0 | 28 px / 1,0 | 400 |
| `text-lead` (paragraf hero, teks kontak) | 20 px / 1,2 | 18 px / 1,2 | 400 |
| `text-title` (nama proyek, item menu) | 20 px / 1,2 | 18 px / 1,2 | 400 |
| `text-body` | 16 px / 1,4 | 16 px / 1,4 | 400, −0,02em |
| `text-label` | 10 px / 18 px | 10 px | mono 500, KAPITAL, −0,02em |
Nilai antara memakai `clamp()` dengan titik 412 → 1440 px. Huruf tebal 800 dihapus dari semua judul.

### 5.4 Komponen dasar
- **`Button.astro`** (baru): varian `outline` (garis `--line` 0,6 px, tinggi 50 px, padding 0 16 px, sudut 4 px), `filled` (latar `--card`, teks gelap), `dark` (latar hitam, untuk `↖ BACK TO WORK`); isi = teks mono + panah ↗ (SVG 7 px, `aria-hidden`). Hover: lapisan latar terisi (`transform: scaleY` dari bawah, 250 ms) + acak teks. Atribut unduhan/statistik diteruskan.
- **`Chip.astro`**: tinggi 22 px, padding 8 px, mono 10 px, latar `#000` (gelap) / fg (terang). Varian `link` dengan ↗.
- **`Label.astro`**: 10 px, kurung `aria-hidden` (sudah ada); opsi `data-scramble`.
- **`Toggle`** EN/ID gaya saklar kecil di bilah info (tetap dua tautan biasa, hanya tampilannya).
- **`MediaFrame.astro`** (baru): bingkai rasio tetap dengan latar `--placeholder`, gambar memudar masuk saat termuat (`opacity` 0 → 1, 400 ms), opsional video `muted loop playsinline` dengan `poster`.

### 5.5 Gerak (motion spec)
Modul baru `src/lib/motion/` (TypeScript, tanpa library kecuali Lenis bila D46 = A), diaktifkan lewat atribut data agar komponen tetap HTML biasa:
| Atribut | Efek | Parameter |
|---|---|---|
| `data-reveal="lines"` | pecah per baris (diukur saat runtime, dihitung ulang saat resize), tiap baris `translateY(100%)` + `clip-path` → 0 | 900 ms, `cubic-bezier(.19,1,.22,1)` (expo-out), jeda 80 ms per baris, saat 15 % elemen masuk layar |
| `data-reveal="fade"` | pudar + naik 16 px | 600 ms, expo-out |
| `data-reveal="draw"` | garis `scaleX(0 → 1)` dari kiri, terikat posisi scroll | sepanjang elemen melintasi 80 % → 40 % tinggi layar |
| `data-scramble` | acak teks mono saat muncul dan saat hover/fokus | 25 ms per frame, karakter `#%&*+=?01()<>/`, terkunci kiri → kanan dalam ±300 ms; lebar dikunci oleh salinan tak terlihat |
| `data-nav-label` | (sudah ada) + acak saat berganti, logo piksel berganti | |
| `data-cursor="Teks"` | label kursor menampilkan teks itu | lihat T19.4 |
| `data-media` | blok abu → pudar masuk | |
Semua: tidak berjalan tanpa JS; `prefers-reduced-motion: reduce` → hanya pudar 150 ms atau langsung tampil; tidak ada teks yang `opacity: 0` sebelum JS memastikan bisa menganimasikannya (kelas `.motion-ready` di `<html>` ditambahkan oleh script awal yang sama dengan tema, hash CSP diperbarui).

### 5.6 Logo (D56)
- **Konstruksi:** grid **8×8** modul persegi (pada 16 px tiap modul tepat 2 px, jadi favicon tetap tajam), tanpa lengkung, tanpa gradasi; satu warna `--fg` (krem di gelap, arang di terang); jarak aman 1 modul di sekeliling. SVG memakai `shape-rendering="crispEdges"`.
- **Satu sumber:** bentuk disimpan sebagai data grid di `src/lib/brand/logo.ts` (mis. `["11000011", …]`). Dari data itu dibuat semua turunan, jadi tidak ada salinan yang bisa berbeda:
  - komponen `Logo.astro` (SVG inline, `aria-hidden`; tautan pil punya `aria-label` "Harry Mardika, beranda");
  - `scripts/generate-brand.ts` (memakai `sharp` yang sudah ada): `public/favicon.svg` (warna ikut `prefers-color-scheme` di dalam SVG), `favicon-32.png`, `apple-touch-icon.png` 180 px (tanda krem di latar `#1A1C1C`), dan ikon untuk `site.webmanifest` bila ada;
  - bingkai awal ikon pil (`src/lib/pixel-icons.ts`) dan bentuk di grid loader (T19.3, T19.4);
  - templat OG (`og-template.astro`): tanda + nama.
- **Logotype (tanda + nama):** "HARRY MARDIKA" Host Grotesk 700 kapital, −0,02em, hanya di footer/bilah info dan OG; pil hanya menampilkan tanda, seperti lamalama.
- **Gerak:** di loader kotak muncul satu per satu dalam urutan acak (±600 ms) membentuk tanda, lalu larut; di pil tanda berubah menjadi ikon per seksi dengan kotak yang berpindah/memudar (±400 ms); saat pil disorot kotak teracak sebentar. Reduced motion: tanda diam.
- **Tidak berubah:** halaman cetak dan PDF CV/Portfolio tetap seperti sekarang (aturan Fase 18), kecuali pemilik meminta logo di PDF (tugas terpisah).
- **Dokumentasi:** bagian "Logo" di `docs/03-design-system.md` (grid, ukuran minimum 16 px, jarak aman, warna, larangan: jangan diputar, diberi gradasi, atau dibuat garis luar).

---

## 6. Tugas Fase 19 (rilis 2.1.0)

Cara kerja mengikuti `AGENTS.md` §2c (D58): rencana dan review oleh Opus; satu manajer Sonnet; pekerja Haiku paralel di worktree sendiri dengan **file yang tidak tumpang tindih**; kunci i18n hanya diubah manajer. Semua di branch `phase/19`, merge ke `main` sekali di T19.Z. Setiap gelombang: `bun run verify`, screenshot desktop/HP × gelap/terang dibuka dan dibandingkan dengan screenshot pengamatan lamalama (lokal), review subagent; `/security-review` untuk perubahan CSP/script awal.

### Gelombang 0
- **T19.0** Tinjauan pemilik atas dokumen ini; jawaban D45–D56 dicatat di PROGRESS; ADR 0025 diubah menjadi *Accepted* (atau disesuaikan). Opsional: pratinjau gerak interaktif (artifact) untuk loader, reveal, acak teks, dan hover sebelum kode ditulis.
- **T19.0b** Desain logo (D56): pratinjau (artifact) berisi 3–4 varian tanda piksel di grid 8×8, masing-masing ditampilkan di 16/32/48/200 px, gelap dan terang, di dalam pil, sebagai favicon di tab browser tiruan, dan animasi bangun di loader; berdampingan dengan tanda lamalama hanya untuk memastikan **tidak mirip**. Pemilik memilih satu (boleh minta revisi); grid terpilih dicatat di PROGRESS.

### Gelombang A (berurutan, fondasi)
- **T19.1** Token, grid, tipografi, font
  - Kriteria: §5.1–5.3 diterapkan; font teks Host Grotesk; Sometype Mono via Fontsource bila D50 = A (alasan di commit); semua judul pakai skala baru (H1 hero 72 px, judul seksi 80 px, nama proyek 20 px); merah sesuai D49; tes kontras diperbarui; `docs/03-design-system.md` diperbarui.
  - File: `tokens.css`, `global.css`, `BaseLayout.astro` (preload font), `package.json`, `tests/unit/tokens-contrast.test.ts`, `docs/03`.
  - Risiko: semua halaman berubah ukuran → banyak screenshot dan e2e selector teks perlu dicek.
- **T19.1b** Logo dan favicon (setelah T19.0b; sebelum gelombang B karena loader dan pil memakainya)
  - Kriteria: §5.6; `Logo.astro` menggantikan teks "HM" di pil; favicon v1 hijau-emas diganti; PNG 32 dan 180 px dibuat skrip; tautan ikon di `BaseLayout.astro`; logotype di bilah info dan OG; unit test grid (8×8, hanya 0/1, tidak ada kotak lepas yang hilang di 16 px) dan e2e (favicon dan apple-touch-icon 200, pil punya nama aksesibel); `docs/03` bagian Logo.
  - File: `src/lib/brand/logo.ts`, `src/components/ui/Logo.astro`, `scripts/generate-brand.ts`, `public/favicon.svg`, `public/favicon-32.png`, `public/apple-touch-icon.png`, `src/layouts/BaseLayout.astro`, `src/components/layout/Header.astro` (hanya tanda), `src/pages/og-template.astro`, `tests/unit/brand.test.ts`, `docs/03`.
  - Risiko: cache favicon browser/Cloudflare lama → nama file baru atau `?v=` pada tautan ikon; purge Cloudflare setelah deploy.
- **T19.2** Inti gerak `src/lib/motion/` + komponen dasar
  - Kriteria: §5.5 (`reveal`, `scramble`, `draw`, `media`), `Button`, `MediaFrame`, `Chip` link; Lenis bila D46 = A (desktop + mouse saja; anchor, skip link, `scroll-padding` dan fokus tetap benar; `data-lenis-prevent` untuk area yang digeser horizontal); `.motion-ready`; unit test untuk pemecah baris dan acak teks (deterministik dengan seed), e2e: tanpa JS semua teks terlihat, reduced motion tanpa animasi.
  - File: `src/lib/motion/*`, `src/components/ui/{Button,MediaFrame,Chip}.astro`, `tests/unit/motion/*`, `tests/e2e/motion.spec.ts`.

### Gelombang B (paralel, setelah A)
- **Pekerja 1 · T19.3 Loader dan transisi halaman**
  - Loader (D45): elemen `#loader` dibuat **oleh JS** (bukan HTML statis, jadi tanpa JS tidak ada); hanya kunjungan pertama per sesi (`sessionStorage`); layar `--loader` dengan persen mono di tengah yang **mengikuti kemajuan nyata** (font siap, gambar hero terdekode, data halftone termuat), minimal 600 ms, maksimal 2,5 s; lalu grid piksel (kanvas, sel 36 px, pola papan catur, bentuk ꦲ/HM di tengah bila D54 = A) larut ±700 ms; Esc/klik melewati; fokus tidak terkunci; `aria-hidden`; konten di bawahnya sudah dirender sehingga LCP tidak tertunda (diverifikasi Lighthouse).
  - Transisi (D47 = A): `@view-transition { navigation: auto }`; `::view-transition-old(root)` dan `-new(root)` memakai `mask-image` pola dither piksel (PNG kecil buatan skrip) yang dianimasikan bertahap (`steps()`), ±500 ms keluar + 500 ms masuk; pil dan panel diberi `view-transition-name` agar diam; reduced motion → tanpa transisi.
  - File: `src/components/layout/Loader.astro` + `loader.ts`, `src/styles/transitions.css`, `public/` atau `src/assets/dither-mask.png`, `scripts/generate-dither-mask.ts`, CSP bila perlu, `tests/e2e/loader.spec.ts`.
- **Pekerja 2 · T19.4 Kerangka: pil, menu, panel, kursor, bilah info**
  - Pil: blur 4 px dengan latar hitam 80 %; logo piksel (SVG grid 6×6 atau kanvas 36 px) dengan bentuk per seksi dari data (`src/lib/pixel-icons.ts`: HM, ꦲ, wajah, hati, panah, amplop; buatan sendiri), berganti dengan animasi piksel; label per seksi dari i18n (D52) dengan acak teks.
  - Menu: pil memanjang ke bawah (tinggi animasi 450 ms expo-out), item 16–20 px huruf biasa, garis tergambar bertahap (60 ms), ikon titik piksel, tombol `filled` "DOWNLOAD CV" dan "LEAVE A MESSAGE" + `outline` "PORTFOLIO PDF"; overlay blur 16 px + gelap 40 %; hamburger → "—"; Esc dan klik overlay menutup; fokus terkunci di menu saat terbuka; semua item menu lama tetap (Projects, About, statistik, CV, EN/ID, tema).
  - Panel (D55): kartu-kartu terpisah 160 px; terbuka di puncak, menutup otomatis setelah scroll 80 px (dan bisa dibuka manual); garis progres pada kartu potret.
  - Label kursor: `div` fixed `aria-hidden`, mengikuti kursor dengan lerp 0,2, muncul di atas elemen `data-cursor`; hanya `(pointer: fine)` dan tanpa reduced motion.
  - Bilah info: posisi kolom seperti §1.7, saklar EN/ID, acak teks saat muncul/hover; di hero menempel di bawah layar dan memudar saat hero lewat.
  - File: `src/components/layout/*`, `src/lib/pixel-icons.ts`, e2e `layout`, `navigation`, `keyboard`.
- **Pekerja 3 · T19.5 Hero halftone dan data media**
  - Skrip build `scripts/generate-halftone.ts` (memakai `sharp` yang sudah terpasang lewat Astro): dari foto pemilik dan gambar proyek membuat peta luminans kecil (mis. 160×100, 8-bit) → `src/assets/halftone/*.bin` atau JSON terkompres; deterministik, dites.
  - Kanvas hero selayar (2D, bukan WebGL): grid titik (sel 6–8 px) yang ukurannya mengikuti luminans; bergantian antar-bingkai tiap ±5 s dengan transisi **scanline/glitch** (pita horizontal bergeser + kuantisasi); **gangguan di sekitar kursor** (titik membesar/menyebar dalam radius 120 px); saat di-scroll keluar, titik di tepi bawah memudar acak (dissolve); hanya berjalan saat terlihat (IntersectionObserver), 30 fps, berhenti untuk reduced motion (gambar diam), tanpa JS = gambar halftone statis (PNG yang dibuat skrip yang sama, `<img>` biasa).
  - Tata letak hero: H1 72 px tiga baris kiri bawah, paragraf 20 px kanan bawah, label `[ … ]`, bilah info di bawah.
  - File: `scripts/generate-halftone.ts`, `src/assets/halftone/*`, `src/components/hero/*`, `src/components/home/hero-dots.ts` (diganti `halftone.ts`), `tests/unit/halftone.test.ts`, `hero.spec.ts`.
- **Pekerja 4 · T17.2, lalu T17.3 per batch** gambar proyek (Fase 17, D57) sesuai `docs/12-v2.md` §D; dimulai setelah T19.1 (token baru). File: `scripts/generate-project-visuals.ts`, template Astro untuk gambar, `content/media/projects/<slug>/*`, frontmatter `images` di studi kasus, tes gambar.

### Gelombang C (paralel, setelah B)
- **Pekerja 1 · T19.6 Beranda**
  - Intro: pernyataan 40 px menjorok 2 kolom + `[ SELECTED WORK ]` kanan bawah, reveal per baris.
  - Baris proyek (komponen bersama `WorkRow.astro`, dipakai juga di Projects): kolom grid §5.2, nama 20 px, chip, `( + )` / `( VIEW + )`, strip `MediaFrame` 120 px yang keluar tepi kanan; klik/Enter = buka di tempat (`<details>` yang ditingkatkan JS dengan animasi tinggi): deskripsi 16 px kanan, `Button` `VIEW CASE ↗` + `GITHUB ↗`/`LIVE ↗` dari isi proyek, galeri horizontal 400 px (`scroll-snap`, bisa digeser, `data-lenis-prevent`); label kursor "VIEW" di atas media.
  - Tombol lengket `ALL WORK ( + )` di tengah bawah selama seksi proyek terlihat.
  - "WHAT I DO." (D51): judul 80 px, chip tautan ke `/projects/?filter=…`, pernyataan 32 px, tiga kolom dari `skills.yaml`, latar halftone redup (dari T19.5); isi teks baru di `content/profile.yaml` (skema + Pages CMS + `docs/04`).
  - Organisasi: baris nama organisasi (teks, bukan logo merek) dengan jarak lebar, marquee pelan, tanpa ✦ merah (D49), label `[ WHERE I'VE WORKED ]`.
  - Journey (D53): baris gaya "core value" dengan garis tergambar.
  - Kind words: kutipan 48 px menjorok, tombol `LEAVE A MESSAGE ↗`.
  - Kontak: judul 80 px dari `contact.title` (mis. "LET'S BUILD SOMETHING."), kartu email (avatar + email, salin), `[ GET IN TOUCH ]`, teks 20 px, tombol `DOWNLOAD CV ↗` `PORTFOLIO PDF ↗`.
  - File: `src/pages/[...locale]/index.astro`, `src/components/home/*`, `src/components/projects/{SelectedProjects,WorkRow}.astro`, `src/components/{journey,contact}/*`, `src/components/messages/Messages.astro`, `content/profile.yaml` (+ skema, `.pages.yml`, `docs/04`), e2e beranda.
- **Pekerja 2 · T19.7 Halaman Projects**
  - Label + H1 72 px di tengah; daftar `WorkRow`; **bilah filter mengambang** di tengah bawah (pil hitam blur, chip kategori, chip aktif terisi krem, `[ n ]`), kotak cari ikut di bilah itu (ikon kaca pembesar membuka input) atau tetap di atas daftar di HP; `?filter=`/`?q=` dan atribut data tetap.
  - File: `src/pages/[...locale]/projects/index.astro`, `src/components/projects/{ProjectFilter,ProjectIndex,ProjectRow}.astro`, `projects.spec.ts`.
- **Pekerja 3 · T19.8 Studi kasus**
  - `↖ BACK TO WORK` (Button `dark`, fixed kiri atas, desktop); judul 80 px; garis; tombol tautan proyek di kanan; deskripsi 16 px kolom kiri; fakta ROLE/YEAR/RESULT/STACK sebagai baris mono kecil; galeri **dua kolom** `MediaFrame` (gap 24 px); isi Markdown dengan judul 32 px; `[ NEXT PROJECT ]` judul 80 px.
  - File: `src/pages/[...locale]/projects/[slug].astro`, `src/components/projects/ProjectFigure.astro`.
- **Pekerja 5 · T17.3 (batch berikutnya) dan T17.4** Portfolio PDF bergambar (D57), setelah semua batch T17.3; file: `src/components/print/PortfolioDocument.astro`, `docs/09-pdf-generation.md`, tes PDF. CV PDF tetap tanpa gambar.
- **Pekerja 4 · T19.9 About dan halaman lain**
  - About: hero potret halftone (dari T19.5) + bilah info; pengalaman/pendidikan/penghargaan sebagai baris "core value" (label, judul 40–72 px kiri, teks kanan, garis tergambar).
  - Statistik, `/cv/`, `/messages/*`, 404: skala baru, `Button`, reveal.
  - File: halaman dan komponen masing-masing.

### Gelombang D (manajer)
- **T19.10** HP dan tablet: §1.15 di semua halaman (412, 768, 1024): pil hampir penuh, panel ke menu, strip/galeri bisa digeser, kolom layanan jadi kartu geser, tombol lengket selebar layar, tidak ada gulir menyamping.
- **T19.11** QA dan performa: axe tanpa pelanggaran di kedua tema; tanpa JS; reduced motion; keyboard penuh (menu, baris yang terbuka, galeri); Lighthouse semua halaman (HP) ≥ 90/95; LCP/CLS; anggaran JS (§3.5) dicatat; uji Firefox (tanpa View Transitions) dan Safari (bila tersedia); `/security-review` (script awal, CSP, loader).
- **T19.Z** Penutupan Fase 19 **dan Fase 17** (AGENTS.md §2a; T17.5 digabung di sini, D57), rilis **2.1.0**: review subagent seluruh fase, screenshot berdampingan dengan lamalama (lokal, tidak di-commit), merge `phase/19` → `main`, deploy, tag `v2.1.0`, cek live, laporan ke pemilik.

### Ringkasan kepemilikan file per gelombang
| Gelombang | Pekerja | File utama (tidak tumpang tindih) |
|---|---|---|
| A | manajer | `tokens.css`, `global.css`, `BaseLayout.astro`, `package.json`, `src/lib/motion/`, `src/components/ui/`, `src/lib/brand/`, `scripts/generate-brand.ts`, `public/favicon*`, `public/apple-touch-icon.png`, `og-template.astro` |
| B | 1 | `layout/Loader*`, `styles/transitions.css`, skrip mask |
| B | 2 | `components/layout/*` (kecuali Loader), `lib/pixel-icons.ts` |
| B | 3 | `components/hero/*`, `components/home/halftone.ts`, skrip halftone, `assets/halftone/` |
| C | 1 | `index.astro`, `components/home/*` (kecuali halftone), `projects/{SelectedProjects,WorkRow}`, `journey/*`, `contact/*`, `messages/Messages.astro`, `profile.yaml` |
| C | 2 | `projects/index.astro`, `projects/{ProjectFilter,ProjectIndex,ProjectRow}` |
| C | 3 | `projects/[slug].astro`, `projects/ProjectFigure.astro` |
| B–C | 4/5 | Fase 17: `scripts/generate-project-visuals.ts`, `content/media/projects/`, frontmatter `images`, `PortfolioDocument.astro`, `docs/09` |
| C | 4 | `about.astro`, `about/*`, `stats*`, `cv.astro`, `messages/*.astro` (halaman), `404.astro` |
| semua | manajer | `src/lib/i18n/ui.ts`, tes bersama, `PROGRESS.md`, `CHANGELOG.md`, `docs/` |

---

## 7. Verifikasi khusus gerak

- **Tes e2e baru** `motion.spec.ts`: (1) tanpa JS: semua judul terlihat, tidak ada `#loader`; (2) reduced motion: tidak ada elemen dengan `transform` animasi, loader tidak muncul, kanvas hero tidak menjalankan rAF; (3) loader muncul sekali per sesi dan hilang ≤ 3 s; (4) teks acak mengembalikan teks asli dan nama aksesibel tidak berubah; (5) baris proyek bisa dibuka dengan Enter/Space dan ditutup lagi; (6) menu: fokus terkunci, Esc menutup.
- **Anggaran** dicek di CI: ukuran JS gzip per halaman dari `dist/` (skrip kecil baru) gagal bila melewati batas §3.5.
- **Perbandingan visual**: untuk setiap gelombang, screenshot kita dan screenshot pengamatan lamalama pada posisi yang sama dibuka berdampingan oleh reviewer (Opus) sebelum gelombang berikutnya.

## 8. Risiko

| Risiko | Penanganan |
|---|---|
| Loader menurunkan skor Lighthouse/LCP | Loader dibuat JS setelah HTML; konten sudah dirender di bawahnya; hanya sekali per sesi; Lighthouse dijalankan dengan sesi baru (kasus terburuk) |
| Smooth scroll mengganggu aksesibilitas (anchor, fokus, keyboard) | Hanya desktop+mouse; anchor/skip link lewat API Lenis; keyboard memakai scroll bawaan; tes e2e |
| View Transitions tidak ada di Firefox | Fallback navigasi biasa (D47 = A disengaja) |
| Kanvas halftone berat di HP | Resolusi grid lebih kecil di HP, 30 fps, berhenti di luar layar, statis untuk reduced motion |
| Situs terasa terlalu "agensi", kurang serius untuk HR | Teks tetap faktual; gerak singkat; teks pil jenaka hanya bila D52 = A |
| Media proyek sedikit | Fase 17 paralel (T17.2–T17.3); baris tanpa media tetap rapi |
| Pekerja Haiku tidak mengirim laporan | Manajer membaca diff tiap pekerja (pengalaman Fase 18) |

## 9. Urutan dan perkiraan
T19.0 + T19.0b (pemilik memilih logo) → A (T19.1, T19.1b, T19.2) → B (T19.3, T19.4, T19.5, T17.2 + batch pertama T17.3) paralel → C (T19.6–T19.9, batch T17.3 berikutnya, T17.4) paralel → D (T19.10, T19.11) → T19.Z. Perkiraan kerja agent: gelombang A ±1 sesi, B ±1–2 sesi, C ±2 sesi, D + penutupan ±1 sesi.
