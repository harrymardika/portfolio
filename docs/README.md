# Dokumentasi

**Mulai dari mana?** Pemilik yang ingin mengubah isi: [04](04-content-guide.md). Menjalankan dan merawat situs: [10](10-operations.md). Developer/AI agent: [`AGENTS.md`](../AGENTS.md), lalu [`PROGRESS.md`](../PROGRESS.md); dokumen lain sesuai tugas (`AGENTS.md` §1).

| No | Dokumen | Isi |
|---|---|---|
| 01 | [SRS](01-srs.md) | Kebutuhan fungsional dan non-fungsional (versi terbaru dari PDF awal) |
| 02 | [Arsitektur](02-architecture.md) | Stack, struktur folder, batas modul, alur data, pipeline build |
| 03 | [Design system](03-design-system.md) | Tema F + E Hijau: token warna, tipografi, komponen, aturan 3D |
| 04 | [Panduan konten](04-content-guide.md) | Cara mengubah isi website; skema data `content/` |
| 05 | [Standar kode](05-coding-standards.md) | Prinsip, konvensi, testing, Git, Definition of Done |
| 06 | [Alur pengembangan](06-development-workflow.md) | Setup lokal, perintah, alur kerja dengan AI agent |
| 07 | [Deployment](07-deployment.md) | Docker, CI/CD, GHCR, Cloudflare Tunnel, cache |
| 08 | [Statistik](08-analytics.md) | Statistik bawaan di situs, event, privasi, link pelacak lamaran |
| 09 | [PDF generation](09-pdf-generation.md) | CV & Portfolio otomatis |
| 10 | [Operasional](10-operations.md) | Untuk pemilik: akun & secret, pekerjaan rutin, perawatan, mengatasi masalah, pemulihan |
| 11 | [Rencana lanjutan](11-roadmap.md) | Fase 9–14 (Fase 15 dibatalkan): personal branding, CV per posisi, chatbot, kesan & pesan, tampilan baru Giok → Nila, "satu ruang" 3D, beranda full 3D, daftar fitur yang wajib tetap ada; keputusan D8–D22 |
| 12 | [Versi 2](12-v2.md) | Fase 16–18: perbaikan deploy dan Kind words, PIMNAS, tracker GitHub Issues, AI editor Kind words, gambar proyek, redesain ala lamalama.com (ADR 0021); keputusan D23–D30 |
| — | [Arsip log sesi](progress-archive.md) | Log sesi lama dari `PROGRESS.md`; dibaca hanya bila butuh riwayat |
| — | [ADR](adr/) | Catatan keputusan arsitektur |
| — | [Prototipe tema](https://github.com/harrymardika/portfolio/blob/v2.2.0/docs/design/theme-prototypes.html) | Buka di browser. Tema terpilih: bagian **F + E**, warna **Hijau** |

Proses mengubah keputusan: buat ADR baru dari [`adr/0000-template.md`](adr/0000-template.md), lalu ubah status ADR lama menjadi `Superseded by NNNN`.
