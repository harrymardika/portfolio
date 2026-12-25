# 0025 · v2.1: gerak ala lamalama tanpa framework animasi

- **Status:** Accepted (2026-12-20; pemilik menerima semua usul D45–D56 di [`docs/13-v2-fidelity.md`](../13-v2-fidelity.md) §4)
- **Tanggal:** 2026-12-20
- **Diubah sebagian oleh:** [0026](0026-v2.2-loader-and-scroll.md) (butir 5, usulan)
- **Melengkapi:** [0021](0021-v2-lamalama.md) (bahasa desain lamalama). [0007](0007-threejs-progressive-enhancement.md) tetap berlaku: isi selalu HTML dan lengkap tanpa JS.

## Konteks
Rilis 2.0.0 meniru tata letak statis lamalama.com, tetapi pemilik menilai situs belum terasa sama (2026-12-20): ukuran huruf, loader di awal, efek kursor, dan efek scroll. Pengamatan langsung (`docs/13-v2-fidelity.md` §1) menunjukkan lamalama memakai Lenis (smooth scroll), Swup (transisi halaman tanpa muat ulang), dan kanvas WebGL selayar yang merender semua video sebagai halftone/dither. Menyalin tumpukan itu apa adanya akan menambah puluhan KB JS, mengubah cara semua script kita berjalan (SPA), dan bertentangan dengan anggaran performa serta ADR 0007.

## Keputusan
1. **Gerak ditulis sendiri** dalam modul kecil `src/lib/motion/` (reveal per baris, acak teks mono, garis tergambar, media memudar), diaktifkan lewat atribut data di HTML biasa. Tidak memakai GSAP, Framer Motion, atau Swup.
2. **Satu dependency baru, opsional:** `lenis` (MIT) untuk smooth scroll, hanya di desktop dengan mouse, mati untuk reduced motion dan layar sentuh (D46).
3. **Transisi halaman memakai View Transitions lintas-dokumen** bawaan browser (`@view-transition { navigation: auto; }`) dengan topeng dither piksel. Navigasi tetap muat halaman biasa, jadi script, CSP, statistik, dan chatbot tidak berubah. Browser tanpa dukungan berpindah halaman seperti biasa (D47).
4. **Halftone memakai kanvas 2D**, bukan WebGL. Peta luminans dibuat saat build dari gambar milik pemilik (skrip memakai `sharp` yang sudah terpasang). Tanpa JS dan untuk reduced motion tampil gambar halftone statis.
5. **Loader dibuat oleh JS** dan hanya muncul sekali per sesi. Tanpa JS tidak ada loader. Konten sudah dirender di bawahnya, jadi LCP tidak tertunda (D45).
6. **Anggaran JS:** beranda ≤ 30 KB gzip, halaman lain ≤ 20 KB, dicek di CI.

## Alternatif yang ditolak
- **Swup / Astro `<ClientRouter />`:** efek transisi ada di semua browser, tetapi semua script harus ditulis ulang untuk navigasi SPA (event `astro:page-load`, hash CSP, chatbot, statistik). Risikonya terlalu tinggi untuk efek yang sama.
- **WebGL (three/ogl/regl):** 3D sudah dihapus di D44; halftone 2D cukup untuk grid titik ±160×100 sel.
- **GSAP:** praktis, tetapi ±25 KB gzip untuk efek yang bisa ditulis dalam ±3 KB.

## Konsekuensi
- Firefox tidak mendapat transisi halaman (sampai mendukung View Transitions lintas-dokumen).
- Modul gerak perlu tes unit sendiri (pemecah baris, acak teks deterministik) dan e2e untuk tanpa JS, reduced motion, dan keyboard.
- Bila pemilik memilih D47 = B atau C, butir 3 ADR ini diubah sebelum T19.3 dimulai.
