---
title: Energy & Water Saving Chatbot
---

## Masalah
Pengguna yang ingin menghemat konsumsi energi dan air membutuhkan saran praktis yang akurat untuk ranah rumah tangga maupun industri, tetapi antarmuka LLM umum sering kali menghasilkan jawaban yang terlalu luas atau keluar dari topik.

## Pendekatan
Saya membangun aplikasi Streamlit menggunakan `Gemini 1.5 Flash` yang dikonfigurasi dengan system instruction khusus untuk membatasi jawaban hanya pada topik penghematan energi dan air dalam bahasa Indonesia. Saya mengelola konteks multi-turn menggunakan session state Streamlit, menerapkan fitur pertanyaan acak dari 42 opsi pertanyaan domain, serta menyediakan dukungan kredensial via `.env` lokal, Streamlit secrets, dan Dev Container.

## Hasil
- Mengembangkan antarmuka percakapan multi-turn terfokus untuk efisiensi energi dan air di sektor rumah tangga serta industri.
- Menerapkan batasan domain menggunakan system instruction untuk menolak pertanyaan di luar topik dan memastikan respons dalam bahasa Indonesia.
- Menyediakan fitur saran pertanyaan yang menampilkan 5 pertanyaan acak dari 42 daftar pertanyaan yang tersedia.
- Mengonfigurasi lingkungan pengembang yang mendukung `Python 3.11`, Dev Container, dan Streamlit Community Cloud secrets.
