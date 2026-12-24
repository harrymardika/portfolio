---
title: Javanese script (Aksara Jawa) classification
summary:
  en: Undergraduate thesis, published in JSCE (2026). A fine-tuned YOLO26 classifier for the 20 basic Javanese characters, with a visual look inside how its convolution filters learn.
  id: Skripsi, terbit di jurnal JSCE (2026). Klasifikasi 20 karakter dasar aksara Jawa dengan YOLO26 yang di-fine-tune, disertai visualisasi cara filter konvolusinya belajar.
role: { en: Researcher (thesis), id: Peneliti (skripsi) }
year: 2026
tags: [YOLO26, PyTorch, Computer Vision, Interpretability]
metrics:
  - { value: "96%", label: { en: test accuracy (25 images), id: akurasi uji (25 citra) } }
  - { value: "99.6%", label: { en: peak validation accuracy, id: akurasi validasi puncak } }
links:
  repo: https://github.com/harrymardika/aksara-jawa
images:
  - src: media/projects/aksara-jawa-yolo/cover.webp
    alt:
      en: "The 20 basic Javanese characters in a grid, one of them framed as the class being recognised"
      id: "20 karakter dasar aksara Jawa dalam kisi, satu di antaranya dibingkai sebagai kelas yang sedang dikenali"
    kind: cover
  - src: media/projects/aksara-jawa-yolo/diagram.webp
    alt:
      en: "Pipeline: 20 character classes, automatic preprocessing, a YOLO26 nano classifier, convolution weights recorded each epoch, and visual tools for kernels and softmax"
      id: "Alur: 20 kelas karakter, prapemrosesan otomatis, klasifikasi YOLO26 nano, bobot konvolusi direkam tiap epoch, dan alat visual untuk kernel serta softmax"
    kind: diagram
  - src: media/projects/aksara-jawa-yolo/result.webp
    alt:
      en: "Bar chart: 96% test accuracy, 0.97 macro F1, and 99.6% peak validation accuracy, on a test set of 25 images"
      id: "Grafik batang: akurasi uji 96%, macro F1 0,97, dan akurasi validasi puncak 99,6%, pada data uji 25 citra"
    kind: result
featured: false
draft: false
---

## Problem
Many Javanese characters share nearly identical strokes, so a classifier can be right for the wrong reasons. Accuracy alone does not show what the model actually learned.

## Approach
Fine-tuned the YOLO26 nano classification model in PyTorch on the 20 basic characters, with automatic dataset preprocessing, mixed precision, and class weighting for imbalanced data. During training, the weights of every convolution layer were recorded each epoch to trace how the kernels evolve, how each block transforms the input, and how softmax confidence shifts between look-alike characters.

## Result
- 96% accuracy and 0.97 macro F1 on a held-out test set of 25 images across the 20 characters, with 99.6% peak validation accuracy. The test set is small, so a single sample can move a per-class score noticeably.
- Visual tools that make the network's learning process inspectable, epoch by epoch.
- Successfully defended as my undergraduate thesis at Universitas Gunadarma: “Klasifikasi Aksara Jawa Berbasis YOLO26 dengan Visualisasi dan Interpretasi Filter Konvolusi” (Javanese Script Classification Based on YOLO26 with Visualization and Interpretation of Convolution Filters).
- Published as a journal article: [“Javanese Script Classification with YOLO26 and Convolutional Filter Visualization”](https://journal.unpacti.ac.id/index.php/JSCE/article/view/2904), Journal of System and Computer Engineering (JSCE), Vol. 7, No. 4, October 2026, with Ericks Rachmat Swedia. DOI: [`10.61628/jsce.v7i4.2904`](https://journal.unpacti.ac.id/index.php/JSCE/article/view/2904).

