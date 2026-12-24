---
title: Bilingual portfolio platform
summary:
  en: A bilingual portfolio site with CV and portfolio PDFs generated from one data source, tested and built in CI.
  id: Situs portfolio dwibahasa dengan CV dan PDF portfolio dari satu sumber data, diuji dan dibangun di CI.
role: { en: Solo developer, id: Pengembang tunggal }
year: 2026
tags: [Astro, TypeScript, Bun, Docker, GitHub Actions]
metrics:
  - { value: "≥ 90", label: { en: Lighthouse performance on every key page, id: skor performa Lighthouse di setiap halaman utama } }
  - { value: "A+", label: { en: security headers (Mozilla Observatory), id: header keamanan (Mozilla Observatory) } }
  - { value: "≥ 95", label: { en: "Lighthouse accessibility, best practices, and SEO", id: "skor aksesibilitas, best practices, dan SEO Lighthouse" } }
links:
  live: https://harry.mardika.my.id
  repo: https://github.com/harrymardika/portfolio
images:
  - src: media/projects/portfolio-site/cover.webp
    alt:
      en: "Abstract picture of several sources merging into one block that feeds an ordered grid"
      id: "Gambar abstrak beberapa sumber yang menyatu dalam satu blok lalu mengisi kisi yang teratur"
    kind: cover
  - src: media/projects/portfolio-site/diagram.webp
    alt:
      en: "Build and deploy: YAML and Markdown content checked by Zod, built by Astro into the site and PDFs, tested in CI, published as Docker images, and live after every passing change"
      id: "Build dan deploy: konten YAML dan Markdown diperiksa Zod, dibangun Astro menjadi situs dan PDF, diuji di CI, diterbitkan sebagai image Docker, dan tayang setelah setiap perubahan yang lolos"
    kind: diagram
  - src: media/projects/portfolio-site/result.webp
    alt:
      en: "List of results: Lighthouse performance of at least 90, accessibility and SEO of at least 95, and A+ on Mozilla HTTP Observatory"
      id: "Daftar hasil: performa Lighthouse minimal 90, aksesibilitas dan SEO minimal 95, serta A+ di Mozilla HTTP Observatory"
    kind: result
featured: false
draft: false
---

## Problem
I wanted a portfolio that stays current without manual work: one place to edit, a CV and portfolio PDF that never drift from the website, GitHub projects that show up on their own, and visitor numbers without third-party trackers.

## Approach
- **One data source.** All content lives in YAML and Markdown files checked by Zod schemas. The website (Astro, in English and Indonesian) and both PDFs (printed by Playwright) are generated from them, so invalid data fails the build instead of reaching visitors.
- **Build in CI.** GitHub Actions runs type checks, unit tests, end-to-end tests on desktop and mobile, and Lighthouse budgets, then publishes Docker images. Text files are compressed at build time, so nothing is compressed on request.
- **Strict security headers.** Each build generates a content security policy with a hash for every inline script.
- **Easy updates.** Edits made in the browser through Pages CMS become commits that pass the same checks. Tagging a GitHub repository `portfolio` adds it to the site, and a job that runs twice a day asks Gemini (with Groq as a fallback) to draft its case study from the README as a pull request. The model's answer is treated as untrusted, and headline metrics whose numbers do not appear in the README are dropped.
- **Motion as an extra.** The halftone hero, the page transitions, and the scroll effects are small modules of my own. Every page is complete without JavaScript and calm when the visitor asks for reduced motion.
- **Own statistics.** A small Bun and SQLite service counts visits and downloads without cookies or stored IP addresses.

## Result
- Lighthouse performance of at least 90, and accessibility, best practices, and SEO of at least 95, on seven key pages, checked before every deploy.
- A+ on Mozilla HTTP Observatory.
- A saved edit goes live in about 20 minutes.
