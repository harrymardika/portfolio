# 03 · Design system v2.1

> **Catatan:** palet "Giok → Nila" (ADR 0018) dan tampilan 3D "satu ruang" **sudah diganti** oleh v2 (ADR 0021, D38–D44), lalu disetel ulang di v2.1 (Fase 19, D49–D50). Spesifikasi: `docs/13-v2-fidelity.md` §5; dasar tata letak: `docs/12-v2.md` §E2 dan markup acuan [`docs/design/v2-preview/`](https://github.com/harrymardika/portfolio/tree/v2.2.0/docs/design/v2-preview) (tag `v2.2.0`). Palet lama hanya dipakai halaman cetak (`:root[data-print]`).

## 1. Konsep

Halaman arang dan krem yang tegas. Judul kapital yang rapat tetapi tidak terlalu besar, teks grotesk biasa, label mono kecil, dan ruang kosong yang cukup. Merah sinyal hampir tidak terlihat. Spesifikasi v2.1: `docs/13-v2-fidelity.md` §5.

## 2. Token warna

Semua warna memakai token ini. Nilai mentah (hex, `rgba`) hanya boleh ditulis di `src/styles/tokens.css`.

| Token | Gelap (bawaan) | Terang | Dipakai untuk |
|---|---|---|---|
| `--bg` | `#1A1C1C` | `#F3EEE4` | latar halaman |
| `--fg` | `#F9F4EB` | `#1A1C1C` | teks utama, garis tebal |
| `--muted` | `#A9A49B` | `#5C5851` | teks sekunder (≥ 4,5:1) |
| `--line` | `--fg` 20% | `--fg` 20% | garis baris dan tombol |
| `--dot` | `--fg` 13% | `--fg` 14% | pola titik di kartu OG dan gambar proyek |
| `--pill` | `#0E0F10` | `#E6E0D5` | navigasi pil, daftar di panel |
| `--card` / `--card-fg` | `#D9D4CB` / `#1A1C1C` | `#1A1C1C` / `#F3EEE4` | kartu "Get in touch", tombol CTA terisi |
| `--chip` / `--chip-fg` | `#000000` / `#F9F4EB` | `#1A1C1C` / `#F9F4EB` | chip tag |
| `--loader` | `#000000` | `#000000` | layar loader |
| `--placeholder` | `#444444` | `#D6D0C4` | blok media sebelum termuat (bukan latar teks) |
| `--accent` | `#FF4D2E` | `#FF4D2E` | **hanya** titik jam, piksel loader/transisi, garis progres (D49) |

Utilitas Tailwind (dipetakan di `src/styles/global.css`): `bg-bg`, `text-fg`, `text-muted`, `border-line`, `bg-pill`, `bg-card text-card-fg`, `bg-chip text-chip-fg`, `bg-loader`, `bg-placeholder`, `bg-accent`.

## 3. Aturan warna

- **Hex hanya di `src/styles/tokens.css`.** Dijaga oleh `bun run lint:tokens`; jika gagal, perbaiki kodenya, jangan longgarkan skrip.
- **Merah (`--accent`) tidak pernah untuk teks, latar, garis bingkai, atau hiasan lain.** Hanya titik jam, piksel loader/transisi, dan garis progres. Pengecualian: gambar proyek (`visuals-template`), yang memakai satu aksen merah sebagai penanda (disetujui pemilik, D60 dan D62). Di tema terang kontrasnya terhadap latar hanya sekitar 2,9:1, jadi jangan pernah membawa informasi sendirian.
- **Kontras minimal 4,5:1** untuk teks normal. `tests/unit/tokens-contrast.test.ts` memeriksa kedua tema: `--fg` dan `--muted` di atas `--bg` dan `--pill`; `--chip-fg` di atas `--chip`; `--card-fg` di atas `--card`; `--bg` di atas `--fg` (tombol terisi). Pasangan baru harus ditambahkan ke tes itu.

## 4. Tema

- **Gelap adalah default untuk semua pengunjung.** Tidak mengikuti preferensi OS (D28).
- **Terang** dipilih lewat tombol `ThemeToggle`. Pilihan disimpan di `localStorage` dengan kunci `theme`.
- Skrip kecil di `<head>` pada `BaseLayout` menerapkan tema sebelum halaman tampil, sehingga tidak ada kedip.
- Varian Tailwind `dark:` cocok untuk semua kondisi yang **bukan** `data-theme="light"`.
- **Halaman cetak** (`data-print`, selalu terang, memakai palet lama) **tidak berubah**, supaya CV dan Portfolio PDF tetap sama.

## 5. Tipografi

| Peran | Font | Kelas |
|---|---|---|
| Judul dan teks | **Host Grotesk** (`@fontsource-variable/host-grotesk`, OFL, self-hosted, subset Latin) | `font-display`, `font-sans` |
| Label, chip, tombol, bilah info | **Sometype Mono** 400/500 (`@fontsource/sometype-mono`, OFL) | `font-mono` |
| Halaman cetak (CV dan Portfolio PDF) | **Plus Jakarta Sans**, **IBM Plex Mono**, **Young Serif** | `--font-print-sans`, `--font-print-mono`, `--font-print-display` |

Komponen cetak **wajib** memakai `var(--font-print-*)`, bukan `--font-sans`/`--font-mono`, supaya PDF tidak berubah saat font layar diganti. `body` cetak juga mempertahankan `line-height: 1.6` tanpa tracking.

Body layar: 16 px, `line-height 1.4`, `letter-spacing -0.02em`.

Skala (token di `global.css`; nilai mengalir dengan `clamp()` dari lebar 412 px ke 1440 px):

| Utilitas | Desktop | HP | Gaya |
|---|---|---|---|
| `text-display` (H1 hero, judul halaman) | 72 px / 0,8 | 40 px | 700, kapital, −0,02em |
| `text-display-lg` (judul seksi, judul studi kasus) | 80 px / 0,8 | 40 px | 700, kapital, −0,02em |
| `text-statement-xl` | 48 px / 0,9 | 32 px | 400 |
| `text-statement` (intro, rata kiri sejak v2.2, D67) | 40 px / 1,0 | 32 px | 400 |
| `text-statement-sm` | 32 px / 1,0 | 28 px | 400 |
| `text-lead` | 20 px / 1,2 | 18 px | 400 |
| `text-title` (nama proyek, judul item) | 20 px / 1,2 | 18 px | 400, huruf biasa |
| `text-body` | 16 px / 1,4 | 16 px | 400, −0,02em |
| `text-label` | 10 px / 18 px | 10 px | mono 500, kapital, −0,02em |

Tidak ada berat 800 pada judul situs. Baris judul dipatah sengaja lewat `<br>` dari teks UI (i18n), **bukan** dari isi.

## 6. Komponen dasar

- **`Label`** (`src/components/ui/Label.astro`): `[ teks ]` dalam mono kapital (`text-label`). Prop `as` default `span`.
- **`Chip`** (`src/components/ui/Chip.astro`): mono kapital, latar `bg-chip`, teks `text-chip-fg`. Dengan `href` menjadi tautan bertanda ↗.
- **`Button`** (`src/components/ui/Button.astro`): kotak 50 px, mono kapital, latar naik dari bawah saat hover/fokus. `variant`: `outline`, `filled`, `dark`; `href` membuatnya tautan; panah ↗ untuk tautan dan ↓ untuk unduhan (`download`), hilang dengan `arrow={false}`; `scramble={false}` bila skrip mengganti teksnya.

Semua komponen ini **tidak memuat teks sendiri**. Teks datang dari pemanggil: label UI dari `src/lib/i18n/`, isi dari `content/`.

Tombol teks seperti `( + )` dan `( − )` memakai mono. Garis tebal memakai `--fg`.

### Logo (D56, D59)

- **Bentuk:** varian B "Tumpuk": H di atas M dalam dua tiang tebal, di grid **8×8** kotak, satu warna, tanpa teks.
- **Satu sumber:** `LOGO_GRID` di `src/lib/brand/logo.ts`. `Logo.astro`, pil, loader, gambar pratinjau, dan ikon semuanya dibuat dari data itu. Setelah mengubahnya jalankan `bun run brand` (membuat `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`; hasilnya di-commit dan dicek `tests/unit/brand.test.ts`).
- **Ukuran:** minimum 16 px, kelipatan 8 px agar tiap kotak tepat di piksel. Jarak aman satu kotak di sekelilingnya (kecuali `favicon.svg`, yang memenuhi bidangnya).
- **Warna:** `--fg` di situs; favicon mengikuti tema browser.
- **Larangan:** jangan diputar, diberi gradasi, dibuat garis luar, atau dihaluskan sudutnya.

### Logo organisasi (D68, D81)

- `OrgLogo` (`src/components/ui/OrgLogo.astro`) menampilkan logo sebagai *mask* berwarna `currentColor`, jadi **satu warna** dan mengikuti tema. Datanya di `content/organizations.yaml`.
- **Tinggi:** marquee 40 px (logo bertulisan) atau 32 px (lambang saja, dengan nama di sampingnya); baris About 32/24 px. Lambang yang rinci memakai tinggi logo bertulisan lewat `tall: true`.
- Logo hanya dari situs resmi pemiliknya, setelah aturannya dibaca, atau berkas dari pemilik situs (`source: owner`). Selain itu nama ditulis sebagai teks. Google melarang warna logonya diubah tanpa izin; pemakaian satu warna adalah keputusan D81. Hasil pemeriksaan: [14 v2.2](14-v2.2-motion-visuals.md) §2.

### Ikon media sosial (T23.3, D89)

`SocialIcon` (`src/components/ui/SocialIcon.astro`) menggambar logo platform dalam `currentColor`, 16 px di Kontak dan 14 px di footer. Bentuknya di `src/lib/social-icons.ts`, disalin dari Simple Icons (CC0). Selalu hiasan (`aria-hidden`) dengan nama platform di sampingnya. Platform baru di `SOCIAL_PLATFORMS` wajib punya ikon (dicek TypeScript dan `tests/unit/social-icons.test.ts`).

### Ikon piksel (T21.0c)

`PixelIcon` memakai grid dari `src/lib/category-icons.ts` (`briefcase`, `people`, `cap`, `paper`, `book`, `trophy`, `badge`, `chip`, `flag`). Selalu hiasan (`aria-hidden`); teks di sebelahnya yang memberi arti.

### Gambar dan latar halftone (v2.2)

- Pembungkus `data-media` membuat gambar muncul bertahap: kotak `bg-placeholder`, titik, lalu utuh. Tanpa JS dan dengan *reduced motion* gambar langsung utuh.
- Latar diam "What I do" memakai `BACKDROP_ALPHA` (gelap 0,26; terang 0,16). Nilainya dijaga tes kontras ≥ 4,5:1 terhadap `--fg`.
- **Layar pertama** (`HeroStage`): gambar titik selayar yang terus bergerak, berganti tiap 3,2 detik, dengan tombol jeda `( II )` yang juga menghentikan marquee. Gambarnya diam di layar dan larut saat digulir. Beranda: nama di kiri bawah. About: judul `text-display` di tengah pada layar lebar, kiri bawah di HP.
- **Bilah info:** satu bilah di dasar layar (lokasi, jam, tautan, bahasa). Tampil di layar pertama dan ujung halaman, hilang di antaranya: garis menyusut ke kiri 0,4 detik, teks terurai 0,3 detik.
- **Layar terakhir beranda:** kontak dan footer mengisi satu layar di desktop.
- **Jejak kursor** (`CursorTrail`): titik 6 px, radius 58 px, padam ±1 detik. Di atas teks memakai `difference` supaya huruf tetap terbaca; di layar pertama titik digambar polos dan tidak masuk ke kotak teks.

### Foto profil (D61)

Website memakai `content/media/profile-web.webp` (latar krem, warna arang/krem), dibuat dari foto asli `profile.jpg` dengan `bun run photo`; wajah tidak diubah. PDF tetap memakai foto asli lewat `photo_print`.
- **Mengganti foto:** timpa `content/media/profile.jpg` (latar polos), jalankan `bun run photo` dan `bun run halftone`, lalu commit hasilnya. Crop dan kontras halftone ada di `src/lib/halftone/sources.ts`.

## 7. Grid, layout, dan spasi

| | < 1024 px | ≥ 1024 px |
|---|---|---|
| Kolom | 6 | 12 |
| Margin halaman | 16 px | 40 px |
| Gutter | 10 px | 24 px |

- `ll-container` memberi margin halaman (lebar penuh, tanpa batas `max-width`); batasi panjang baris teks dengan `max-w-[…ch]`.
- `ll-grid` memberi kolom dan gutter.
- Layar HP (412 px): baris dua kolom menumpuk, tidak ada gulir menyamping.
- Navigasi pil tetap di atas dan tidak boleh menutupi isi saat gulir.

## 8. Aksesibilitas

- Target WCAG 2.2 AA.
- **Fokus terlihat** untuk semua elemen interaktif, dengan navigasi keyboard.
- **Target sentuh minimal 44 px** (tombol, tautan, chip yang bisa diklik).
- **Gerakan menghormati `prefers-reduced-motion`**: marquee berhenti, jam tidak berkedip, animasi hero diam.
- **Progressive enhancement:** halaman lengkap dan terbaca tanpa JS atau animasi. Animasi hanya tambahan.
- Setiap gambar punya `alt`; kanvas dekoratif diberi `aria-hidden="true"`.
- Teks dan latar wajib lolos kontras (§3).
