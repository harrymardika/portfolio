---
title: Indonesian fake news detection
summary:
  en: A CNN model that detects hoaxes in Indonesian news, deployed with TensorFlow Serving and monitored with Prometheus and Grafana.
  id: Model CNN pendeteksi hoaks pada berita berbahasa Indonesia, di-deploy dengan TensorFlow Serving dan dipantau dengan Prometheus dan Grafana.
role: { en: ML Engineer, id: ML Engineer }
year: 2024
tags: [CNN, NLP, TFX, TensorFlow Serving, Prometheus, Grafana]
metrics:
  - { value: "81.2%", label: { en: "validation accuracy (training 89.6%)", id: "akurasi validasi (latih 89,6%)" } }
links:
  repo: https://github.com/harrymardika/hoax-detection
images:
  - src: media/projects/hoax-detection/cover.webp
    alt:
      en: "Abstract rows of word blocks like a news article, one run of words highlighted"
      id: "Baris balok kata abstrak seperti artikel berita, satu rangkaian kata disorot"
    kind: cover
  - src: media/projects/hoax-detection/diagram.webp
    alt:
      en: "MLOps pipeline: Indonesian news text goes through a TFX pipeline to a CNN model, which runs on TensorFlow Serving and is monitored with Prometheus and Grafana"
      id: "Alur MLOps: teks berita Indonesia masuk ke pipeline TFX dan model CNN, yang berjalan di TensorFlow Serving dan dipantau dengan Prometheus dan Grafana"
    kind: diagram
  - src: media/projects/hoax-detection/result.webp
    alt:
      en: "Bar chart of accuracy: validation 81.2% and training 89.6%"
      id: "Grafik batang akurasi: validasi 81,2% dan pelatihan 89,6%"
    kind: result
featured: false
draft: false
---

End-to-end MLOps project: TFX pipeline, deployment on Railway with TensorFlow Serving, and monitoring with Prometheus and Grafana.
