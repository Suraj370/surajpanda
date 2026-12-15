import { clock, frameLoop, surface, type Gpu, type Surface } from "vgpu";
import { orbit } from "vgpu/scene";

import {
  createOceanCamera,
  resizeOceanCamera,
  updateOceanCamera,
  type OceanCamera,
} from "./camera";
import { installOrbitInput } from "./orbit-input";
import { buildOcean, OCEAN_CAMERA, type OceanScene } from "./scene";

interface RendererOptions {
  readonly canvas: HTMLCanvasElement;
}

interface ViewSettings {
  autoRotate: boolean;
  rotateSpeed: number;
}

/** Portfolio change: lil-gui replaced by a typed API for the site's own controls. */
export type OceanSurfaceParams = import("./scene").OceanParams;
/** Params whose change needs a new initial spectrum (the rest are read per frame). */
const SPECTRUM_KEYS = new Set<keyof OceanSurfaceParams>(["windSpeed", "windAngle", "amplitude", "patchSize"]);

export function createRenderer({ canvas }: RendererOptions) {
  let disposed = false;
  let failed = false;
  let gpu: Gpu | undefined;
  let output: Surface | undefined;
  let scene: OceanScene | undefined;
  let camera: OceanCamera | undefined;
  let input: ReturnType<typeof installOrbitInput> | undefined;
  let loop: { stop(): void } | undefined;
  let unsubscribeResize: (() => void) | undefined;
  const view: ViewSettings = { autoRotate: true, rotateSpeed: 0.05 };
  const pending: Partial<OceanSurfaceParams> = {};

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    runCleanups([
      () => loop?.stop(),
      () => unsubscribeResize?.(),
      () => input?.dispose(),
      () => gpu?.dispose(),
    ]);
  }

  function fail(error: unknown): never {
    failed = true;
    try {
      dispose();
    } catch {
      // Teardown must not replace the render, resize, or initialization error.
    }
    throw error;
  }

  function guard<T>(action: () => T): T {
    try {
      return action();
    } catch (error) {
      return fail(error);
    }
  }

  function resizeScene(): void {
    guard(() => {
      if (!scene || !camera || !output) return;
      scene.resize(output.size);
      resizeOceanCamera(camera, output.size[0] / output.size[1]);
    });
  }

  const initialize = async () => {
    const { init } = await import("vgpu");
    if (disposed) return;
    const nextGpu = await init();
    if (disposed) {
      nextGpu.dispose();
      return;
    }

    gpu = nextGpu;
    output = surface(gpu, canvas, { dpr: [1, 2] });
    scene = buildOcean(gpu, output.size);
    camera = createOceanCamera({
      ...OCEAN_CAMERA,
      aspect: output.size[0] / output.size[1],
    });
    input = installOrbitInput(canvas, camera.goal);
    setParams(pending);
    unsubscribeResize = output.onResize(resizeScene);

    const time = clock(gpu);
    loop = frameLoop(gpu, (currentFrame) => {
      guard(() => {
        if (disposed || !output || !scene || !camera || !input) return;
        const dt = time.deltaTime;
        if (view.autoRotate) {
          orbit(camera.goal, dt * view.rotateSpeed, 0, {
            minPitch: -0.05,
            maxPitch: 1.35,
            minDistance: 20,
            maxDistance: 700,
          });
        }
        updateOceanCamera(camera, dt);
        scene.simulate(dt);
        scene.updateCamera(camera.viewProjection, camera.pose.position);
        currentFrame.pass({ target: scene.hdr, clear: scene.clear }, (pass) => {
          pass.draw(scene!.skydome);
          pass.draw(scene!.ocean);
        });
        currentFrame.pass(output, scene.composite);
      });
    });
  };

  const ready = initialize().catch((error: unknown) => {
    if (disposed && !failed) return;
    fail(error);
  });

  function setParams(next: Partial<OceanSurfaceParams>): void {
    if (!scene) {
      Object.assign(pending, next);
      return;
    }
    Object.assign(scene.params, next);
    if (Object.keys(next).some((k) => SPECTRUM_KEYS.has(k as keyof OceanSurfaceParams))) {
      guard(() => scene?.rebuildSpectrum());
    }
  }

  return { ready, dispose, setParams };
}

function runCleanups(cleanups: readonly (() => void)[]): void {
  const errors: unknown[] = [];
  for (const cleanup of cleanups) {
    try {
      cleanup();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length) throw errors[0];
}
