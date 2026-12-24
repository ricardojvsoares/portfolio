/**
 * Where everything in the galaxy sits, and where the camera stands to look at it.
 * The disc lies in the xz plane with its centre at the origin and a radius of about 15.
 * Plain data and arithmetic only: the renderer reads this, the page never needs Three.js.
 */
export type Vec3 = readonly [number, number, number];

export type Palette = "slate" | "sand" | "ice" | "rust" | "moon";

export type Body = {
  radius: number;
  palette: Palette;
  /** Picks the surface pattern. */
  seed: number;
  tilt?: number;
  /** Distance from the middle of the system, for moons and paired planets. */
  orbit?: number;
  speed?: number;
  phase?: number;
  /** Inner and outer radius. */
  ring?: readonly [number, number];
};

export type System = {
  at: Vec3;
  /** Direction towards its star. */
  light: Vec3;
  /** Tilt of the orbits, in radians. */
  plane: Vec3;
  /** Camera distance for a visit: away from the core, back along the route, and up. */
  visit: Vec3;
  bodies: Body[];
};

const moon = (orbit: number, radius: number, speed: number, phase: number, seed: number): Body => ({
  radius,
  orbit,
  speed,
  phase,
  seed,
  palette: "moon",
});

/** One system per project, keyed by its slug, in the order of the journey. A new project needs an entry here. */
export const systems = {
  // One small image that holds the server and its interface: a warm planet with a single moon close by.
  rustgres: {
    at: [5.4, 1.55, 9.35],
    light: [0.72, 0.42, -0.09],
    plane: [0.22, 0, -0.1],
    visit: [1.61, 0.28, 0.46],
    bodies: [{ radius: 0.42, palette: "rust", tilt: 0.24, seed: 31.2 }, moon(0.7, 0.055, 0.09, 0.4, 8)],
  },
  // An API surrounded by workers, a broker, a cache, storage and telemetry: a giant and its moons.
  "distributed-dotnet-backend": {
    at: [1.78, 1.6, 10.65],
    light: [0.71, 0.42, 0.17],
    plane: [0.32, -0.38, -0.04],
    visit: [1.92, 0.32, 0.59],
    bodies: [
      { radius: 0.44, palette: "slate", tilt: 0.32, seed: 3.1 },
      moon(0.74, 0.036, 0.11, 0, 9),
      moon(0.74, 0.026, 0.11, 2.6, 10),
      moon(0.98, 0.05, -0.075, 1.1, 11),
      moon(0.98, 0.03, -0.075, 4.4, 12),
      moon(1.28, 0.042, 0.05, 3.3, 13),
      moon(1.28, 0.028, 0.05, 5.6, 14),
    ],
  },
  // Migrations and runtime queries kept apart: two bodies around a shared centre.
  "dotnet-web-api": {
    at: [-2.06, 1.45, 10.6],
    light: [0.72, 0.3, 0.45],
    plane: [0.02, -0.32, 0.13],
    visit: [1.54, 0.28, 0.43],
    bodies: [
      { radius: 0.36, palette: "sand", tilt: 0.18, seed: 11.4, orbit: 0.12, speed: 0.05, phase: 3.6 },
      { radius: 0.15, palette: "ice", tilt: 0.1, seed: 5.2, orbit: 0.72, speed: 0.05, phase: 0.45 },
    ],
  },
  // Everything inside sits behind a guarded edge: a ringed planet.
  "nextjs-auth-dashboard": {
    at: [-5.64, 1.65, 9.21],
    light: [0.49, 0.5, 0.55],
    plane: [0.43, -0.21, -0.2],
    visit: [1.82, 0.35, 0.57],
    bodies: [{ radius: 0.37, palette: "ice", tilt: 0.42, seed: 21.7, ring: [0.52, 0.84] }],
  },
} as const satisfies Record<string, System>;

/** Stars of the career path, jobs and then studies, newest first. Keyed by the ids in profile.json. */
export const career = {
  plex4it: [-10.44, 1.25, 1.84],
  oddsgate: [-9.42, 1.5, -1.24],
  sunviauto: [-7.59, 1.3, -3.7],
  aveiro: [-5.09, 1.55, -5.37],
  portucalense: [-2.35, 1.3, -6.2],
} as const satisfies Record<string, Vec3>;

export type SystemId = keyof typeof systems;
export type CareerId = keyof typeof career;
/** What a view can make more or less present. Systems take a scale, the others an opacity. */
export type Layer = SystemId | "career" | "sky";

export type Shot = {
  from: Vec3;
  look: Vec3;
  roll?: number;
  /** Where the looked-at point lands on screen, from -1 to 1 on both axes. */
  frame: readonly [number, number];
  /** Direction of the lit side of the picture and how far the other side, where the words are, goes dark. */
  shade: Vec3;
  /** Brightness of the stars and of the gas. */
  gain?: number;
  exposure?: number;
  show?: Partial<Record<Layer, number>>;
};

/** `wide` puts the words beside the landmark, `tall` below it. */
export type Pose = { wide: Shot; tall: Shot };

const beside: Vec3 = [1.1, 0.1, 1];
const below: Vec3 = [0, 0.95, 0.82];

/** A camera position near a landmark that keeps the bright core on the right. */
function near([x, y, z]: Vec3, [out, back, up]: Vec3): Vec3 {
  const r = Math.hypot(x, z);
  const [ox, oz] = [x / r, z / r];
  return [x + ox * out + oz * back, y + up, z + oz * out - ox * back];
}

const everySystem = (scale: number): Shot["show"] => Object.fromEntries(Object.keys(systems).map((id) => [id, scale]));

/** Up close the systems are smaller than their distances suggest, which keeps the neighbours out of the picture. */
const show = { ...everySystem(0.7), career: 1 };

function visit({ at, visit: [out, back, up] }: { at: Vec3; visit: Vec3 }): Pose {
  return {
    wide: { from: near(at, [out, back, up]), look: at, frame: [0.36, 0.02], shade: beside, show },
    tall: { from: near(at, [out * 1.75, back * 1.75, up * 1.9]), look: at, frame: [0, 0.42], shade: below, show },
  };
}

function star(at: Vec3, [out, back, up]: Vec3): Pose {
  return {
    wide: { from: near(at, [out, back, up]), look: at, frame: [0.34, 0.1], shade: beside, exposure: 1.25, show },
    tall: { from: near(at, [out * 1.3, back * 1.3, up * 1.7]), look: at, frame: [0.1, 0.5], shade: below, exposure: 1.25, show },
  };
}

/** Middle of the constellations, and the way the camera faces them. */
export const sky = { center: [-4.5, 8.65, -9.3] as Vec3, forward: [6.5, -3.4, 21] as Vec3 };

/** Camera keyframes, in the order of the journey. The last one belongs to the contact page. */
export const poses = {
  origin: {
    wide: { from: [-5, 18.5, 28.5], look: [0, 0, 0], frame: [0.31, 0.2], shade: [0.6, 0.8, 0.8], exposure: 1.3, gain: 30 },
    tall: { from: [-10, 38, 36], look: [0, 0, 0], roll: 0.5, frame: [0.04, 0.4], shade: [0, 0.95, 0.8], exposure: 1.3, gain: 30 },
  },
  projects: {
    wide: { from: [9.89, 11.44, 16.76], look: [-0.85, 1.14, 11.67], frame: [0, 0], shade: beside, show: { ...everySystem(1.7), career: 1 } },
    tall: { from: [16.92, 22.39, 24.58], look: [1.62, -4.98, 10.72], frame: [0, 0], shade: below, show: { ...everySystem(1.9), career: 1 } },
  },
  rustgres: visit(systems.rustgres),
  "distributed-dotnet-backend": visit(systems["distributed-dotnet-backend"]),
  "dotnet-web-api": visit(systems["dotnet-web-api"]),
  "nextjs-auth-dashboard": visit(systems["nextjs-auth-dashboard"]),
  // Wide along the whole path, then close and low, then from above, then close again.
  plex4it: star(career.plex4it, [3.6, 2.9, 1.1]),
  oddsgate: star(career.oddsgate, [1.9, 1.7, 0.42]),
  sunviauto: star(career.sunviauto, [2.4, 2.4, 2.3]),
  aveiro: star(career.aveiro, [2.1, 1.7, 0.7]),
  portucalense: star(career.portucalense, [2.3, 1.9, 1.2]),
  technologies: {
    wide: {
      from: [-6.5, 8.6, -21],
      look: [0, 5.2, 0],
      frame: [0.3, 0.02],
      shade: [0.95, 0.1, 0.6],
      gain: 18,
      exposure: 0.8,
      show: { sky: 1, career: 1, ...everySystem(1) },
    },
    tall: {
      from: [-10.13, 11.65, -37.1],
      look: sky.center,
      frame: [0.02, 0.62],
      shade: below,
      gain: 20,
      exposure: 0.8,
      show: { sky: 1, career: 1, ...everySystem(1) },
    },
  },
  about: {
    wide: { from: [16, 13, -44], look: [0, 0, 0], roll: 0.12, frame: [0.42, -0.5], shade: [0.6, -0.8, 0.5], exposure: 0.9, gain: 24 },
    tall: { from: [20, 34, -84], look: [0, 0, 0], roll: 0.3, frame: [0.04, 0.58], shade: [0, 0.95, 0.75], exposure: 0.95, gain: 34 },
  },
  contact: {
    wide: { from: [38, 2.6, -24], look: [0, 0, 0], roll: -0.17, frame: [0, -0.68], shade: [0, -0.9, 0.45], exposure: 0.8, gain: 22 },
    tall: { from: [62, 7, -40], look: [0, 0, 0], roll: -0.2, frame: [0, 0.68], shade: [0, 0.95, 0.75], exposure: 0.8, gain: 26 },
  },
} as const satisfies Record<string, Pose>;

export type PoseId = keyof typeof poses;

export function isPose(id: string | null): id is PoseId {
  return id !== null && Object.hasOwn(poses, id);
}

export function isSystem(id: string | null): id is SystemId {
  return id !== null && Object.hasOwn(systems, id);
}

/** The project that a route is about, if any. */
export const projectOf = (path: string) => path.match(/^\/projects\/([^/]+)$/)?.[1] ?? null;

/** The view that belongs to a route, or null on the home page, where scrolling decides. */
export function poseForPath(path: string): PoseId | null {
  if (path === "/") return null;
  const slug = projectOf(path);
  if (isPose(slug)) return slug;
  return path === "/contact" ? "contact" : "about";
}
