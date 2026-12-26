# Adhin Hanif Anadi — Architecture Portfolio (v2 Monograph)

**Live Repository:** [addnif9122003-web/addnif9122003-web.github.io](https://github.com/addnif9122003-web/addnif9122003-web.github.io)  
**Branch:** `v2-astro-monograph` *(held separately from `main` until original studio drawings replace wireframe slots)*

A Swiss Architectural Monograph portfolio built with **Astro** (static output), **Content Collections**, and modern **Vanilla CSS**.

> Design rules, typography, color palette, and negative constraints are documented in [`DESIGN.md`](./DESIGN.md).

---

## Structure

```text
addnif9122003-web.github.io/
├── DESIGN.md                       # Swiss Architectural Monograph rules & constraints
├── astro.config.mjs                # Static Astro config for GitHub Pages root domain
├── .github/workflows/deploy.yml    # GitHub Actions build & deploy workflow (runs on main)
├── scripts/generate-plates.mjs     # Generates 16 monochrome wireframe SVG slots
├── public/
│   ├── cv/Adhin-Hanif-Anadi-CV.pdf # Placeholder CV PDF (replace with final export)
│   └── plates/*.svg                # 16 architectural wireframe drawing slots
└── src/
    ├── content.config.ts           # Content Layer schema (projects collection)
    ├── content/projects/*.md       # 4 projects (Civic, Residential, Adaptive Reuse, Physical Model)
    ├── data/site.ts                # Single source of truth for profile, bio, software & contact
    ├── styles/
    │   ├── tokens.css              # Design tokens, @view-transition, dialog scroll containment
    │   └── global.css              # Targeted resets, layout utilities & A4 @media print rules
    ├── layouts/BaseLayout.astro
    ├── components/
    │   ├── Header.astro
    │   ├── Footer.astro
    │   ├── CopyEmailButton.astro
    │   └── PlateLightbox.astro
    ├── scripts/
    │   ├── copy-email.ts
    │   ├── lightbox.ts
    │   └── project-index.ts
    └── pages/
        ├── index.astro             # Opening strip, curated plates & filterable hover-preview index
        ├── projects/[slug].astro   # ~70–80% plate focus, brief, program table & prev/next nav
        └── about.astro             # Profile, education, experience, software, CV PDF & contact
```

---

## Local Commands

```bash
npm install
npm run dev        # Start local Astro dev server
npm run check      # Type-check Astro & TypeScript files
npm run build      # Check and output static site to dist/
npm run preview    # Serve dist/ locally
npm run plates     # Regenerate monochrome wireframe SVG plates
```

---

## Replacing Placeholder Content

1. **Profile & Contact**: Edit `src/data/site.ts` and replace every `[To Be Filled]` field (university, dates, live email, LinkedIn URL, software notes). Do not add phone numbers, WhatsApp links, home addresses, or student IDs (NIM).
2. **CV PDF**: Replace `public/cv/Adhin-Hanif-Anadi-CV.pdf` with your final exported PDF.
3. **Projects & Plates**: Place exported drawings or compressed photographs (`< 400 KB` for JPG/WebP) in `public/plates/` and update frontmatter + brief inside `src/content/projects/*.md`.

---

## Publishing v2 to GitHub Pages

Do not push v2 straight to `main` while wireframe slots remain:

1. Populate `src/data/site.ts`, `public/cv/Adhin-Hanif-Anadi-CV.pdf`, and `src/content/projects/*.md` with original studio documentation.
2. Open a Pull Request and merge `v2-astro-monograph` into `main`.
3. In GitHub **Settings → Pages → Build and deployment → Source**, switch from **Deploy from a branch** to **GitHub Actions**.
4. `.github/workflows/deploy.yml` will build and publish `dist/` automatically on pushes to `main`.

---

## Privacy Policy

This repository is public. No phone numbers, WhatsApp links, residential addresses, student IDs (NIM), or NDA-restricted client material are committed.
