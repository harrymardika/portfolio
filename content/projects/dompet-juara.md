---
title: Dompet Juara
summary:
  en: A personal finance PWA that uses ML to analyze spending and give personalized financial advice.
  id: Aplikasi keuangan pribadi (PWA) yang memakai ML untuk menganalisis pengeluaran dan memberi saran keuangan personal.
role: { en: ML Team Lead, id: Ketua Tim ML }
year: 2025
tags: [FastAPI, TensorFlow, React.js, Hapi.js, Supabase, PWA]
metrics:
  - { value: "90%", label: { en: model accuracy, id: akurasi model } }
links:
  repo: https://github.com/dompet-juara
images:
  - src: media/projects/dompet-juara/cover.webp
    alt:
      en: "Abstract picture of three groups of points, standing for types of spending behaviour"
      id: "Gambar abstrak tiga kelompok titik yang melambangkan jenis perilaku pengeluaran"
    kind: cover
  - src: media/projects/dompet-juara/diagram.webp
    alt:
      en: "ML pipeline: income and expense records, data preparation, a TensorFlow classifier of financial behavior, FastAPI serving, and personalized tips"
      id: "Alur ML: catatan pemasukan dan pengeluaran, penyiapan data, klasifikasi perilaku keuangan dengan TensorFlow, penyajian lewat FastAPI, dan saran personal"
    kind: diagram
  - src: media/projects/dompet-juara-dashboard.webp
    alt:
      en: "Dompet Juara's financial dashboard: income, spending, and balance for a chosen period, with charts"
      id: "Dashboard keuangan Dompet Juara: pemasukan, pengeluaran, dan saldo untuk periode yang dipilih, dengan grafik"
    kind: result
featured: false
draft: false
---

## Problem
Recording income and expenses is easy; understanding your spending habits and knowing what to change is not.

## Approach
Capstone project at Coding Camp powered by DBS Foundation, built as a progressive web app with a dashboard, income and expense records, an AI recommender that classifies the user's financial behavior and gives personalized tips, and an AI chat assistant. I led the ML team through the end-to-end pipeline, from data preparation and modeling to evaluation and deployment, and served the model with FastAPI and TensorFlow, integrated with the React.js frontend, the Hapi.js backend, and Supabase.

## Result
- 90% model accuracy.
- A complete app with mobile and desktop designs; code for the frontend, backend, and ML service is on GitHub.
