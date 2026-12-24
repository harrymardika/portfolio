---
title: BCA stock price prediction
summary:
  en: An LSTM model trained on 20 years of BBCA.JK prices to forecast the next 30 days.
  id: Model LSTM yang dilatih dengan 20 tahun data harga BBCA.JK untuk memprediksi 30 hari ke depan.
role: { en: ML Engineer, id: ML Engineer }
year: 2024
tags: [LSTM, Time Series, TensorFlow, KerasTuner, PyTorch, Optuna]
metrics:
  - { value: "0.0052", label: { en: "training RMSE (validation 0.0186)", id: "RMSE latih (validasi 0,0186)" } }
links:
  repo: https://github.com/harrymardika/BCA-Stock-Forecasting
images:
  - src: media/projects/bca-stock-lstm/cover.webp
    alt:
      en: "Abstract price line made of pixel columns, continuing as a dashed forecast; a drawing, not real prices"
      id: "Garis harga abstrak dari kolom piksel yang berlanjut sebagai prakiraan putus-putus; ilustrasi, bukan harga asli"
    kind: cover
  - src: media/projects/bca-stock-lstm/diagram.webp
    alt:
      en: "Pipeline: 20 years of BBCA.JK prices go to two LSTM models, TensorFlow with KerasTuner and PyTorch with Optuna, to forecast the next 30 days"
      id: "Alur: data harga BBCA.JK 20 tahun masuk ke dua model LSTM, TensorFlow dengan KerasTuner dan PyTorch dengan Optuna, untuk memprediksi 30 hari ke depan"
    kind: diagram
  - src: media/projects/bca-stock-lstm/result.webp
    alt:
      en: "Bar chart of RMSE, lower is better: training 0.0052 and validation 0.0186"
      id: "Grafik batang RMSE, makin rendah makin baik: latih 0,0052 dan validasi 0,0186"
    kind: result
featured: false
draft: false
---

Built with TensorFlow (KerasTuner) and PyTorch (Optuna) during the IDCamp Machine Learning Developer expert level.
