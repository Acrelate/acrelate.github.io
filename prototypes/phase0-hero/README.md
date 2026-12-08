# Phase 0 Hero 2.0 Interactive Prototypes

Throwaway UI prototype branch (`prototype/phase0-hero-directions`) for Issue #1 (`[Website 2.0] 创意技术工作室官网视觉与交互升级规划`).

## Run locally

```bash
npm run fonts # once, if public/fonts is not generated yet
node prototypes/phase0-hero/server.mjs
```

Open:
- Variant A: `http://127.0.0.1:4325/?variant=a` — Liquid obsidian & iridescent blown-glass sculpture (Immersive Garden × Unseen Studio)
- Variant B: `http://127.0.0.1:4325/?variant=b` — 14,000-particle volumetric AL constellation & FBM atmospheric field (Active Theory × Resn)

## Phase 0 Decision

- **Selected direction**: **Variant B** (volumetric AL particle constellation + exhibition-stage Hero layout), paired with the light/dark rhythm `Void (#08090D)` Hero → `Paper (#F1F0EC)` Selected Works → `Void (#08090D)` Experiments Gallery → Studio Statement.
- **Phase 2 motion**: Adopt `gsap` + `ScrollTrigger` with `gsap.matchMedia()`.
- **Attribution**: `SnowLine` (`Cold Smoke`) corrected to `upstream` (`huiskylabs/cold-smoke`, MIT, Copyright Huisky).
