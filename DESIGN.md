# DESIGN.md — Swiss Architectural Monograph (v2)

This document defines the visual, typographic, structural, and editorial rules for `addnif9122003-web.github.io` (v2, branch `v2-astro-monograph`). Every stylesheet, component, drawing plate, and copy block must comply with these rules before merging to `main`.

---

## 1. Purpose & Editorial Voice

- **Purpose**: Architecture internship and junior role application portfolio aimed at Indonesian and international architecture offices.
- **Language**: Direct, natural, factual English.
- **Tone**: Measured technical precision modeled on printed Swiss architectural monographs. State project parameters, drawing scales, spatial organization, and software proficiency plainly. Avoid promotional adjectives or speculative manifesto prose.
- **Content Integrity**: Placeholder slots use clean monochrome architectural wireframe plates marked `WIREFRAME SLOT — REPLACE WITH ORIGINAL DRAWING`. Personal profile fields that are not yet verified use `[To Be Filled]`. No fabricated renders, fake project stories, or unverified credentials.

---

## 2. Color System (Strictly Achromatic)

Zero decorative accent colors are permitted. Hierarchy comes exclusively from scale, alignment, whitespace, and hairline rule weight.

| Token | Value | Role | Minimum Contrast |
| --- | --- | --- | --- |
| `--bg-canvas` | `#FFFFFF` | Pure White primary page canvas | — |
| `--bg-paper` | `#F6F6F4` | Archival Paper surface for plate frames, preview stage, and metadata panels | — |
| `--ink-primary` | `#0D0D0D` | Stark Black for primary text, active controls, and primary cut linework | > 19:1 on `#FFFFFF`, > 18:1 on `#F6F6F4` |
| `--ink-secondary` | `#4A4A48` | Neutral dark gray for body prose and plate captions | > 8.7:1 on `#FFFFFF`, > 8.0:1 on `#F6F6F4` |
| `--ink-muted` | `#636360` | Neutral archival gray for labels and technical metadata | > 5.9:1 on `#FFFFFF`, > 5.4:1 on `#F6F6F4` |
| `--border-subtle` | `#E2E2DE` | 1px hairline grid rules and row separators | — |
| `--border-strong` | `#0D0D0D` | Active state outlines, table rules, plate registration marks | — |

---

## 3. Typography

| Role | Font Family | Weights | Usage & Rules |
| --- | --- | --- | --- |
| Display / Headings | `'Archivo', 'Helvetica Neue', Arial, sans-serif` | `500`, `600`, `700` | Page titles, section headings, wordmark, project titles. Tracking `-0.025em` to `-0.03em`. `text-wrap: balance`. |
| Body / UI | `'DM Sans', system-ui, -apple-system, sans-serif` | `400`, `500`, `600` | Prose (`0.9375rem–1rem`, line-height `1.6`, max measure `62ch`, `text-wrap: pretty`), navigation, buttons, captions. |
| Technical Metadata | `'IBM Plex Mono', ui-monospace, monospace` | `400`, `500` | **Restricted strictly** to dimensions, areas (`m²`), scales (`1:100`, `1:200`), aspect ratios (`16:10`, `4:3`, `3:2`), plate codes (`PL. 01`), and years. Always set `font-variant-numeric: tabular-nums`. |

### Typographic Discipline
- Do not set full paragraphs, navigation links, prose labels, or button copy in monospace.
- Maintain a single `<h1>` per page (a modal `<dialog>` may use its own `<h1>` as a separate top-layer scope).
- Keep headings unnumbered (`Selected Plates`, `Project Index`, `Project Brief`, `Profile`, `Education`, `Software & Technical Skills`, `Curriculum Vitae & Contact`).

---

## 4. Grid, Proportions & Surfaces

- **Container**: Maximum width `1320px` (`82.5rem`), fluid inline padding `clamp(1.25rem, 4vw, 3.5rem)`.
- **Columns**:
  - Desktop (`> 960px`): 12-column CSS Grid.
  - Tablet (`641px–960px`): 6-column CSS Grid.
  - Mobile (`<= 640px`): 1-column stack with zero horizontal overflow.
- **Corner Radius**: Sharp `0px` architectural corners on all plates, buttons, tables, dialogs, and frames.
- **Elevation**: Flat archival paper aesthetic. No drop shadows, no blurs (except optional subtle backdrop tint on `<dialog>`), no gradients, no rounded pill badges.
- **Dividers**: Single `1px` structural hairlines (`--border-subtle` by default, `--border-strong` for active/focus emphasis).
- **Content Ratio on `/projects/[slug]`**: Target ~70–80% visual architectural plates and ~20–30% dense factual text (metadata bar, brief, program schedule).

---

## 5. Wireframe Plate Standards

Until original drawings and model photographs replace the initial slots, every project uses clean monochrome SVG architectural wireframe plates stored under `public/plates/`:

- **Ratios & Dimensions**:
  - `16:10` -> `1600 × 1000`
  - `4:3` -> `1200 × 900`
  - `3:2` -> `1500 × 1000`
- **Visual Grammar**:
  - Pure white inner drawing sheet (`#FFFFFF`) framed in archival paper (`#F6F6F4`).
  - Line weights differentiate structural cut lines (`#0D0D0D`), secondary projection lines (`#4A4A48`), and reference grids/dimensions (`#7A7A76` / `#C8C8C4`).
  - Corner crop/registration crosshairs (`+`) and a compact bottom title block displaying: Plate Code (`PL. 01`), Drawing Title, Scale, Ratio, Category, and `WIREFRAME SLOT — REPLACE WITH ORIGINAL DRAWING`.
- **Swapping Assets**: Replace `src` in `src/content/projects/*.md` with exported JPG/WebP/PNG/SVG drawings under `public/plates/` (keeping image sizes lightweight, `< 400 KB` for raster renders).

---

## 6. Interactive Patterns (Modern Web Standards)

- **Drawing Lightbox (`<dialog closedby="any">`)**: Opens via `showModal()`, contains scroll via `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`, supports light dismiss (plus pointer fallback), `ArrowLeft` / `ArrowRight` stepping across project plates, `Home` / `End` jumps, `Z` 2× magnification toggle, and native `Escape` dismissal.
- **Category Filter & Project Index**: Compact filter buttons using `aria-pressed` with a polite `role="status"` match counter. Desktop index displays a sticky `4:3` archival plate preview stage synchronized on `pointerenter` and `focusin` (compositor-only `opacity` transition).
- **One-Click Email Copy**: Uses Invoker Commands (`command="--copy"` + `commandfor`) with click listener fallback, Async Clipboard API + legacy textarea fallback, and a sibling `role="status"` live region outside the button. Never disable the button during feedback.
- **Page Transitions**: Native CSS `@view-transition { navigation: auto; }` gated by `@media (prefers-reduced-motion: no-preference)`.
- **Motion Discipline**: Animate only `opacity` and `transform`. Never use global `animation-duration: 0.01ms` overrides.
- **Print Stylesheet (`@media print`)**: A4 page format (`14mm 15mm` margins), pure white background, stark black ink, interactive chrome hidden, `break-inside: avoid` on plates and metadata blocks, and constrained plate heights so drawings never split across page boundaries.

---

## 7. Privacy Policy (Public Repository)

This repository is public on GitHub. Never store or publish:
- Phone numbers or WhatsApp links
- Residential or street addresses
- Student ID numbers (NIM)
- NDA-restricted studio or client files

Only public-facing professional contact placeholders (email, LinkedIn URL, CV PDF link) are permitted.

---

## 8. Negative Constraints (Strictly Forbidden)

1. Font pairings: `Newsreader`, `Inter`, or `JetBrains Mono`.
2. Repetitive numbered section headings (`01 —`, `02 —`, `03 —`, `04 —`).
3. Reading progress bars.
4. Fake CSS material swatch cards.
5. AI-generated architectural renders (`generate_image` must not be used).
6. Cliché LLM phrases: `"quiet, climate-responsive"`, `"honest materiality"`, `"rooted in context and craft"`, `"reimagining"`, `"Rather than chasing X, I approach Y"`.
7. Tailwind CSS or utility-class frameworks.
8. Decorative accent colors (keep strictly `#FFFFFF`, `#F6F6F4`, `#0D0D0D`, and neutral grays).
