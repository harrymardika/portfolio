---
title: NOVA AI Backend
summary:
  en: A REST API backend built with Express, Bun, and MongoDB to manage per-user chat histories and authentication for the NOVA AI multimodal chatbot.
  id: Backend REST API yang dibangun dengan Express, Bun, dan MongoDB untuk mengelola riwayat chat per pengguna dan autentikasi pada chatbot multimodal NOVA AI.
role:
  en: Developer
  id: Pengembang
year: 2026
tags:
  - Express
  - Bun
  - MongoDB
  - Clerk
  - ImageKit
  - JavaScript
metrics: []
links:
  repo: https://github.com/harrymardika/novaai-backend
images:
  - src: media/projects/novaai-backend/cover.webp
    alt:
      en: "Abstract chat of four speech blocks without words"
      id: "Percakapan abstrak dari empat balok ucapan tanpa kata"
    kind: cover
  - src: media/projects/novaai-backend/diagram.webp
    alt:
      en: "Architecture: the client signs in with Clerk and calls an Express API on Bun, which signs ImageKit uploads and stores chats per user in MongoDB"
      id: "Arsitektur: klien masuk lewat Clerk dan memanggil API Express di atas Bun, yang menandatangani unggahan ImageKit dan menyimpan percakapan per pengguna di MongoDB"
    kind: diagram
  - src: media/projects/novaai-backend/result.webp
    alt:
      en: "List of results: protected chat endpoints, automatic chat titles, signed image uploads, and a single deployment on Vercel"
      id: "Daftar hasil: endpoint percakapan yang terlindungi, judul percakapan otomatis, unggahan gambar bertanda tangan, dan satu deployment di Vercel"
    kind: result
featured: false
draft: false
---

## Problem
Multimodal AI applications require secure user authentication, persistent chat session storage, and media integration so users can maintain conversation context across sessions without compromising data access control.

## Approach
I built an Express API using Bun and MongoDB with Mongoose models to handle per-user conversation histories. I integrated Clerk to enforce user-level access controls across all chat routes and added ImageKit endpoint signatures for direct client-side image uploads. I also set up the Express application to serve static frontend production assets for streamlined deployment on Vercel.

## Result
- Built protected REST endpoints for creating, listing, updating, and deleting per-user chat histories using Clerk authentication.
- Structured MongoDB data models for managing conversation histories with auto-generated chat titles based on initial messages.
- Implemented signed ImageKit parameter generation to support image uploads for multimodal prompt interactions.
- Configured static asset serving to enable single-deployment hosting on Vercel.
