---
title: Energy & Water Saving Chatbot
summary:
  en: A Streamlit chatbot powered by `Gemini 1.5 Flash` that provides targeted recommendations for saving energy and water in household and industrial contexts.
  id: Chatbot Streamlit berbasis `Gemini 1.5 Flash` yang memberikan rekomendasi terarah untuk penghematan energi dan air pada sektor rumah tangga dan industri.
role:
  en: Developer
  id: Pengembang
year: 2026
tags:
  - Python
  - Streamlit
  - google-generativeai
  - python-dotenv
  - Dev Container
metrics:
  - value: '42'
    label:
      en: pre-defined questions in prompt bank
      id: pertanyaan bawaan dalam daftar opsi
  - value: 8,192
    label:
      en: maximum output tokens configured
      id: batas maksimum token output
links:
  repo: https://github.com/harrymardika/chatbot-hemat-energi
featured: false
draft: false
---

## Problem
Users looking to reduce energy and water consumption need accurate, practical advice for both home and industrial settings, but general LLM interfaces often produce unconstrained or off-topic responses.

## Approach
I built a Streamlit application powered by `Gemini 1.5 Flash` configured with custom system instructions to strictly restrict answers to energy and water conservation in Indonesian. I maintained multi-turn context using Streamlit session state, implemented a randomized suggested question feature drawing from 42 domain questions, and set up dual credential handling for local `.env` files and Streamlit secrets along with Dev Container support.

## Result
- Built a focused multi-turn conversational interface for household and industrial energy and water efficiency.
- Enforced domain boundaries using system instructions to reject off-topic queries and keep outputs in Indonesian.
- Implemented a prompt suggestion widget that selects 5 random questions from a bank of 42 pre-written queries.
- Configured environment setups supporting `Python 3.11`, Dev Containers, and Streamlit Community Cloud secrets.
