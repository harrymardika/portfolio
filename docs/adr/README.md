# ADR

| No | Keputusan | Status |
|---|---|---|
| 0001 | [Astro (SSG) dengan Bun dan TypeScript strict](0001-astro-ssg-bun.md) | Accepted |
| 0002 | [Satu sumber konten di `content/` dengan validasi Zod dan teks dwibahasa](0002-single-source-content.md) | Accepted |
| 0003 | [PDF dibuat dengan Playwright dari halaman `/print/*`](0003-pdf-via-playwright.md) | Accepted |
| 0004 | [Analytics dengan Umami self-hosted](0004-umami-analytics.md) | Superseded by 0009 |
| 0005 | [Build di GitHub Actions, image di GHCR, server hanya menarik image](0005-ci-build-ghcr-pull.md) | Accepted |
| 0006 | [Tema visual "F + E" dengan palet Hijau](0006-visual-theme.md) | Superseded by 0018 |
| 0007 | [Three.js vanilla sebagai progressive enhancement](0007-threejs-progressive-enhancement.md) | Accepted |
| 0008 | [i18n: English default di `/`, Bahasa Indonesia di `/id/`](0008-i18n-routing.md) | Accepted |
| 0009 | [Statistik bawaan di situs, tanpa layanan analytics terpisah](0009-built-in-stats.md) | Accepted |
| 0010 | [systemd timer, bukan Watchtower, untuk menarik image baru](0010-update-timer-instead-of-watchtower.md) | Accepted |
| 0011 | [Pages CMS untuk mengedit `content/` dari browser](0011-pages-cms.md) | Accepted |
| 0012 | [HTML di-cache Cloudflare, dihapus otomatis saat deploy](0012-edge-cache-purge-on-deploy.md) | Accepted |
| 0013 | [Draf studi kasus oleh AI sebagai Pull Request](0013-ai-case-study-drafts.md) | Accepted (nama secret diganti ADR 0015, kandidat per proyek ADR 0016, gambar ADR 0028) |
| 0014 | [Chatbot "Tanya Harry": layanan terpisah, pengetahuan dari konten, tanpa penyimpanan](0014-ask-harry-assistant.md) | Accepted (model Gemini dan kuota diganti ADR 0015) |
| 0015 | [Key chatbot dan draf AI terpisah dengan nama sendiri; chatbot memakai Gemini Flash Lite](0015-separate-ai-keys-flash-lite.md) | Accepted |
| 0016 | [Draf studi kasus AI per proyek, bukan per repo](0016-group-aware-drafts.md) | Accepted |
| 0017 | [Formulir kesan & pesan: antrean privat di layanan stats, terbit lewat Pull Request](0017-kind-words-form.md) | Accepted |
| 0018 | [Warna "Giok → Nila": halaman sebagai ruangan bergradasi](0018-giok-nila-room.md) | Superseded oleh 0021 (berlaku sampai rilis 2.0.0) |
| 0019 | ["Satu ruang": satu kanvas 3D di belakang halaman, ditambatkan ke HTML](0019-one-room.md) | Superseded oleh 0021 (penambatan beranda sudah diganti 0020) |
| 0020 | [Beranda "full 3D": ruangan selayar penuh dengan kamera yang bergerak](0020-full-room-camera.md) | Superseded oleh 0021 (berlaku sampai rilis 2.0.0) |
| 0021 | [Versi 2: tampilan ala lamalama.com, ruangan 3D diganti](0021-v2-lamalama.md) | Accepted |
| 0023 | [AI editor untuk kesan & pesan: deteksi bahasa, rapikan metadata, saran, dan tanda di PR](0023-kind-words-ai-editor.md) | Accepted (mengubah langkah terjemahan 0017) |
| 0024 | [Pengetahuan ringkas chatbot: baris pendek untuk studi kasus yang tidak unggulan](0024-compact-knowledge-brief.md) | Accepted (mengubah sebagian 0022) |
| 0022 | [Pengetahuan chatbot: isi studi kasus hanya EN, anggaran 30 ribu token, versi ringkas lebih ramping](0022-knowledge-english-case-studies.md) | Accepted (mengubah sebagian 0014) |
| 0025 | [v2.1: gerak ala lamalama tanpa framework animasi](0025-v2-motion-stack.md) | Accepted (melengkapi 0021; butir loader diubah 0026) |
| 0026 | [v2.2: loader ±6 detik dan efek halftone saat scroll](0026-v2.2-loader-and-scroll.md) | Accepted (mengubah sebagian 0025; loader dan cara hero larut diubah 0027) |
| 0027 | [v2.3: bilah dan hero yang diam di layar, loader ±3,3 detik](0027-v2.3-pinned-screen-and-short-loader.md) | Accepted (mengubah sebagian 0026) |
| 0028 | [Draf studi kasus AI ikut membawa tiga gambar](0028-ai-draft-pictures.md) | Accepted (mengubah sebagian 0013) |

Template: [0000-template.md](0000-template.md)
