---
title: Movie Recommendation System
summary:
  en: A machine learning movie recommendation system leveraging content-based filtering with Cosine Similarity and collaborative filtering with K-Means clustering and deep learning.
  id: Sistem rekomendasi film berbasis machine learning yang memanfaatkan content-based filtering dengan Cosine Similarity serta collaborative filtering dengan K-Means clustering dan deep learning.
role:
  en: Developer
  id: Pengembang
year: 2026
tags:
  - Jupyter Notebook
  - Deep Learning
  - K-Means
  - Cosine Similarity
  - Machine Learning
  - Python
metrics:
  - value: '610'
    label:
      en: unique users
      id: pengguna unik
links:
  repo: https://github.com/harrymardika/Movie-Recommendation-System
images:
  - src: media/projects/movie-recommendation-system/cover.webp
    alt:
      en: "Abstract picture of three groups of points, one point highlighted"
      id: "Gambar abstrak tiga kelompok titik, satu titik disorot"
    kind: cover
  - src: media/projects/movie-recommendation-system/diagram.webp
    alt:
      en: "Two approaches: data on 9,742 movies feeds content-based filtering with cosine similarity and collaborative filtering with K-Means and deep learning; both give suggestions"
      id: "Dua pendekatan: data 9.742 film dipakai penyaringan berbasis konten dengan cosine similarity dan penyaringan kolaboratif dengan K-Means dan deep learning; keduanya memberi rekomendasi"
    kind: diagram
  - src: media/projects/movie-recommendation-system/result.webp
    alt:
      en: "List of results: suggestions by genre similarity, suggestions by rating behavior, and a dataset of 100,836 ratings from 610 users"
      id: "Daftar hasil: rekomendasi dari kemiripan genre, rekomendasi dari pola penilaian, dan dataset 100.836 penilaian dari 610 pengguna"
    kind: result
featured: false
draft: false
---

## Problem
Users often spend excessive time searching for relevant movies due to the abundance of choices and imprecise recommendation algorithms, resulting in decision fatigue and lower platform engagement.

## Approach
I built a recommendation system using two distinct approaches: Content-Based Filtering using Cosine Similarity to recommend movies based on genre characteristics, and Collaborative Filtering combining K-Means clustering with Deep Learning to identify patterns in user rating behavior. I cleaned and analyzed a Kaggle dataset comprising 9,742 movies and 100,836 ratings.

## Result
- Developed a Content-Based Filtering pipeline to deliver movie recommendations based on genre similarity.
- Implemented a Collaborative Filtering model using K-Means clustering and Deep Learning to personalize user recommendations.
- Processed and structured a dataset of 100,836 ratings from 610 unique users across 9,742 movies.
