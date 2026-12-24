import * as THREE from "three";

import { relatedTo, technologies, type Technology } from "@/data/technologies";
import { career, sky, systems, type CareerId, type Palette, type SystemId, type Vec3 } from "@/lib/universe/layout";

import { additive, seeded, vector, type Shared } from "./kit";
import * as glsl from "./shaders";

const LINE = new THREE.Vector3(0.66, 0.78, 0.98);

/** Middle of each constellation, seen from the camera: right and up. */
const anchors = [
  [-2.15, 0.95],
  [0.05, 1.3],
  [2.3, 0.85],
  [-2.35, -0.95],
  [-0.1, -0.75],
  [2.15, -1.1],
] as const;

const tints: Record<Palette, Vec3> = {
  slate: [0.72, 0.84, 1],
  sand: [1, 0.87, 0.7],
  ice: [0.94, 0.96, 1],
  rust: [1, 0.74, 0.56],
  moon: [1, 1, 1],
};

const places: Record<string, Vec3> = {
  ...career,
  ...Object.fromEntries(Object.entries(systems).map(([id, { at }]) => [id, at])),
};

type Star = Technology & { at: THREE.Vector3 };

/** Strings the technologies of each group along a loose loop, so a new one finds its own place. */
function placeTechnologies() {
  const forward = vector(sky.forward).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward);
  const stars: Star[] = [];
  const links: [number, number][] = [];
  technologies.forEach((group, index) => {
    const random = seeded(101 + index * 17);
    const [x, y] = anchors[index % anchors.length];
    const start = random() * 2 * Math.PI;
    const turn = ((random() > 0.5 ? 1 : -1) * 4.9) / group.items.length;
    group.items.forEach((item, i) => {
      const angle = start + i * turn;
      const radius = 0.46 + 0.36 * random();
      const at = vector(sky.center)
        .addScaledVector(right, x + Math.cos(angle) * radius * 1.12)
        .addScaledVector(up, y + Math.sin(angle) * radius * 0.86)
        .addScaledVector(forward, (random() - 0.5) * 1.6);
      stars.push({ ...item, at });
      if (i > 0) links.push([stars.length - 2, stars.length - 1]);
    });
  });
  return { stars, links };
}

/** Everything drawn as points of light: the career path, a light on each project, and the technologies. */
export function createStars(shared: Shared) {
  const group = new THREE.Group();

  function addGlows(positions: THREE.Vector3[], tint: (index: number) => Vec3) {
    const geometry = new THREE.BufferGeometry().setFromPoints(positions);
    const glow = new THREE.BufferAttribute(new Float32Array(positions.length * 2), 2);
    geometry.setAttribute("aTint", new THREE.BufferAttribute(Float32Array.from(positions.flatMap((_, i) => [...tint(i)])), 3));
    geometry.setAttribute("aGlow", glow);
    const fade = { value: 1 };
    const material = new THREE.ShaderMaterial({
      vertexShader: glsl.beaconVertex,
      fragmentShader: glsl.beaconFragment,
      uniforms: { uFade: fade, uPixel: shared.uPixel, uResolution: shared.uResolution },
      ...additive,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    group.add(points);
    return { points, glow, fade };
  }

  function addLines(geometry: THREE.BufferGeometry, light: Float32Array, kind: typeof THREE.Line) {
    const attribute = new THREE.BufferAttribute(light, 1);
    geometry.setAttribute("aLight", attribute);
    const fade = { value: 1 };
    const material = new THREE.ShaderMaterial({
      vertexShader: glsl.linkVertex,
      fragmentShader: glsl.linkFragment,
      uniforms: { uTint: { value: LINE }, uFade: fade, uShade: shared.uShade },
      ...additive,
    });
    const lines = new kind(geometry, material);
    lines.frustumCulled = false;
    group.add(lines);
    return { lines, light: attribute, fade };
  }

  // The career path runs through its stars and fades out before the first and after the last.
  const careerIds = Object.keys(career) as CareerId[];
  const stations = careerIds.map((id) => vector(career[id]));
  const beyond = (end: THREE.Vector3, inner: THREE.Vector3, reach: number) =>
    end.clone().add(end.clone().sub(inner).multiplyScalar(reach)).setY(end.y - 0.5);
  const route = new THREE.CatmullRomCurve3([
    beyond(stations[0], stations[1], 1.4),
    ...stations,
    beyond(stations[stations.length - 1], stations[stations.length - 2], 1.1),
  ]).getSpacedPoints(260);
  const path = addLines(
    new THREE.BufferGeometry().setFromPoints(route),
    Float32Array.from(route, (_, i) => 0.5 * Math.min(1, i / 42, (260 - i) / 42)),
    THREE.Line,
  );
  const careerTints: Vec3[] = [[1, 0.95, 0.88], [0.84, 0.91, 1], [1, 0.88, 0.74], [0.93, 0.95, 1]];
  const careerStars = addGlows(stations, (i) => careerTints[i % careerTints.length]);

  // From afar a project is a light in its own colour. Up close the system itself takes over.
  const systemIds = Object.keys(systems) as SystemId[];
  const beacons = addGlows(
    systemIds.map((id) => vector(systems[id].at)),
    (i) => tints[systems[systemIds[i]].bodies[0].palette],
  );

  const { stars, links } = placeTechnologies();
  const techStars = addGlows(stars.map((star) => star.at), () => [0.88, 0.93, 1]);
  const techLinks = addLines(
    new THREE.BufferGeometry().setFromPoints(links.flatMap(([a, b]) => [stars[a].at, stars[b].at])),
    new Float32Array(links.length * 2),
    THREE.LineSegments,
  );
  const mostUses = Math.max(...stars.map((star) => star.usedIn.length));
  const beamEnds = new THREE.BufferAttribute(new Float32Array(mostUses * 6), 3);
  const beams = addLines(
    new THREE.BufferGeometry().setAttribute("position", beamEnds),
    new Float32Array(mostUses * 2),
    THREE.LineSegments,
  );

  let chosen: Star | null = null;
  let growth = 0;
  const end = new THREE.Vector3();

  let related = new Set<string>();
  const isRelated = (star: Star) => !chosen || related.has(star.name);

  return {
    group,

    /** `layer` gives how present the career path, the sky and each system are. */
    update(dt: number, layer: (id: SystemId | "career" | "sky") => number, technology: string | null) {
      const step = 1 - Math.exp(-dt * 9);
      const ease = (attribute: THREE.BufferAttribute, index: number, goal: number) => {
        attribute.array[index] += (goal - attribute.array[index]) * step;
      };

      const next = stars.find((star) => star.name === technology) ?? null;
      if (next !== chosen) {
        chosen = next;
        related = relatedTo(technology);
        growth = 0;
      }
      growth += (1 - growth) * (1 - Math.exp(-dt * 4.5));
      const uses = chosen?.usedIn as readonly string[] | undefined;

      const careerFade = layer("career");
      path.fade.value = careerFade;
      careerStars.fade.value = careerFade;
      path.lines.visible = careerStars.points.visible = careerFade > 0.002;
      careerIds.forEach((id, i) => {
        careerStars.glow.array[i * 2] = i === 0 ? 1.15 : 1;
        ease(careerStars.glow, i * 2 + 1, uses ? (uses.includes(id) ? 1.15 : 0.35) : 0.96);
      });
      careerStars.glow.needsUpdate = true;

      systemIds.forEach((id, i) => {
        beacons.glow.array[i * 2] = 0.8;
        const distant = 0.5 * (1 - Math.min(1, layer(id) * 1.6));
        ease(beacons.glow, i * 2 + 1, uses?.includes(id) ? 1 : distant);
      });
      beacons.glow.needsUpdate = true;

      const skyFade = layer("sky");
      for (const { fade } of [techStars, techLinks, beams]) fade.value = skyFade;
      techStars.points.visible = techLinks.lines.visible = beams.lines.visible = skyFade > 0.002;
      if (!techStars.points.visible) return;

      stars.forEach((star, i) => {
        const size = star === chosen ? 0.5 : 0.24 + 0.035 * star.usedIn.length;
        const light = star === chosen ? 1.15 : isRelated(star) ? (chosen ? 0.95 : 0.8) : 0.2;
        ease(techStars.glow, i * 2, size);
        ease(techStars.glow, i * 2 + 1, light);
      });
      techStars.glow.needsUpdate = true;

      links.forEach(([a, b], i) => {
        const light = !chosen ? 0.3 : isRelated(stars[a]) && isRelated(stars[b]) ? 0.5 : 0.07;
        ease(techLinks.light, i * 2, light);
        ease(techLinks.light, i * 2 + 1, light);
      });
      techLinks.light.needsUpdate = true;

      // Beams grow from the star to every project and job that uses it.
      for (let i = 0; i < mostUses; i++) {
        const place = chosen && i < chosen.usedIn.length ? places[chosen.usedIn[i]] : null;
        if (chosen && place) {
          end.copy(chosen.at).lerp(vector(place), growth);
          beamEnds.setXYZ(i * 2, chosen.at.x, chosen.at.y, chosen.at.z);
          beamEnds.setXYZ(i * 2 + 1, end.x, end.y, end.z);
        }
        beams.light.setX(i * 2, place ? 0.6 : 0);
        beams.light.setX(i * 2 + 1, place ? 0.25 : 0);
      }
      beamEnds.needsUpdate = beams.light.needsUpdate = true;
    },

    /** Where the chosen technology is, for its label. */
    position: () => chosen?.at ?? null,
  };
}
