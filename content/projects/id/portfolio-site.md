---
title: Bilingual portfolio platform
---

## Masalah
Saya ingin portfolio yang selalu terbarui tanpa kerja manual: satu tempat untuk mengedit, CV dan PDF portfolio yang tidak pernah berbeda dari website, proyek GitHub yang muncul dengan sendirinya, dan statistik pengunjung tanpa pelacak pihak ketiga.

## Pendekatan
- **Satu sumber data.** Semua isi disimpan dalam file YAML dan Markdown yang diperiksa skema Zod. Website (Astro, dalam bahasa Inggris dan Indonesia) dan kedua PDF (dicetak oleh Playwright) dibuat dari file tersebut, sehingga data yang salah menggagalkan build alih-alih sampai ke pengunjung.
- **Build di CI.** GitHub Actions menjalankan type check, unit test, end-to-end test di desktop dan mobile, serta batas skor Lighthouse, lalu menerbitkan image Docker. File teks dikompresi saat build, sehingga tidak ada yang dikompresi saat halaman diminta.
- **Header keamanan ketat.** Setiap build membuat content security policy dengan hash untuk setiap inline script.
- **Mudah diperbarui.** Perubahan dari browser lewat Pages CMS menjadi commit yang melewati pemeriksaan yang sama. Memberi topic `portfolio` pada repository GitHub akan menambahkannya ke situs, dan job yang berjalan dua kali sehari meminta Gemini (dengan Groq sebagai cadangan) menulis draf studi kasusnya dari README sebagai pull request. Jawaban model diperlakukan sebagai data yang tidak tepercaya, dan angka utama yang tidak tertulis di README dibuang.
- **Gerak sebagai tambahan.** Hero halftone, transisi halaman, dan efek scroll adalah modul kecil buatan saya sendiri. Setiap halaman tetap lengkap tanpa JavaScript, dan tenang bila pengunjung meminta gerak dikurangi.
- **Statistik sendiri.** Layanan kecil berbasis Bun dan SQLite menghitung kunjungan dan unduhan tanpa cookie dan tanpa menyimpan alamat IP.

## Hasil
- Skor performa Lighthouse minimal 90, serta aksesibilitas, best practices, dan SEO minimal 95, di tujuh halaman utama, diperiksa sebelum setiap deploy.
- Nilai A+ di Mozilla HTTP Observatory.
- Perubahan yang disimpan tayang dalam sekitar 20 menit.
