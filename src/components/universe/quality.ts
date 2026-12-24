export type Quality = {
  stars: number;
  bulge: number;
  sky: number;
  /** Side of the density map, in pixels. */
  map: number;
  /** Samples along each ray through the gas. */
  steps: number;
  /** Pixel budget of the gas layer, whatever the screen size. */
  gasPixels: number;
  /** Upper limit for the device pixel ratio. */
  dpr: number;
  /** Width of a planet's surface texture. */
  surface: number;
};

const desktop: Quality = { stars: 110_000, bulge: 14_000, sky: 3_600, map: 2048, steps: 64, gasPixels: 800_000, dpr: 2, surface: 1024 };
const tablet: Quality = { stars: 60_000, bulge: 9_000, sky: 2_600, map: 1024, steps: 48, gasPixels: 420_000, dpr: 1.5, surface: 1024 };
const phone: Quality = { stars: 34_000, bulge: 6_000, sky: 1_600, map: 1024, steps: 36, gasPixels: 240_000, dpr: 1.75, surface: 512 };

export function chooseQuality(): Quality {
  if (Math.min(screen.width, screen.height) < 600) return phone;
  const modest = navigator.hardwareConcurrency <= 4 || matchMedia("(pointer: coarse)").matches;
  return modest ? tablet : desktop;
}
