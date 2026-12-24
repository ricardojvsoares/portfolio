import * as THREE from "three";

import { systems, type Body, type Palette, type SystemId, type Vec3 } from "@/lib/universe/layout";

import { additive, vector, type Pass, type Shared } from "./kit";
import type { Quality } from "./quality";
import * as glsl from "./shaders";

type Look = { deep: Vec3; mid: Vec3; pale: Vec3; air: Vec3; bands: 0 | 1 };

const looks: Record<Palette, Look> = {
  slate: { deep: [0.13, 0.17, 0.26], mid: [0.38, 0.46, 0.58], pale: [0.86, 0.89, 0.93], air: [0.45, 0.62, 0.95], bands: 1 },
  sand: { deep: [0.27, 0.17, 0.11], mid: [0.66, 0.5, 0.35], pale: [0.95, 0.86, 0.72], air: [1, 0.78, 0.52], bands: 1 },
  ice: { deep: [0.24, 0.26, 0.31], mid: [0.6, 0.63, 0.69], pale: [0.97, 0.98, 1], air: [0.72, 0.82, 1], bands: 0 },
  rust: { deep: [0.2, 0.1, 0.07], mid: [0.55, 0.33, 0.22], pale: [0.86, 0.66, 0.5], air: [1, 0.62, 0.42], bands: 0 },
  moon: { deep: [0.16, 0.16, 0.17], mid: [0.44, 0.43, 0.42], pale: [0.8, 0.79, 0.77], air: [0.3, 0.3, 0.34], bands: 0 },
};

/** Bodies above this radius get a detailed surface and an atmosphere. */
const LARGE = 0.1;

type System = {
  id: SystemId;
  group: THREE.Group;
  /** Radius that counts as a hit when someone points at the system. */
  reach: number;
  fade: { value: number };
  move: ((time: number) => void)[];
};

/** The projects: planets with their moons, pairs and rings. */
export function createSystems(pass: Pass, shared: Shared, quality: Quality) {
  const group = new THREE.Group();
  const large = new THREE.SphereGeometry(1, 96, 64);
  const small = new THREE.SphereGeometry(1, 32, 20);
  const surfaces: { body: Body; target: THREE.WebGLRenderTarget }[] = [];
  const base = { uShade: shared.uShade, uResolution: shared.uResolution };

  function addBody(system: System, body: Body, light: THREE.Vector3, withOrbit: boolean) {
    const look = looks[body.palette];
    const isLarge = body.radius > LARGE;
    const width = isLarge ? quality.surface : 128;
    const target = new THREE.WebGLRenderTarget(width, width / 2, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      wrapS: THREE.RepeatWrapping,
    });
    surfaces.push({ body, target });

    const uniforms = {
      ...base,
      uSurface: { value: target.texture },
      uWidth: { value: width },
      uLight: { value: light },
      uAir: { value: vector(look.air) },
      uCenter: { value: new THREE.Vector3() },
      uRing: { value: new THREE.Vector2(...(body.ring ?? [0, 0])) },
      uRingNormal: { value: new THREE.Vector3(0, 1, 0) },
      uRelief: { value: look.bands ? 1.2 : 3.2 },
      uUnit: { value: 1 },
      uFade: system.fade,
    };

    const holder = new THREE.Group();
    holder.rotation.z = body.tilt ?? 0;
    system.group.add(holder);

    const planet = new THREE.Mesh(
      isLarge ? large : small,
      new THREE.ShaderMaterial({ vertexShader: glsl.planetVertex, fragmentShader: glsl.planetFragment, uniforms, toneMapped: false }),
    );
    planet.scale.setScalar(body.radius);
    holder.add(planet);

    if (isLarge) {
      const air = new THREE.Mesh(
        large,
        new THREE.ShaderMaterial({ vertexShader: glsl.planetVertex, fragmentShader: glsl.airFragment, uniforms, side: THREE.BackSide, ...additive }),
      );
      air.scale.setScalar(body.radius * 1.065);
      holder.add(air);
    }

    if (body.ring) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(body.ring[0], body.ring[1], 160, 1),
        new THREE.ShaderMaterial({
          vertexShader: glsl.planetVertex,
          fragmentShader: glsl.ringFragment,
          uniforms: { ...uniforms, uBody: { value: body.radius }, uTint: { value: new THREE.Vector3(0.62, 0.66, 0.74) } },
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneMinusSrcAlphaFactor,
          toneMapped: false,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      holder.add(ring);
      holder.updateWorldMatrix(true, true);
      uniforms.uRingNormal.value.transformDirection(holder.matrixWorld);
    }

    const head = { value: 0 };
    const distance = body.orbit ?? 0;
    if (withOrbit) {
      const points = 220;
      const angles = Float32Array.from({ length: points }, (_, i) => (i / (points - 1)) * Math.PI * 2);
      const positions = Float32Array.from({ length: points * 3 }, (_, i) => {
        const angle = angles[Math.floor(i / 3)];
        return i % 3 === 0 ? Math.cos(angle) * distance : i % 3 === 2 ? Math.sin(angle) * distance : 0;
      });
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
      const material = new THREE.ShaderMaterial({
        vertexShader: glsl.orbitVertex,
        fragmentShader: glsl.lineFragment,
        uniforms: { ...base, uTint: { value: new THREE.Vector3(0.36, 0.43, 0.54) }, uFade: system.fade, uHead: head },
        ...additive,
      });
      system.group.add(new THREE.Line(geometry, material));
    }

    system.move.push((time) => {
      const angle = (body.phase ?? 0) + time * (body.speed ?? 0);
      holder.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
      head.value = angle;
      planet.rotation.y = body.seed + time * 0.02;
      planet.getWorldPosition(uniforms.uCenter.value);
      uniforms.uUnit.value = system.group.scale.x;
    });
  }

  const all = (Object.keys(systems) as SystemId[]).map((id) => {
    const { at, light, plane, bodies }: { at: Vec3; light: Vec3; plane: Vec3; bodies: readonly Body[] } = systems[id];
    const system: System = {
      id,
      group: new THREE.Group(),
      reach: Math.max(...bodies.map((body) => body.ring?.[1] ?? (body.radius > LARGE ? (body.orbit ?? 0) + body.radius : 0))),
      fade: { value: 1 },
      move: [],
    };
    system.group.position.set(...at);
    system.group.rotation.set(plane[0], plane[1], plane[2]);
    system.group.updateMatrixWorld();
    group.add(system.group);
    const drawn = new Set<number>();
    for (const body of bodies) {
      const withOrbit = body.orbit !== undefined && !drawn.has(body.orbit);
      if (body.orbit !== undefined) drawn.add(body.orbit);
      addBody(system, body, vector(light).normalize(), withOrbit);
    }
    return system;
  });

  const point = new THREE.Vector3();
  const edge = new THREE.Vector3();

  return {
    group,

    /** Paints every surface once, one per frame. */
    async prepare(breathe: () => Promise<void>) {
      const material = new THREE.ShaderMaterial({
        vertexShader: glsl.fullscreenVertex,
        fragmentShader: glsl.surfaceFragment,
        uniforms: {
          uDeep: { value: new THREE.Vector3() },
          uMid: { value: new THREE.Vector3() },
          uPale: { value: new THREE.Vector3() },
          uBands: { value: 0 },
          uSeed: { value: 0 },
        },
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      await pass.compile(material);
      for (const { body, target } of surfaces) {
        const { deep, mid, pale, bands } = looks[body.palette];
        const { uDeep, uMid, uPale, uBands, uSeed } = material.uniforms;
        uDeep.value.set(...deep);
        uMid.value.set(...mid);
        uPale.value.set(...pale);
        uBands.value = bands;
        uSeed.value = body.seed;
        pass.draw(material, target);
        if (body.radius > LARGE) await breathe();
      }
      material.dispose();
    },

    /** `size` gives each system's scale and `highlight` the one that stands out, if any. */
    update(time: number, dt: number, size: (id: SystemId) => number, highlight: SystemId | null) {
      for (const system of all) {
        const scale = size(system.id);
        system.group.visible = scale > 0.004;
        if (!system.group.visible) continue;
        system.group.scale.setScalar(scale);
        const goal = highlight && highlight !== system.id ? 0.25 : 1;
        system.fade.value += (goal - system.fade.value) * (1 - Math.exp(-dt * 5));
        system.group.updateMatrixWorld();
        for (const move of system.move) move(time);
      }
    },

    /** The system under a point on screen, in pixels. */
    at(camera: THREE.PerspectiveCamera, x: number, y: number, width: number, height: number): SystemId | null {
      let found: SystemId | null = null;
      let closest = Infinity;
      for (const { id, group: { visible, position, scale }, reach } of all) {
        if (!visible || scale.x < 0.5) continue;
        point.copy(position).project(camera);
        if (point.z > 1) continue;
        edge.set(reach * scale.x, 0, 0).applyQuaternion(camera.quaternion).add(position).project(camera);
        const [px, py] = [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height];
        const radius = Math.max(24, Math.hypot(((edge.x - point.x) / 2) * width, ((edge.y - point.y) / 2) * height));
        const distance = Math.hypot(px - x, py - y) / radius;
        if (distance < 1 && distance < closest) {
          closest = distance;
          found = id;
        }
      }
      return found;
    },

    dispose() {
      for (const { target } of surfaces) target.dispose();
    },
  };
}
