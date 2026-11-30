<div align="center">
  <img src="public/brand/symbol.svg" alt="Aurea symbol" width="104">

  <h1>AUREA</h1>
  <p><strong>Digital Classicism. The art of intelligence.</strong></p>
  <p>Scroll-driven landing page for Aurea — an independent AI research lab building compact, specialized models for real code.</p>
</div>

<p align="center">
  <a href="#about">About</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#structure">Structure</a> ·
  <a href="#notes">Notes</a>
</p>

## About

Aurea distills specialized models for code: form emerges from measured constraints, not from scale. This repository holds the public landing page — a one-page cinematic scroll experience with a WebGL stage, scroll-scrubbed film sequences and a request-access form.

The visual direction is inspired by [pear.no](https://pear.no).

## Getting started

Requires [Bun](https://bun.sh) (see `packageManager` in `package.json`) or Node.js 20+.

```bash
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Production build:

```bash
bun run build
bun start
```

## Structure

```text
src/
├── app/          App Router: layout, page, globals.css and POST /api/apply
├── components/   AureaStage — the scroll-driven stage
└── lib/          content.ts (all copy), stageEngine.ts, shaders.ts (WebGL)
public/
├── brand/        wordmark and symbol
├── fonts/        editorial, functional and IBM Plex Mono
├── art/          vertical plate artwork
└── films/        frame sequences and hero/footer loops used by the stage
```

## Notes

- `public/films/` is part of the page — the frame sequences are scrubbed by scroll position — so the repository is intentionally media-heavy (~180 MB).
- `POST /api/apply` validates name, email and message, with a honeypot field. It stores nothing; wire it to your email or CRM provider.
- `prefers-reduced-motion` pauses autoplay and scrub effects.
