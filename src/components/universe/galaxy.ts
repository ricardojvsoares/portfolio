import * as THREE from "three";

import { additive, seeded, type Pass, type Shared } from "./kit";
import type { Quality } from "./quality";
import * as glsl from "./shaders";

const BAR = 0.32; // Angle of the central bar, as in the shaders.
const CLOUD = 64;
const TILES = 4;
/** Milliseconds of each frame that the gas may take. */
const GAS_TIME = 5;

const flat = { depthTest: false, depthWrite: false, toneMapped: false };

/** The spiral itself: gas and dust drawn behind everything, and three clouds of stars. */
export function createGalaxy(renderer: THREE.WebGLRenderer, pass: Pass, shared: Shared, quality: Quality) {
  const group = new THREE.Group();

  const map = new THREE.WebGLRenderTarget(quality.map, quality.map, {
    depthBuffer: false,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const cloud = new THREE.WebGL3DRenderTarget(CLOUD, CLOUD, CLOUD, {
    depthBuffer: false,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
  });
  cloud.texture.wrapR = THREE.RepeatWrapping;
  const gas = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });

  const mapMaterial = new THREE.ShaderMaterial({ vertexShader: glsl.fullscreenVertex, fragmentShader: glsl.mapFragment, ...flat });
  const cloudMaterial = new THREE.ShaderMaterial({
    vertexShader: glsl.fullscreenVertex,
    fragmentShader: glsl.cloudFragment,
    uniforms: { uSlice: { value: 0 } },
    ...flat,
  });
  const gasMaterial = new THREE.ShaderMaterial({
    vertexShader: glsl.fullscreenVertex,
    fragmentShader: glsl.gasFragment(quality.steps),
    uniforms: {
      uMap: { value: map.texture },
      uCloud: { value: cloud.texture },
      uInvProjection: { value: new THREE.Matrix4() },
      uCameraWorld: { value: new THREE.Matrix4() },
      uCamera: { value: new THREE.Vector3() },
      uExposure: { value: 1 },
    },
    ...flat,
  });
  const compositeMaterial = new THREE.ShaderMaterial({
    vertexShader: glsl.fullscreenVertex,
    fragmentShader: glsl.gasCompositeFragment,
    uniforms: { uGas: { value: gas.texture }, uTexel: { value: new THREE.Vector2() }, uShade: shared.uShade },
    ...flat,
  });
  const composite = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compositeMaterial);
  composite.renderOrder = -10;
  composite.frustumCulled = false;
  group.add(composite);

  const random = seeded(7);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random() * 0.9999)) * Math.cos(2 * Math.PI * random());

  function addStars(attributes: Record<string, [Float32Array, number]>, vertexShader: string) {
    const geometry = new THREE.BufferGeometry();
    for (const [name, [values, size]] of Object.entries(attributes)) {
      geometry.setAttribute(name, new THREE.BufferAttribute(values, size));
    }
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: glsl.starFragment,
      uniforms: { uMap: { value: map.texture }, uShade: shared.uShade, uPixel: shared.uPixel, uGain: shared.uGain, uTime: shared.uTime },
      ...additive,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    group.add(points);
    return points;
  }

  const orbit = new Float32Array(quality.stars * 4);
  const temperature = new Float32Array(quality.stars);
  for (let i = 0; i < quality.stars; i++) {
    let radius: number;
    do radius = -4.3 * Math.log((1 - random()) * (1 - random()));
    while (radius > 17 || radius < 0.5);
    orbit.set([radius, random() * 2 * Math.PI, gauss(), Math.min(26, 0.5 * (1 - random()) ** (-1 / 1.25))], i * 4);
    temperature[i] = THREE.MathUtils.clamp(0.42 + gauss() * 0.24, 0, 1);
  }
  const disc = addStars(
    { position: [new Float32Array(quality.stars * 3), 3], aOrbit: [orbit, 4], aTemperature: [temperature, 1] },
    glsl.starVertex,
  );

  /** A random direction, evenly spread over the sphere. */
  const direction = () => {
    const y = random() * 2 - 1;
    const angle = random() * 2 * Math.PI;
    const flatRadius = Math.sqrt(1 - y * y);
    return [flatRadius * Math.cos(angle), y, flatRadius * Math.sin(angle)] as const;
  };

  const bulge = new Float32Array(quality.bulge * 3);
  const bulgeLook = new Float32Array(quality.bulge * 2);
  for (let i = 0; i < quality.bulge; i++) {
    const radius = -0.62 * Math.log((1 - random()) * (1 - random()));
    const [dx, dy, dz] = direction();
    const [x, z] = [radius * dx * 1.75, radius * dz * 0.86];
    bulge.set([x * Math.cos(BAR) + z * Math.sin(BAR), radius * dy * 0.62, z * Math.cos(BAR) - x * Math.sin(BAR)], i * 3);
    bulgeLook.set([Math.min(9, 0.32 * (1 - random()) ** (-1 / 1.4)), random()], i * 2);
  }
  addStars({ position: [bulge, 3], aLook: [bulgeLook, 2] }, glsl.bulgeVertex);

  const sky = new Float32Array(quality.sky * 3);
  const skyLook = new Float32Array(quality.sky * 2);
  for (let i = 0; i < quality.sky; i++) {
    sky.set(direction().map((v) => v * 400), i * 3);
    skyLook.set([random() ** 4.2, random()], i * 2);
  }
  addStars({ position: [sky, 3], aLook: [skyLook, 2] }, glsl.skyVertex);

  let budget = quality.gasPixels;
  const size = new THREE.Vector2(2, 2);

  function resize(width: number, height: number) {
    size.set(width, height);
    const scale = Math.min(0.75, Math.sqrt(budget / (width * height)));
    const [w, h] = [Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale))];
    gas.setSize(w, h);
    compositeMaterial.uniforms.uTexel.value.set(1 / w, 1 / h);
  }

  return {
    group,
    resize,

    /** Draws the density maps once, a piece per frame, so the page never stalls while it loads. */
    async prepare(breathe: () => Promise<void>) {
      await Promise.all([mapMaterial, cloudMaterial, gasMaterial].map(pass.compile));
      map.texture.generateMipmaps = false;
      map.scissorTest = true;
      const tile = quality.map / TILES;
      for (let i = 0; i < TILES * TILES; i++) {
        map.scissor.set((i % TILES) * tile, Math.floor(i / TILES) * tile, tile, tile);
        map.texture.generateMipmaps = i === TILES * TILES - 1;
        pass.draw(mapMaterial, map);
        await breathe();
      }
      cloud.texture.generateMipmaps = false;
      for (let slice = 0; slice < CLOUD; slice++) {
        cloudMaterial.uniforms.uSlice.value = (slice + 0.5) / CLOUD;
        cloud.texture.generateMipmaps = slice === CLOUD - 1;
        pass.draw(cloudMaterial, cloud, slice);
      }
      mapMaterial.dispose();
      cloudMaterial.dispose();
      await breathe();
    },

    /** Times the gas on this machine and picks a resolution that leaves room for a smooth frame. */
    calibrate(camera: THREE.PerspectiveCamera) {
      const pixel = new Uint8Array(4);
      const passes = (count: number) => {
        const started = performance.now();
        for (let i = 0; i < count; i++) this.drawGas(camera, 1);
        // Reading a pixel back waits until the GPU has really finished.
        renderer.readRenderTargetPixels(map, 0, 0, 1, 1, pixel);
        return (performance.now() - started) / count;
      };
      passes(1);
      const cost = passes(3);
      budget = THREE.MathUtils.clamp((gas.width * gas.height * GAS_TIME) / cost, 90_000, quality.gasPixels * 2);
      resize(size.x, size.y);
    },

    /** The gas only changes when the camera moves, so the caller decides when to pay for it. */
    drawGas(camera: THREE.PerspectiveCamera, exposure: number) {
      const { uInvProjection, uCameraWorld, uCamera, uExposure } = gasMaterial.uniforms;
      uInvProjection.value.copy(camera.projectionMatrixInverse);
      uCameraWorld.value.copy(camera.matrixWorld);
      uCamera.value.copy(camera.position);
      uExposure.value = exposure;
      pass.draw(gasMaterial, gas);
    },

    /** Drops detail on machines that cannot keep up. */
    simplify() {
      budget *= 0.55;
      disc.geometry.setDrawRange(0, Math.round(Math.min(disc.geometry.drawRange.count, quality.stars) * 0.7));
      resize(size.x, size.y);
    },

    dispose() {
      for (const target of [map, cloud, gas]) target.dispose();
      gasMaterial.dispose();
    },
  };
}
