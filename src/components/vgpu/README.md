# vgpu examples used on the portfolio

Both folders are adapted from vgpu's docs examples
(https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples, MIT).

- `adaptive-quality/`: the "Adaptive Quality" example, unchanged apart from
  the GPU benchmark tables being served from `/detect-gpu/` instead of a CDN.
- `ocean-surface/`: the "FFT ocean surface" example. Changes: lil-gui removed
  in favour of a `setParams()` API driven by the site's own controls; slow
  auto-rotate on by default; no wheel-to-zoom, so the backdrop never traps
  page scroll.
- `fluid/`: the "Interactive Fluid" example. Change: `installStirInput` can
  listen on a whole section, hover only (no pointer capture, touch-action left
  alone). It runs as one full-page layer (`fluid-page.tsx`) stirred from
  anywhere on the page, blended over the content without taking input. Dye
  colours are a purple / navy / green palette (`paletteColor` in
  `simulation.ts`, idle emitters in `advect-dye.wgsl`).

The hero ocean (`../ocean/`) is the "Particles ocean" example; see its README.
