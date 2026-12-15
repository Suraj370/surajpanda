# Ocean hero

Adapted from vgpu's "Particles ocean" example
(https://github.com/vercel-labs/vgpu/tree/main/apps/docs/examples/fft-ocean, MIT).

The WGSL shaders, `camera.ts`, `ocean-graph.ts` and `tuning.ts` are upstream
copies. Portfolio changes:

- `particles.wgsl`: a sampling stride in `world.w` so the Low tier draws a
  quarter of the particles.
- `renderer.ts`: rewritten around two quality tiers (High / Low) that swap
  once, with the new tier's graph built and compiled before it replaces the
  old one; a pause when the hero is off-screen or the tab is hidden.
- `quality.ts`: the tier controller, inspired by vgpu's "Adaptive Quality"
  example: starts High and downgrades once on low battery or sustained frame
  drops, and reports why.
