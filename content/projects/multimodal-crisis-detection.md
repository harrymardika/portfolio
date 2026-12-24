---
title: Multimodal crisis-detection model
summary:
  en: A research model that fuses facial emotion, body pose, and speech sentiment to detect early suicide-risk signals, running on a 2-watt edge chip.
  id: Model riset yang menggabungkan emosi wajah, pose tubuh, dan sentimen suara untuk mendeteksi tanda awal risiko bunuh diri, berjalan di chip edge 2 watt.
role: { en: AI Researcher, id: Peneliti AI }
year: 2025
tags: [MobileNetV3, Multimodal AI, NLP, Edge AI, Hailo-8L, Quantization]
metrics:
  - { value: "92.5%", label: { en: "accuracy (AUC 0.96)", id: "akurasi (AUC 0,96)" } }
  - { value: "5–8 ms", label: { en: latency on Hailo-8L, id: latensi di Hailo-8L } }
  - { value: "−35%", label: { en: false negatives, id: false negative } }
links:
  repo: https://github.com/harrymardika/suicide-crisis-detection
images:
  - src: media/projects/multimodal-crisis-detection/cover.webp
    alt:
      en: "Abstract heatmap of squares with two warm areas, one square outlined"
      id: "Peta panas abstrak dari kotak-kotak dengan dua area pekat, satu kotak diberi garis tepi"
    kind: cover
  - src: media/projects/multimodal-crisis-detection/diagram.webp
    alt:
      en: "Pipeline: facial emotion and body pose from MobileNetV3 and Indonesian speech from an NLP pipeline are fused, quantized to 8-bit, and run on a Hailo-8L chip"
      id: "Alur: emosi wajah dan pose tubuh dari MobileNetV3 serta ucapan bahasa Indonesia dari pipeline NLP digabungkan, dikuantisasi ke 8-bit, dan berjalan di chip Hailo-8L"
    kind: diagram
  - src: media/projects/multimodal-crisis-detection/result.webp
    alt:
      en: "Bar chart: 92.5% accuracy, AUC 0.96, and F1 0.92, with 35% fewer life-critical false negatives"
      id: "Grafik batang: akurasi 92,5%, AUC 0,96, dan F1 0,92, dengan false negative kritis berkurang 35%"
    kind: result
featured: true
order: 3
draft: false
---

## Problem
Early warning signs of a mental-health crisis show up across face, posture, and voice at the same time, and a single-signal model misses too many cases.

## Approach
Optimized MobileNetV3 CNNs for facial emotion and body pose, a high-recall NLP pipeline for Indonesian speech, and a precision-tuned fusion mechanism. Trained on 11k+ images and 1k+ transcripts, then quantized to 8-bit and compiled to HEF for the Hailo-8L accelerator.

## Result
- 92.5% accuracy, AUC 0.96, F1 0.92.
- 35% fewer life-critical false negatives.
- 5–8 ms latency at 30+ FPS on about 2 W, 300–500% faster than CPU; model size reduced by 40% with no accuracy drop.
