# 03 · Design system v2

> **Catatan:** palet "Giok → Nila" (ADR 0018) dan tampilan 3D "satu ruang" **sudah diganti** oleh v2 (ADR 0021, D38–D44). Pratinjau yang disetujui: https://claude.ai/artifact/Hg54NKQQXvVmtDhsiLq5iM · markup acuan: `docs/design/v2-preview/` · spesifikasi lengkap: `docs/12-v2.md` §E2.
>
> Token lama (`--forest`, `--amber`, `--room-*`, dll.) masih ada di `src/styles/tokens.css` **hanya sampai T18.6** menghapusnya. Kode baru **tidak boleh** memakainya.

## 1. Konsep

Halaman arang dan krem yang tegas, dengan satu aksen merah sinyal yang dipakai sebagai hiasan. Huruf besar yang padat untuk judul, label mono kecil untuk penanda, dan ruang kosong yang cukup. Tenang, jelas, dan tidak ramai.

## 2. Token warna

Semua warna memakai token ini. Nilai mentah (hex, `rgba`) hanya boleh ditulis di `src/styles/tokens.css`.

| Token | Gelap (bawaan) | Terang | Dipakai untuk |
|---|---|---|---|
| `--bg` | `#17191A` | `#F3EEE4` | latar halaman |
| `--fg` | `#F3EEE4` | `#17191A` | teks utama, garis tebal |
| `--muted` | `#A9A49B` | `#5C5851` | teks sekunder (≥ 4,5:1) |
| `--line` | `rgba(243,238,228,.16)` | `rgba(23,25,26,.16)` | garis pemisah baris |
| `--dot` | `rgba(243,238,228,.13)` | `rgba(23,25,26,.14)` | pola titik hero |
| `--pill` | `#0E0F10` | `#E6E0D5` | navigasi pil, panel |
| `--panel` / `--panel-fg` | `#D9D4CB` / `#17191A` | `#17191A` / `#F3EEE4` | tombol "Get in touch" |
| `--chip` / `--chip-fg` | `#000000` / `#F3EEE4` | `#17191A` / `#F3EEE4` | chip tag |
| `--accent` | `#FF4D2E` | `#FF4D2E` | **dekorasi saja**: titik jam, ✦ marquee, kotak deteksi, kata "useful." |

Utilitas Tailwind (dipetakan di `src/styles/global.css`):

| Utilitas | Token |
|---|---|
| `bg-bg` | `--bg` |
| `text-fg` | `--fg` |
| `text-muted` | `--muted` |
| `border-line` | `--line` |
| `bg-pill` | `--pill` |
| `bg-panel text-panel-fg` | `--panel` / `--panel-fg` |
| `bg-chip text-chip-fg` | `--chip` / `--chip-fg` |
| `text-accent`, `bg-accent` | `--accent` |

## 3. Aturan warna

- **Hex hanya di `src/styles/tokens.css`.** Dijaga oleh `bun run lint:tokens`; jika gagal, perbaiki kodenya, jangan longgarkan skrip.
- **`--accent` hanya untuk dekorasi.** Jangan pakai untuk teks kecil; kontrasnya tidak cukup.
- **Kontras minimal 4,5:1** untuk teks normal. `tests/unit/tokens-contrast.test.ts` memeriksa kedua tema untuk pasangan: `--fg` dan `--muted` di atas `--bg` dan `--pill`; `--chip-fg` di atas `--chip`; `--panel-fg` di atas `--panel`. Pasangan baru harus ditambahkan ke tes itu.

## 4. Tema

- **Gelap adalah default untuk semua pengunjung.** Tidak mengikuti preferensi OS (D28).
- **Terang** dipilih lewat tombol `ThemeToggle`. Pilihan disimpan di `localStorage` dengan kunci `theme`.
- Skrip kecil di `<head>` pada `BaseLayout` menerapkan tema sebelum halaman tampil, sehingga tidak ada kedip.
- Varian Tailwind `dark:` cocok untuk semua kondisi yang **bukan** `data-theme="light"`.
- **Halaman cetak** (`data-print`, selalu terang, memakai palet lama) **tidak berubah**, supaya CV dan Portfolio PDF tetap sama.

## 5. Tipografi

| Peran | Font | Kelas | Catatan |
|---|---|---|---|
| Display (H1 hero, judul bagian) | **Host Grotesk** (`@fontsource-variable/host-grotesk`, OFL, self-hosted, subset Latin, `wght`) | `font-display` | huruf kapital, berat 800 |
| Label, angka kecil, penanda | **IBM Plex Mono** | `font-mono` | `[ TEKS ]`, chip, metrik |
| Isi (body) | **Plus Jakarta Sans** | `font-sans` | tetap untuk sementara |
| Serif | **Young Serif** | — | hanya halaman cetak dan ruang 3D lama, sampai T18.6 menghapusnya |

Skala ukuran (token di `global.css`, dipetakan ke utilitas):

| Utilitas | Token | Nilai |
|---|---|---|
| `text-display` | `--text-display` | `clamp(4rem, …, 11rem)`, line-height `.84`, tracking `-.035em`, kapital, berat 800 (H1 hero) |
| `text-section` | `--text-section` | `clamp(3.25rem, …, 6.5rem)`, line-height `.84`, tracking `-.035em`, kapital (judul bagian) |
| `text-statement` | `--text-statement` | `clamp(1.875rem, …, 3.25rem)`, line-height `1.05`, huruf biasa (pernyataan besar) |
| `text-label` | `--text-label` | `0.6875rem` (11 px), tracking `.08em`, kapital |

Baris judul dipatah sengaja lewat `<br>` dari teks UI (i18n), **bukan** dari isi. Selalu pakai `font-display: swap` dengan fallback yang sesuai.

## 6. Komponen dasar

- **`Label`** (`src/components/ui/Label.astro`): menampilkan `[ teks ]` dalam mono, kapital, 11 px, tracking `.08em`. Prop `as` default `span`.
- **`Chip`** (`src/components/ui/Chip.astro`): mono 10 px kapital, latar `bg-chip`, teks `text-chip-fg`, sudut siku, padding `5px 8px`.

Kedua komponen **tidak memuat teks sendiri**. Teks datang dari pemanggil: label UI dari `src/lib/i18n/`, isi dari `content/`.

Tombol teks seperti `( + )` dan `( − )` memakai mono. Garis tebal memakai `--fg`.

## 7. Layout & spacing

- Layar HP (412 px): baris dua kolom menumpuk, padding samping 20 px, tidak ada gulir menyamping.
- Navigasi pil tetap di atas dan tidak boleh menutupi isi saat gulir.

## 8. Aksesibilitas

- Target WCAG 2.2 AA.
- **Fokus terlihat** untuk semua elemen interaktif, dengan navigasi keyboard.
- **Target sentuh minimal 44 px** (tombol, tautan, chip yang bisa diklik).
- **Gerakan menghormati `prefers-reduced-motion`**: marquee berhenti, jam tidak berkedip, animasi hero diam.
- **Progressive enhancement:** halaman lengkap dan terbaca tanpa JS atau animasi. Animasi 2D dan 3D hanya tambahan.
- Setiap gambar punya `alt`; kanvas dekoratif diberi `aria-hidden="true"`.
- Teks dan latar wajib lolos kontras (§3).
