---
title: Cross-site scripting (XSS) detection
summary:
  en: A deep learning model that classifies web input as safe or malicious to catch XSS attacks.
  id: Model deep learning yang mengklasifikasikan input web sebagai aman atau berbahaya untuk mendeteksi serangan XSS.
role: { en: ML Engineer, id: ML Engineer }
year: 2024
tags: [Deep Learning, NLP, Cybersecurity, TensorFlow]
metrics:
  - { value: "98.97%", label: { en: validation accuracy, id: akurasi validasi } }
links:
  repo: https://github.com/harrymardika/xss-detection-pipeline
images:
  - src: media/projects/xss-detection/cover.webp
    alt:
      en: "Abstract rows of blocks like lines of input, one run highlighted"
      id: "Baris balok abstrak seperti baris masukan, satu rangkaian disorot"
    kind: cover
  - src: media/projects/xss-detection/diagram.webp
    alt:
      en: "Model: web input is preprocessed, vectorized, and passed through an embedding and deep layers that decide whether it is safe or malicious"
      id: "Model: masukan web diproses, diubah menjadi vektor, lalu melewati embedding dan lapisan dalam yang memutuskan aman atau berbahaya"
    kind: diagram
  - src: media/projects/xss-detection/result.webp
    alt:
      en: "Bar chart: 98.97% validation accuracy on a public XSS dataset"
      id: "Grafik batang: akurasi validasi 98,97% pada dataset XSS publik"
    kind: result
featured: false
draft: false
---

Text classification model (TextVectorization, embedding, deep layers) trained on a public XSS dataset, with custom preprocessing and tokenization for script payloads.
