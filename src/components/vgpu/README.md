# vgpu examples used on the portfolio

Adapted from vgpu's docs examples
(https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples, MIT).

- `adaptive-quality/`: the "Adaptive Quality" example, behind the
  "Four systems" heading (`systems-band.tsx`), greyscale with a dimmed teal
  tint. Unchanged apart from the GPU benchmark tables being served from
  `/detect-gpu/` instead of a CDN.
- `ocean-surface/`: the "FFT ocean surface" example, behind the closing
  section. Changes: lil-gui removed in favour of a `setParams()` API driven
  by the site's own controls; slow auto-rotate on by default; no
  wheel-to-zoom, so the backdrop never traps page scroll.
- `backdrop.tsx`: the wrapper that clips a scene to its section, fades its
  edges into the page, and only runs it while the section is near the
  viewport.

The hero ocean (`../ocean/`) is the "Particles ocean" example; see its README.
