# Musakui — Victorian Kanji Studio

A Victorian-styled Japanese kanji, kana, and grammar learning web application built with React, TypeScript, Tailwind CSS, and Framer Motion.

**Live Demo:** https://suyashsingh667.github.io/musakui/

## Features

- **Today & Kanji Jar (`#today`)**: Interactive physics-inspired Kanji Jar holding all learned kanji, with JLPT level filters (`N5`–`N1`) that highlight matching kanji inside the jar and a **Review Kanjis** quiz (up to 8 random learned kanji per session with a 1-day review cooldown).
- **Learning Path (`#path`)**: Separate progressive paths for `N5`, `N4`, `N3`, `N2`, and `N1`, unlocking each stop sequentially while remembering your last active stage.
- **Brush Studio (`#studio`)**: Pressure- and velocity-sensitive HTML5 brush canvas for practicing kanji strokes (`N5`–`N1`) and kana, featuring animated stroke demos, story-based mnemonics with color-coded radical components, and synchronized voice narration.
- **Scroll (`#scroll`)**: Visualizes all practiced kanji for each JLPT level on a traditional scroll with one-click PNG export (`Save Scroll`).
- **Grammar & Patterns (`#grammar`)**:
  - **Particles**, **Endings**, **Kosoado** demonstratives, and interactive **Practice Drills**.
  - Detailed **N5** (73 patterns), **N4** (88 patterns), and **N3** (125 patterns) grammar guides with meanings and Japanese + English example sentences (`N2` and `N1` coming soon).
- **Search (`#search`)**: Browse and filter kanji across `N5`–`N1` by character, meaning, or reading.
- **Light & Dark Theme**: Instant light/dark theme toggle persisted in `localStorage`.

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Testing:** Vitest, Testing Library, jsdom
- **Deployment:** GitHub Actions → GitHub Pages

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD workflow
└── web/
    ├── index.html
    ├── vite.config.ts
    ├── public/
    │   ├── musakui-logo.svg       # App favicon
    │   └── assets/
    │       ├── data/              # Kanji, kana, grammar, and reading datasets
    │       └── sounds/            # Brush & feedback audio assets
    └── src/
        ├── App.tsx                # Top-level navigation, theme toggle, routing
        ├── core/                  # SRS scheduling, progress persistence, sound engine
        ├── data/                  # Dataset loaders & N5/N4/N3 grammar patterns
        ├── engines/               # BrushCanvas stroke evaluator & demo player
        ├── features/              # Today, Path, Studio, Scroll, Grammar, Search, Review
        └── types/                 # TypeScript interfaces
```

## Local Development

```bash
cd web
npm install
npm run dev
```

### Run Tests & Production Build

```bash
cd web
npm test
npm run build
```

## Deployment

Pushing to `main` automatically runs tests, builds `web/` with `VITE_BASE=/musakui/`, and deploys `web/dist` to GitHub Pages via `.github/workflows/deploy.yml`.
