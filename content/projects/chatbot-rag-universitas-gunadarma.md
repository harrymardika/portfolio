---
title: Chatbot RAG Universitas Gunadarma
summary:
  en: I built a Retrieval-Augmented Generation chatbot that delivers accurate, source-cited academic information for Universitas Gunadarma through both a React web app and a Chainlit interface.
  id: Saya membangun chatbot berbasis Retrieval-Augmented Generation yang menyajikan informasi akademik Universitas Gunadarma secara akurat dengan referensi sumber melalui antarmuka web React dan Chainlit.
role:
  en: Developer
  id: Pengembang
year: 2026
tags:
  - Python
  - FastAPI
  - React
  - TypeScript
  - Docker
  - LangChain
metrics: []
links:
  repo: https://github.com/harrymardika/gunadarma-ai
images:
  - src: media/projects/chatbot-rag-universitas-gunadarma/cover.webp
    alt:
      en: "Abstract chat of four speech blocks without words"
      id: "Percakapan abstrak dari empat balok ucapan tanpa kata"
    kind: cover
  - src: media/projects/chatbot-rag-universitas-gunadarma/diagram.webp
    alt:
      en: "RAG pipeline: official campus sites are crawled, split, and indexed; hybrid vector and TF-IDF search feeds a FastAPI and LangChain backend; React and Chainlit clients show answers with sources"
      id: "Alur RAG: situs resmi kampus dirayapi, dipecah, dan diindeks; pencarian hibrida vektor dan TF-IDF memasok backend FastAPI dan LangChain; klien React dan Chainlit menampilkan jawaban beserta sumbernya"
    kind: diagram
  - src: media/projects/chatbot-rag-universitas-gunadarma/result.webp
    alt:
      en: "List of what the project delivers: answers with source citations, hybrid search, a semantic cache, and React and Chainlit interfaces"
      id: "Daftar hasil proyek: jawaban dengan sumber, pencarian hibrida, cache semantik, serta antarmuka React dan Chainlit"
    kind: result
featured: false
draft: false
---

## Problem
Students, faculty, and staff often struggle to find reliable, up-to-date campus information, and large language models tend to hallucinate when answering without grounding in university-specific data.

## Approach
I designed a modular RAG pipeline that crawls official university sites, chunks and indexes the content, and combines vector similarity with TF-IDF keyword search. The backend, built with FastAPI, LangChain, and Google Generative AI, runs asynchronously and caches frequent query-answer pairs. Two frontends— a React + TypeScript app and a Chainlit UI—consume the API via REST and WebSocket, providing real-time, source-attributed responses, all containerized with Docker Compose for production readiness.

## Result
- Implemented a full RAG pipeline with automated web crawling, chunking, and hybrid (vector + TF-IDF) search.
- Added semantic caching to reduce latency and LLM API costs for frequent queries.
- Provided both a React/TypeScript web client and a Chainlit Python UI for flexible user experiences.
- Exposed a FastAPI RESTful and WebSocket API that returns answers with source citations.
- Containerized all services with Docker Compose, enabling easy deployment and scaling.
- Written up as my scientific paper (Penulisan Ilmiah) at Universitas Gunadarma in 2025: “Aplikasi Chatbot Akademik Berbasis Retrieval-Augmented Generation (RAG) untuk Meningkatkan Pengetahuan Informasi Layanan Akademik bagi Mahasiswa Universitas Gunadarma”.
