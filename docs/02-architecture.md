# 02 · Arsitektur

## 1. Gambaran besar

```mermaid
flowchart LR
  subgraph Sumber
    CMS[Pages CMS<br/>.pages.yml] -->|commit ke main| C
    C[content/*.yaml, *.md]
    G[GitHub API<br/>topic: portfolio]
    DR[case-study-drafts.yml<br/>Gemini / Groq] -->|PR ai-draft, merge| C
    G -.->|README| DR
  end
  subgraph Build["Build (GitHub Actions deploy.yml, Docker)"]
    F[scripts/fetch-github.ts] --> J[src/data/generated/github.json]
    C --> V[Zod schema<br/>src/content.config.ts]
    J --> V
    V --> A[Astro SSG<br/>halaman EN + ID]
    A --> P[generate-pdf · generate-og<br/>Playwright]
    A --> SM[generate-sitemap · generate-csp]
  end
  G --> F
  A & P & SM --> I[(Image Docker<br/>Caddy + file statis)]
  I -->|push| R[GHCR]
  R -->|pull, timer 10 menit<br/>update.sh| S[Home server]
  S -.->|purge cache saat image web berubah| CF
  S -->|Cloudflare Tunnel| CF[Cloudflare<br/>cache HTML 7 hari] --> U((Pengunjung))
  U -.->|beacon /api/stats| ST[stats<br/>Bun + SQLite]
```

Prinsip utama:
1. **Statis terlebih dahulu.** Semua halaman di-render saat build dan disajikan Caddy. Proses aplikasi di runtime hanya dua layanan kecil: statistik + antrean kesan & pesan (`services/stats/`, ADR 0009, 0017) dan chatbot (`services/assistant/`, ADR 0014); jika keduanya mati, situs tetap utuh. Ini cepat, aman, dan cocok dengan cache CDN.
2. **Satu sumber data.** `content/` adalah satu-satunya tempat isi. Web, CV, dan Portfolio membaca data yang sama.
3. **Validasi saat build.** Data salah berarti build gagal, sehingga tidak pernah sampai ke production.
4. **Tanpa 3D (v2, D44).** HTML statis sudah lengkap; gerak di klien hanya tambahan: kanvas 2D halftone di hero, loader, dan `src/lib/motion/` (ADR 0025).

## 2. Tech stack

| Lapisan | Pilihan | Alasan (ADR) |
|---|---|---|
| Framework | Astro (SSG), TypeScript strict | 0001 |
| Runtime & package manager | Bun | 0001 |
| Styling | Tailwind CSS + CSS custom properties (tokens) | 0006 |
| Animasi | CSS; kanvas 2D kecil di hero (tanpa Three.js sejak v2) | 0021 |
| Validasi data | Zod (Astro Content Layer) | 0002 |
| i18n | Routing bawaan Astro, `en` default | 0008 |
| PDF | Playwright mencetak halaman `/print/*` | 0003 |
| Statistik | Service kecil Bun + SQLite di domain yang sama | 0009 |
| Server web | Caddy (dalam image) | 0005 |
| CI/CD | GitHub Actions → GHCR → systemd timer (`docker compose pull`) | 0005, 0010 |
| Tes | `bun test` (unit), Playwright (e2e), axe (a11y) | – |
| Lint/format | ESLint + Prettier (dengan plugin Astro) | – |

Versi dikunci di `package.json`/`bun.lock`. Saat T1.1: Astro 7.3.5, TypeScript 6.0.3 (TS 7 belum didukung `@astrojs/check`), Node ≥ 22.12, Bun 1.3.

## 3. Lapisan dan arah dependensi

```
content/ (data)          ← tidak bergantung pada apa pun
   ↓
src/content.config.ts    ← skema Zod; satu-satunya yang tahu bentuk mentah data
   ↓
src/lib/**               ← logika murni (tanpa DOM, tanpa Astro API jika bisa), mudah dites
   ↓
src/components/**        ← presentasi (.astro), menerima data lewat props
   ↓
src/pages/**             ← komposisi: mengambil data via lib, merangkai komponen

```

Aturan:
- Panah hanya boleh ke bawah. `lib` tidak boleh mengimpor `components`; `components` tidak boleh mengimpor `pages`.
- Komponen tidak memanggil `getCollection` atau `queries` sendiri. **Halaman** mengambil data lewat `@/lib/content/queries` lalu meneruskannya lewat props (contoh: halaman → `PageLayout profile={…}` → `Footer`).
- Menu utama hanya berisi halaman yang sudah ada. Saat membuat halaman baru, tambahkan item ke `NAV_ITEMS` di `src/lib/navigation.ts` dan kunci labelnya di kamus UI.
- Helper murni diimpor dari `@/lib/content` (aman untuk unit test). `@/lib/content/queries` memakai `astro:content`, jadi **tidak** boleh diimpor oleh unit test atau oleh helper murni.
- **Astro mengembalikan entri collection terurut berdasarkan `id`, bukan urutan file.** Collection yang urutannya bermakna (journey, skills) memakai `parseYamlList(..., { withPosition: true })` lalu diurutkan dengan `position` di `queries.ts`.
- Fungsi yang bergantung pada waktu (mis. sertifikat kedaluwarsa) menerima `now: Date` sebagai parameter agar hasil build dan tes dapat direproduksi.

## 4. Struktur folder

```
.
├── content/                     # SUMBER DATA (lihat docs/04-content-guide.md)
│   ├── profile.yaml
│   ├── experience.yaml
│   ├── education.yaml
│   ├── awards.yaml
│   ├── trainings.yaml
│   ├── certifications.yaml
│   ├── skills.yaml
│   ├── journey.yaml
│   ├── cv-variants.yaml         # varian CV per posisi (Fase 10): memilih & mengurutkan isi, proyek pilihan (T16.5)
│   ├── messages.yaml            # kesan & pesan dari orang lain (T9.4); yang dari formulir masuk lewat PR (ADR 0017)
│   ├── github.yaml              # repo GitHub yang ditampilkan (include, topic, exclude)
│   ├── projects/*.md            # studi kasus; projects/id/*.md = body bahasa Indonesia (T9.3)
│   └── media/                   # foto & gambar yang dipakai konten
├── src/
│   ├── content.config.ts        # mendaftarkan collection + loader (skema diimpor dari lib/content/schemas)
│   ├── lib/
│   │   ├── content/             # schemas/ (Zod, murni), yaml.ts (parser), helper murni (localize, localizeNumber,
│   │   │                        #   cv-variants, …), queries (astro:content)
│   │   ├── navigation.ts        # NAV_ITEMS (menu utama) dan label platform sosial
│   │   ├── site.ts, downloads.ts # URL situs; nama file dan path unduhan PDF (CV umum, varian, Portfolio)
│   │   ├── theme.ts             # logika tema terang/gelap
│   │   ├── category-icon-names.ts, category-icons.ts # ikon piksel per kategori (dipakai skema dan PixelIcon)
│   │   ├── social-icons.ts      # logo platform media sosial sebagai path SVG (dipakai SocialIcon)
│   │   ├── i18n/                # locales.ts, ui.ts (kamus), format.ts (fill), routing.ts (path per bahasa)
│   │   ├── github/              # schemas, select (murni), client (REST, retry), sync (I/O diinjeksi)
│   │   ├── stats/               # events (skema payload), privacy, beacon, summary (format laporan)
│   │   ├── security/            # csp.ts: hash script inline → header CSP
│   │   ├── seo/                 # og (nama gambar pratinjau), sitemap/robots, json-ld, html (baca HTML build) (murni); person.ts (khusus Astro)
│   │   ├── ai/                  # penyedia model bersama (Gemini, Groq): dipakai draf AI dan chatbot (ADR 0013, 0014, 0015)
│   │   ├── drafts/              # draf studi kasus AI: candidates, prompt, schema (pengaman), visuals (gambar), markdown, providers, run
│   │   ├── motion/              # gerak (ADR 0025): reveal, draw, scramble, media, smooth-scroll (Lenis); dipasang BaseLayout, lewat atribut data-*
│   │   ├── loader/              # loader pembuka (sekali per sesi): waktu, grid piksel, larut
│   │   ├── halftone/            # mesin kanvas halftone (createPlayer), gerak gambar (pose), tepi larut (front), latar diam (backdrop), sumber gambar
│   │   ├── cursor/              # label (data-cursor) dan jejak titik (trail) yang mengikuti kursor
│   │   ├── visuals/             # gambar proyek (T17.2): schema visuals.yaml, load, layout diagram, scale grafik, random ber-seed
│   │   └── assistant/           # chatbot (ADR 0014): knowledge (skema), sections + project-sections + text (konten → teks),
│   │                            #   budget (token, versi ringkas, cek path, PHONE_PATTERN), ask (permintaan, prompt,
│   │                            #   pemeriksa jawaban), limits (batas pemakaian), chat (sisi browser: obrolan per tab,
│   │                            #   body permintaan, membaca jawaban), eval (penilai uji T11.5); tanpa API Node
│   ├── components/
│   │   ├── layout/              # Header (pil), InfoBar, TopPanel (panel kanan), CursorLabel, LangSwitch, ThemeToggle, MobileMenu, SkipLink, StatsBeacon
│   │   ├── ui/                  # Button, Chip, Label, Logo, OrgLogo (logo organisasi), PixelIcon, RichText, SocialIcon (generik, tanpa domain)
│   │   ├── visuals/             # Frame, Cover (+ motifs/), Diagram, Result: SVG gambar proyek, hanya untuk visuals-template
│   │   ├── home/                  # bagian beranda v2 (T18.3), termasuk Backdrop (latar halftone): urutan bagian di 12-v2.md §E2
│   │   ├── hero/                  # HeroStage.astro + hero.ts (layar pertama halftone, dipakai beranda dan About), Hero.astro, HeroToggle, HalftoneImage.astro (gambar diam: hero, panel, wide)
│   │   ├── journey/             # Journey.astro (timeline HTML), MilestoneVisual (gambar/ikon), MilestoneDetail (dialog)
│   │   ├── projects/            # WorkRow (baris proyek yang membuka, dipakai bersama), ProjectIndex (/projects/), ProjectFigure (gambar),
│   │   │                        #   ProjectFilter (cari + bidang), SelectedProjects (beranda)
│   │   ├── about/               # AboutSection, TimelineItem, CoreRow, WorkStrip
│   │   ├── messages/            # Messages (kesan & pesan di beranda + ajakan, T9.4), MessageForm (formulir, T12.2),
│   │   │                        #   MessageReview (antrean privat pemilik, T12.3)
│   │   ├── assistant/           # AskWidget (chatbot di sudut, T11.4) + ask-panel.ts (dimuat saat diklik)
│   │   ├── contact/             # Contact (bagian kontak beranda)
│   │   ├── stats/               # SiteStats, ServerStatus (halaman /stats/)
│   │   └── print/               # CvDocument, CvEntry, PortfolioDocument
│   ├── layouts/                 # BaseLayout (dokumen, head, SEO, hreflang, tema) · PageLayout (skip link, header, main, footer)
│   │                            #   · PrintLayout (halaman cetak PDF)
│   ├── pages/
│   │   ├── [...locale]/         # SATU file per halaman untuk semua bahasa (lihat §7)
│   │   │   ├── index.astro, about.astro, stats.astro
│   │   │   ├── projects/index.astro, projects/[slug].astro
│   │   │   ├── messages/index.astro (formulir), messages/sent.astro, messages/not-sent.astro (noindex),
│   │   │   │   messages/review.astro (tinjau privat ber-token, noindex, tanpa statistik)
│   │   │   └── print/cv.astro, print/cv/[variant].astro, print/portfolio.astro; cv.astro (daftar CV per posisi)
│   │   ├── 404.astro, robots.txt.ts, assistant-knowledge.json.ts (sumber pengetahuan chatbot, hanya saat build)
│   │   ├── og-template.astro    # templat gambar pratinjau (dipotret saat build)
│   │   └── visuals-template/    # templat gambar proyek; hanya ada saat `bun run visuals` (VISUALS_TEMPLATE=1)
│   ├── styles/                  # tokens.css, global.css, motion.css, loader.css, transitions.css
│   └── data/generated/          # output script build (di-gitignore)
├── services/stats/              # service statistik (Bun + bun:sqlite): store, handler, server; juga antrean kesan & pesan
│                                #   (messages, messages-store: messages.sqlite terpisah, token, ADR 0017)
├── services/assistant/          # chatbot "Tanya Harry" (Bun, tanpa penyimpanan): handler (POST /api/ask, health),
│                                #   routes (penyedia + pengetahuan, dipakai juga uji), server
├── scripts/                     # fetch-github, generate-pdf, generate-og, generate-project-visuals (gambar studi kasus, hasilnya di-commit; T17.2), generate-sitemap, generate-knowledge, generate-csp, precompress,
│                                #   serve-build, lighthouse-summary, draft-case-studies, stats-report, check-tokens,
│                                #   assistant-eval (uji chatbot T11.5); kind-words (PR + notifikasi kesan & pesan, T12.4);
│                                #   generate-logos dan capture-screens (manual, hasilnya di-commit; T21.6, T21.10);
│                                #   lib/static-server.ts (server build untuk Chromium), lib/pdf-preview.ts (gambar halaman 1 PDF), lib/compression.ts
├── tests/
│   ├── unit/                    # cermin struktur src/lib
│   ├── e2e/                     # Playwright: halaman, i18n, unduhan, a11y (axe), SEO, deployment
│   └── eval/                    # assistant-cases.yaml: pertanyaan uji chatbot dengan model sungguhan (T11.5)
├── docker/                      # Dockerfile, Caddyfile, compose.yml, compose.dev.yml, deploy/ (timer, update, backup)
├── .pages.yml                   # editor browser Pages CMS untuk content/ (ADR 0011)
└── .github/workflows/           # ci.yml, deploy.yml, case-study-drafts.yml, kind-words.yml, assistant-eval.yml (§5)
```

## 5. Alur build

```
bun run build
  1. scripts/fetch-github.ts     → src/data/generated/github.json
                                   REST API, token opsional; repo dipilih lewat content/github.yaml;
                                   cache < 1 jam dipakai ulang; gagal → cache terakhir → daftar kosong;
                                   e2e terisolasi: GITHUB_FIXTURE=tests/fixtures/github.json,
                                   GITHUB_CACHE=…/github.e2e.json, output dist-e2e/ (tidak menyentuh dist/)
  2. astro build                 → dist/  (validasi Zod terjadi di sini)
  3. scripts/generate-pdf.ts     → <outDir>/downloads/*.pdf + downloads/previews/*.webp (halaman 1, T21.9) + downloads/cv/*.pdf (varian CV, didaftar di /cv/) (Bun.serve + Chromium, cetak /print/*; anggaran ukuran)
  4. scripts/generate-og.ts      → <outDir>/og/*.jpg (template /og-template/ + Chromium, 1200×630, ≤ 150 KB)
  5. scripts/generate-sitemap.ts → <outDir>/sitemap.xml (dari canonical + hreflang tiap halaman; noindex dilewati)
  6. scripts/generate-knowledge.ts → build-meta/knowledge.json (lengkap, EN+ID; isi studi kasus EN, ADR 0022) + knowledge-compact.json (EN, ≤ 5 ribu token)
                                   untuk chatbot (ADR 0014): dari endpoint build /assistant-knowledge.json (query yang sama
                                   dengan halaman), path dicek terhadap output, gagal jika tautan mati, nomor HP, atau melebihi
                                   anggaran token; endpoint dihapus dari output
  7. scripts/generate-csp.ts     → build-meta/csp.caddy (hash setiap script inline; gagal jika ada font data:)
  Hanya di Docker: scripts/precompress.ts → salinan .br/.gz di samping file teks (docs/07 §4)
  BUILD_OUT_DIR mengganti folder output (Astro dan skrip PDF membaca variabel yang sama)
```

**Workflow GitHub Actions** (detail: [07 Deployment](07-deployment.md), [10 Operasional](10-operations.md)):

| Workflow | Pemicu | Isi |
|---|---|---|
| `ci.yml` (*CI*) | Pull request; dipanggil `deploy.yml` | `bun run verify` (check → unit → e2e), Lighthouse CI + ringkasan anotasi |
| `deploy.yml` (*Deploy*) | Push ke `main`, jadwal `17 */6 * * *` (UTC), manual | `ci.yml` → build image `web` + `stats` → push ke GHCR (`latest`, `sha-<commit>`) |
| `kind-words.yml` (*Kind words*) | Tiap jam (`publish`) dan 08.07 WIB (`notify`), manual | Pesan yang disetujui → AI editor (bahasa tulisan, metadata dirapikan, terjemahan, saran, tanda; ADR 0023) → satu PR antrean berisi tabel laporan (`kind-words/queue`) → dihapus dari server; jumlah pesan menunggu → issue (email GitHub), tanpa isi pesan (T12.4, ADR 0017) |
| `assistant-eval.yml` (*Assistant eval*) | Manual saja | Build + ±30 pertanyaan uji ke chatbot dengan model sungguhan → laporan di ringkasan run (T11.5, `docs/assistant-eval.md`) |
| `case-study-drafts.yml` (*Case study drafts*) | Jadwal `41 2,14 * * *` (UTC, dua kali sehari), manual | `bun run drafts`: draf studi kasus AI dan tiga gambarnya → satu PR per proyek, grup repo = satu proyek (ADR 0013, 0016, 0028) |

**Sesudah image tayang di GHCR** (server, `docker/deploy/`): `portfolio-update.timer` (2 menit setelah boot, lalu tiap 10 menit) → `update.sh`: `docker compose pull` → `up -d --wait` → jika image `web` berubah, hapus cache Cloudflare untuk hostname situs (ADR 0010, 0012). Dari commit sampai tayang ±20 menit.

## 6. Beranda v2 tanpa 3D

Sejak v2 (ADR 0021, D44) situs tidak memakai 3D: Three.js, `src/scenes/`, dan `src/components/room/` sudah dihapus (T18.7). Tidak ada WebGL, tidak ada skrip keputusan di `<head>`, dan tidak ada atribut `data-room*` atau `--room-*`.

- **Beranda** (`src/pages/[...locale]/index.astro`) disusun dari bagian-bagian di `src/components/home/`, lalu komponen per fitur (`hero/`, `journey/`, `projects/SelectedProjects.astro`, `messages/Messages.astro`, `contact/`). Urutan dan isi bagian: [12 v2](12-v2.md) §E2. Isi dan teks tetap dari `content/` dan `src/lib/i18n/`.
- **Hero halftone** (`src/lib/halftone/`): kanvas 2D selayar yang mulai setelah `load`, diam di layar (`position: fixed`), dan larut mengikuti tepi bawah hero saat digulir (ADR 0027). `HeroStage` tidak boleh menjadi *stacking context*. Latar diam "What I do" (`home/Backdrop.astro`, `backdrop.ts`) memakai tepi larut yang sama (`front.ts`). *Reduced motion* dan tanpa JS memakai gambar diam. Peta dan gambar di `src/assets/halftone/` dibuat `bun run halftone`.
- **Gerak gambar dan kursor (v2.2):** `halftone/pose.ts` menggeser, memperbesar, dan menerangi gambar di bawah grid titik yang tetap; kanvas digambar 30 fps selama hero terlihat dan berhenti saat dijeda atau di luar layar. `lib/cursor/trail.ts` (kanvas di `layout/CursorTrail.astro`) menyalakan titik di belakang kursor di semua halaman, dan hanya meminta frame selama masih ada titik yang menyala.
- **Loader** (`src/lib/loader/`): diputuskan skrip kecil di `BaseLayout.astro` sebelum halaman tampil, sekali per sesi, ±3,3 detik dan maksimal 3,8 (ADR 0027); semua waktunya di `config.ts`. Elemen `data-loader-wait` ditunggu sampai mendapat `data-loader-ready`; `document` mengirim `loader:done`.
- **Bilah info** (`layout/InfoBar.astro`, `src/lib/motion/info-bar.ts`): baris terakhir footer yang oleh JS dibuat diam di dasar layar. `data-bar` di footer: `shown`, `leaving`, atau `hidden`. Tingginya `--bar` di `global.css`.
- **Transisi halaman** (`src/styles/transitions.css`): View Transitions antar dokumen. `html[data-vt]` hanya ada selama transisi, agar efek blur pil tidak hilang.
- **Label kursor** (`src/lib/cursor/`): beri `data-cursor="Teks"` pada elemen mana pun.
- **Halaman tetap utuh tanpa JS**: judul, isi, dan tautan sudah ada di HTML statis. Tidak ada modul yang harus dimuat agar halaman terbaca.
- **Layout** dipakai bersama lewat `PageLayout` → `BaseLayout` (`src/layouts/`). Props hanya `locale`, `title`, `description`, `noindex`, `linkAlternates`, `forceTheme`, `track`, `jsonLd`, `navLabel`, dan `profile`. Tema disimpan di `localStorage` dan diterapkan sebelum first paint lewat skrip inline kecil di `BaseLayout`; skrip ini masuk ke CSP lewat hash (`scripts/generate-csp.ts`).


## 7. i18n

- Locale: `en` (default, tanpa prefix) dan `id` (`/id/`). Konstanta di `src/lib/i18n/locales.ts`.
- **Pola halaman:** setiap halaman ada di `src/pages/[...locale]/` dan memakai `export const getStaticPaths = localeStaticPaths;`. Parameter `locale` kosong menghasilkan halaman EN tanpa prefix, `id` menghasilkan `/id/…`. Locale masuk lewat `Astro.props.locale`. Halaman dengan parameter lain (mis. `[slug]`) menggabungkan `localeStaticPaths()` dengan daftar slug.
- **URL:** jangan menulis path manual. Gunakan `localizePath(path, locale)` dan `alternates(pathname)` dari `@/lib/i18n` (semua path diakhiri `/`).
- `BaseLayout` otomatis menulis `<html lang>`, canonical, dan `hreflang` (`en`, `id`, `x-default`).
- Teks konten memakai tipe `LocalizedText = { en: string; id?: string }`. Helper `localize(text, locale)` mengembalikan `id` jika ada, jika tidak `en`.
- Angka yang ditulis sekali untuk dua bahasa (`value` di `stats`/`metrics`, `gpa`) ditulis gaya Inggris dan ditampilkan lewat `localizeNumber(value, locale)`: `92.5%` → `92,5%` di halaman dan PDF Indonesia (D16, T9.5).
- Body studi kasus bahasa Indonesia ada di `content/projects/id/<slug>.md`; bila belum ada, halaman `id` memakai body Inggris dengan catatan (T9.3).
- Teks UI ada di `src/lib/i18n/ui.ts` sebagai kamus bertipe, sehingga kunci yang hilang menjadi error TypeScript.

## 8. Keamanan

- Tidak ada secret di klien. `GITHUB_TOKEN` hanya dipakai saat build.
- Header keamanan diatur di `docker/Caddyfile` (CSP ketat, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Tidak ada script pihak ketiga. Statistik memakai endpoint di domain sendiri (`/api/stats/*`).
