import * as THREE from "three";

import { knotsFor, locate, WIDE, type Knot, type Stop } from "@/lib/universe/journey";
import { isPose, isSystem, poseForPath, poses, projectOf, type PoseId, type SystemId } from "@/lib/universe/layout";
import { readStops, signals } from "@/lib/universe/signals";

import { createGalaxy } from "./galaxy";
import { createPass, type Shared } from "./kit";
import { chooseQuality } from "./quality";
import { createStars } from "./stars";
import { createSystems } from "./systems";
import { applyTo, exposureOf, facing, gainOf, layerOf, shadeOf, spring, viewAt, viewOf, viewsFor, type View } from "./view";

/** Seconds the camera takes to catch up: with the scroll wheel, and on a flight to somewhere else. */
const FOLLOWING = 0.32;
const FLYING = 0.62;

export type Engine = ReturnType<typeof createEngine>;

/**
 * One scene and one camera for the whole site. The scene is built once and never replaced;
 * scrolling, links and page changes only ever give the camera somewhere else to go.
 */
export function createEngine({
  renderer,
  camera,
  label,
  setPixelRatio,
}: {
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  /** Follows the selected technology on screen. */
  label: HTMLElement | null;
  setPixelRatio: (ratio: number) => void;
}) {
  const quality = chooseQuality();
  const shared: Shared = {
    uShade: { value: new THREE.Vector3() },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uPixel: { value: 1 },
    uGain: { value: 16 },
    uTime: { value: 0 },
  };
  const pass = createPass(renderer);
  const galaxy = createGalaxy(renderer, pass, shared, quality);
  const systems = createSystems(pass, shared, quality);
  const stars = createStars(shared);
  const scene = new THREE.Scene();
  scene.add(galaxy.group, systems.group, stars.group);

  let alive = true;
  let ready = false;
  let [width, height, ratio] = [1, 1, 1];

  let path = "/";
  let stops: Stop[] = [];
  let knots: Knot[] = [];
  let views: View[] = [];
  let view: View | null = null;
  let speed: number[] = [];
  let flightEnds = 0;
  let lastScroll = 0;
  let stale = true;
  let resting = false;
  let time = 0;
  let load = 0;
  let level = 0;
  const point = new THREE.Vector3();

  const shotOf = (id: PoseId) => viewOf(poses[id][matchMedia(WIDE).matches ? "wide" : "tall"]);

  function goal(now: number): View {
    if (signals.destination && isPose(signals.destination)) return shotOf(signals.destination);
    const fixed = poseForPath(path);
    if (fixed || knots.length === 0) return shotOf(fixed ?? "origin");
    const scroll = window.scrollY;
    // A jump (back button, scrollbar, End key) is flown directly instead of racing through everything in between.
    if (Math.abs(scroll - lastScroll) > window.innerHeight * 1.2) flightEnds = now + 2200;
    lastScroll = scroll;
    return viewAt(knots, views, scroll);
  }

  /** The project being pointed at or read about. The others step back into the dark, so they never compete with the words. */
  function subject(): SystemId | null {
    let id = signals.project ?? projectOf(path);
    if (!id && path === "/" && !signals.destination && knots.length > 1) {
      const { index, t } = locate(knots, window.scrollY);
      const [last, next] = [knots[index].stop, knots[index + 1].stop];
      if (last === next || t < 0.25) id = stops[last].id;
      else if (t > 0.75) id = stops[next].id;
    }
    return isSystem(id) ? id : null;
  }

  function placeLabel(current: View) {
    if (!label) return;
    const at = stars.position();
    const shown = at !== null && layerOf(current, "sky") > 0.6;
    label.style.opacity = shown ? "1" : "0";
    if (!shown) return;
    if (label.textContent !== signals.technology) label.textContent = signals.technology;
    point.copy(at).project(camera);
    label.style.transform = `translate(${((point.x + 1) / 2) * width}px, ${((1 - point.y) / 2) * height}px)`;
  }

  /** Lowers the detail when frames take too long while the camera is moving, which is when it matters. */
  function watch(dt: number) {
    if (dt > 0.25 || level === 3) return;
    load += (dt - load) * 0.04;
    if (load < 1 / 40) return;
    level++;
    load = 0;
    galaxy.simplify();
    setPixelRatio(Math.max(1, ratio * 0.8));
    stale = true;
  }

  return {
    async prepare() {
      const breathe = async () => {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        if (!alive) throw new DOMException("The galaxy was removed", "AbortError");
      };
      await galaxy.prepare(breathe);
      await systems.prepare(breathe);
      await renderer.compileAsync(scene, camera);
      await breathe();
      galaxy.calibrate(camera);
      await breathe();
      ready = true;
    },

    resize(nextWidth: number, nextHeight: number, nextRatio: number) {
      [width, height, ratio] = [nextWidth, nextHeight, nextRatio];
      shared.uPixel.value = ratio;
      shared.uResolution.value.set(width * ratio, height * ratio);
      galaxy.resize(width * ratio, height * ratio);
      this.measure();
    },

    /** Reads where the blocks of the page are. Call it whenever the layout may have changed. */
    measure() {
      stops = readStops().filter((stop) => isPose(stop.id));
      knots = knotsFor(stops, window.innerHeight);
      views = viewsFor(knots, stops.map((stop) => shotOf(stop.id as PoseId)));
      stale = true;
    },

    go(nextPath: string) {
      if (nextPath === path) return;
      path = nextPath;
      flightEnds = performance.now() + 2600;
      lastScroll = window.scrollY;
      this.measure();
    },

    frame(delta: number) {
      if (!ready || !alive) return;
      const dt = Math.min(delta, 0.05);
      const now = performance.now();
      const target = goal(now);
      let moving = false;
      if (!view) {
        view = target;
        speed = target.map(() => 0);
      } else {
        const flying = signals.destination !== null || now < flightEnds;
        moving = spring(view, speed, facing(target, view), flying ? FLYING : FOLLOWING, dt);
      }
      if (moving) watch(delta);
      time += dt;
      // From afar the stars would hardly seem to move, so the galaxy turns faster the farther away the camera is.
      shared.uTime.value += dt * THREE.MathUtils.mapLinear(Math.min(camera.position.length(), 40), 0, 40, 1, 5);

      // While the camera rests, only the slow orbits change: every second frame is enough.
      resting = !moving && !stale && !resting;
      if (resting) return;

      const current = view;
      applyTo(camera, current, width, height);
      shared.uShade.value.set(...shadeOf(current));
      shared.uGain.value = gainOf(current);
      systems.update(time, dt, (id) => layerOf(current, id), subject());
      stars.update(dt, (id) => layerOf(current, id), signals.technology);
      placeLabel(current);
      if (moving || stale) galaxy.drawGas(camera, exposureOf(current));
      stale = false;
      renderer.render(scene, camera);
    },

    /** The project under a point on screen, in pixels. */
    projectAt: (x: number, y: number) => (ready ? systems.at(camera, x, y, width, height) : null),

    dispose() {
      alive = false;
      galaxy.dispose();
      systems.dispose();
      pass.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line)) return;
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
    },
  };
}
