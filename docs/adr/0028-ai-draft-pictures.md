# 0028 · Draf studi kasus AI ikut membawa tiga gambar

- **Status:** Accepted
- **Tanggal:** 2026-12-25
- **Tugas:** T20.5
- **Mengubah sebagian:** [ADR 0013](0013-ai-case-study-drafts.md) (isi pull request). Bagian lain ADR 0013 dan 0016 tetap berlaku.

## Konteks
Sejak T17.3 setiap studi kasus terbit wajib punya `visuals.yaml` dan tiga gambar. Draf AI tidak membuatnya, sehingga PR draf yang langsung di-merge menggagalkan tes dan menahan Deploy sampai gambarnya dibuat manual.

## Keputusan
- **Pertanyaan kedua ke model**, terpisah dari teks studi kasus, dengan penyedia yang sama. Model hanya memberi kata-kata: motif sampul, label, 3–7 langkah, dan 2–4 hasil. Letak simpul, panah, `source`, batang, dan `alt` disusun oleh kode (`src/lib/drafts/visuals.ts`).
- **Hanya fakta dari README:** model diminta menulis huruf kecil kecuali untuk nama. Setiap angka dan setiap kata berhuruf besar atau berangka (`Redis`, `YOLOv8`), dalam teks Inggris dan Indonesia, harus ada di README yang dibaca model atau metadata repo. Alat yang umum (daftar di kode) juga diperiksa bila ditulis huruf kecil. Kata biasa tidak diperiksa kode; pemilik yang memeriksanya di PR. Batang hanya memakai persentase yang tertulis di README (dengan tanda persen) dan label yang lolos pemeriksaan yang sama. Jawaban yang ditolak dikirim balik satu kali beserta alasannya.
- **Gambar digambar di job yang sama** (`bun run visuals`), dan tes isi serta tes gambar dijalankan sebelum push. Chromium baru dipasang bila memang ada draf.
- **Draf tidak batal karena gambar.** Bila gambar gagal, PR tetap dibuka tanpa gambar dan checklist-nya menyebut langkah manual.

## Alternatif yang dipertimbangkan
- **Satu pertanyaan untuk teks dan gambar:** satu label yang terlalu panjang akan membuang seluruh draf.
- **Model menulis `visuals.yaml` utuh:** letak simpul dan `source` mudah salah, padahal bisa dihitung.
- **Gambar dibuat pemilik:** itulah pekerjaan manual yang ingin dihilangkan.

## Konsekuensi
- Diagram selalu satu alur lurus. Alur bercabang disunting pemilik di `visuals.yaml`.
- Satu draf memakai 2–3 permintaan ke Gemini (kuota gratis 20 per hari, maksimal 2 draf per run). Groq menunggu satu menit sebelum mencoba lagi karena batas token per menit.
