import * as THREE from "three";

/** The same numbers on every device and every visit, so the galaxy never changes. */
export function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Light adds up and never hides what is behind it. */
export const additive = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  toneMapped: false,
} satisfies THREE.ShaderMaterialParameters;

/** Values that every material in the scene shares. */
export type Shared = {
  uShade: { value: THREE.Vector3 };
  uResolution: { value: THREE.Vector2 };
  uPixel: { value: number };
  uGain: { value: number };
  uTime: { value: number };
};

export const vector = (at: readonly [number, number, number]) => new THREE.Vector3(at[0], at[1], at[2]);

export type Pass = {
  /** Runs a material over a whole render target. */
  draw: (material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget, layer?: number) => void;
  compile: (material: THREE.ShaderMaterial) => Promise<unknown>;
  dispose: () => void;
};

export function createPass(renderer: THREE.WebGLRenderer): Pass {
  const camera = new THREE.Camera();
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(2, 2));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    draw(material, target, layer = 0) {
      mesh.material = material;
      renderer.setRenderTarget(target, layer);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    },
    compile(material) {
      mesh.material = material;
      return renderer.compileAsync(scene, camera);
    },
    dispose: () => mesh.geometry.dispose(),
  };
}
