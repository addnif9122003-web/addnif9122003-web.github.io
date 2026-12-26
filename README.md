# Adhin Hanif Anadi — Architecture & Spatial Design Portfolio

[![Live Website](https://img.shields.io/badge/Live%20Portfolio-addnif9122003--web.github.io-111827?style=flat-square)](https://addnif9122003-web.github.io/)
![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20JS-4B5563?style=flat-square)
![Hosting](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-6B7280?style=flat-square)

**Live Website:** [https://addnif9122003-web.github.io/](https://addnif9122003-web.github.io/)

A minimalist, zero-dependency static portfolio website showcasing architectural studio work, spatial studies, and technical drawings by **Adhin Hanif Anadi** — Architecture Student & Spatial Designer based in Indonesia.

Designed with recruiters, principal architects, and studio mentors in mind: fast-loading, distraction-free, readable on desktop and mobile, and structured like an editorial architectural monograph.

> **Sample Content Notice:** The initial featured case study (*Teras Baca*) and work-in-progress entries are realistic sample content created as a clean starting template. Replace them with Adhin's studio projects, drawings, renders, and verified details (see [`GITHUB_GUIDE.md`](./GITHUB_GUIDE.md) for step-by-step instructions).

---

## Highlights

- **1 Complete Featured Case Study (Sample):** *Teras Baca — Tropical Community Library & Civic Courtyard*, structured with architectural metadata, site analysis, massing sequence, spatial program table, floor plan & longitudinal section drawings, materiality notes, and post-studio reflection.
- **2 Work-in-Progress Explorations:** Honest previews of ongoing spatial and tectonic studies — *Ruang Hening* (adaptive reuse micro-gallery schematic design) and *Timber & Shadow* (1:100 physical structural canopy model).
- **Clean Editorial Light Aesthetic:** Monochrome charcoal (`#111827`) ink on warm off-white paper canvas (`#FAFAF9`), hairline dividers, generous whitespace, and optical serif + sans + monospace typography (`Newsreader`, `Inter`, `JetBrains Mono`).
- **Zero-Dependency Static Architecture:** Pure semantic HTML5, Vanilla CSS, and minimal Vanilla JS — no frameworks, no build step, no `node_modules`, deployed directly via GitHub Pages with `.nojekyll`.
- **Print-Ready & Lightbox-Ready Drawings:** All architectural diagrams and photographs open in a keyboard-accessible full-screen lightbox (`Enter` / `Space` to open, `Esc` to close), alongside a dedicated `@media print` stylesheet for clean PDF exports.

---

## Repository Structure

```text
addnif9122003-web.github.io/
├── index.html                        # Semantic single-page portfolio structure
├── styles.css                        # Editorial light theme, grid, responsive & print styles
├── script.js                         # Reading progress, mobile nav, copy-email & lightbox
├── .nojekyll                         # Disables Jekyll processing on GitHub Pages
├── .gitignore                        # Excludes OS clutter & heavy CAD/BIM/3D source files
├── README.md                         # Project overview (English)
├── GITHUB_GUIDE.md                   # Practical editing & GitHub guide (Bahasa Indonesia)
└── assets/
    ├── cv/
    │   └── Adhin-Hanif-Anadi-CV.pdf  # 1-page placeholder CV (replace with final export)
    └── images/
        ├── featured-hero.jpg         # Fig. 01 — Exterior hero photograph (sample)
        ├── featured-courtyard.jpg    # Fig. 05 — Courtyard reading hall photograph (sample)
        ├── wip-interior.jpg          # Project 02 — Ruang Hening interior study
        ├── wip-model.jpg             # Project 03 — Timber & Shadow 1:100 scale model
        ├── diagram-site-analysis.svg # Fig. 02 — Site, sun path, breeze & acoustic diagram
        ├── diagram-massing.svg       # Fig. 03 — Four-step isometric massing sequence
        └── diagram-plan-section.svg  # Fig. 04 — Schematic ground plan & section A—A'
```

---

## Local Preview

Because the site uses plain static files with no build step, you can preview it immediately:

- **Option 1 — Quick open:** Double-click `index.html` to open it directly in any modern browser.
- **Option 2 — Local HTTP server (recommended for testing):**

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## Editing Content & Assets (Bahasa Indonesia)

For a beginner-friendly guide on updating case studies, compressing renders, replacing the CV PDF, optimizing the GitHub profile, and directing AI safely when making edits, read:

- [`GITHUB_GUIDE.md`](./GITHUB_GUIDE.md) — **Panduan Lengkap Mengelola Portofolio Arsitektur di GitHub**

All editable personal and sample sections inside `index.html` are marked with clear `<!-- EDIT: ... -->` comments. Heavy native architecture source files (`.dwg`, `.rvt`, `.skp`, `.3dm`, `.psd`, `.indd`, etc.) are automatically ignored by `.gitignore` to keep the repository lightweight and fast.

---

## Privacy & Public Repository Policy

This repository is public on GitHub. **No phone numbers, WhatsApp numbers, residential addresses, student IDs (NIM), or NDA-restricted client work are stored here.** Only professional, public-facing contact placeholders (email, LinkedIn, and CV link) are included.

---

## Contact

- **Website:** [https://addnif9122003-web.github.io/](https://addnif9122003-web.github.io/)
- **Email:** `adhin.hanif@example.com` *(placeholder — replace before publishing)*
- **LinkedIn:** [linkedin.com/in/adhin-hanif-anadi](https://linkedin.com/in/adhin-hanif-anadi) *(placeholder — replace before publishing)*
