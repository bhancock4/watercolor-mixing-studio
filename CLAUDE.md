# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SLH Watercolor Mixing Studio — a palette workshop for exploring Daniel Smith watercolor paint mixing. Built for building a custom color library, curating palettes, and associating them with painting reference images. Deployed via GitHub Pages at https://bhancock4.github.io/watercolor-mixing-studio/

## Development

```bash
npm run dev       # Vite dev server at localhost:5173
npm test          # Run Vitest (all tests)
npm run test:watch # Vitest in watch mode
npm run build     # Type check + production build
npm run lint      # ESLint
```

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + Zustand (state) + Vitest (testing)

## Architecture

### Source structure (`src/`)

- **`types/paint.ts`** — All shared interfaces (`Paint`, `PaintState`, `MixDatum`, `PaintPosition`, etc.)
- **`data/`** — Static data: `paints.ts` (Daniel Smith catalog), `gaps.ts` (palette gap analysis), `validatedMixes.ts` (pre-validated pairs)
- **`lib/`** — Pure logic, zero DOM:
  - `colorMath.ts` — hex/RGB/HSL conversions, subtractive mixing (geometric mean in linear RGB), mix key generation
  - `geometry.ts` — convex hull (Andrew's monotone chain), point-in-hull, capsule containment, hull padding
  - `blendRenderer.ts` — IDW blend fill via offscreen canvas at 1/4 resolution
  - `persistence.ts` — localStorage wrappers (seam for future Supabase migration)
- **`hooks/usePaintStore.ts`** — Zustand store: paint state, selection, mix data, gamut orientation, blend mode. Persists to localStorage.
- **`components/`** — React components organized by area:
  - `gamut/` — `GamutCanvas` (imperative canvas via refs+useEffect), `drawGamut.ts` (pure drawing function), `GamutControls`, `BlendBar`
  - `mix/` — `MixPreview`, `RatioControl`, `MixActions`
  - `sidebar/` — `MixingMatrix`, `PaintList`, `PaletteActions`, `StatsBar`
  - `gap/` — `GapAnalysis`, `GapCard`

### Canvas rendering

`drawGamut()` in `components/gamut/drawGamut.ts` is a pure function — takes a `CanvasRenderingContext2D` + options, returns paint positions. All pixel sizes use scale factor `S = w/1040`. Drawing order: color wheel → crosshair → paint positions → gamut hull → blend fill → validated lines → gap zones → paint dots → mix point.

### State flow

User interaction → Zustand store action → React re-render → `drawGamut()` via useEffect → canvas update. localStorage persistence happens inside store actions.

### Legacy reference

`color-mixer.html` in the repo root is the original single-file app kept as reference. It is not served by Vite.

## Testing Rules

- **All new pure logic in `lib/` MUST have corresponding tests.** Tests live in `src/test/lib/`.
- **All new store actions SHOULD have tests** when they contain non-trivial logic.
- Tests run on every build via GitHub Actions CI. A failing test blocks merge.
- Use Vitest. Test files follow the pattern `*.test.ts` / `*.test.tsx`.
- Run `npm test` before committing.

## Tailwind Theme

Custom colors defined in `src/index.css` via `@theme`: `cream`, `brand` (green), `purple` (primary brand), `text`, `border`, `blend-accent`. Use these instead of hardcoded hex values.
