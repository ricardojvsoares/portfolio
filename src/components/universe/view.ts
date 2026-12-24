import * as THREE from "three";

import { follow, locate, presence, type Knot } from "@/lib/universe/journey";
import { systems, type Layer, type Shot } from "@/lib/universe/layout";

import { vector } from "./kit";

/**
 * A view of the galaxy as one list of numbers, so the path and the springs treat every part of it alike:
 * position, rotation, frame, shade, gain, exposure, and then how present each layer is.
 */
export type View = number[];

const POSITION = 0;
const ROTATION = 3;
const FRAME = 7;
const SHADE = 9;
const GAIN = 12;
const EXPOSURE = 13;
const LAYERS = 14;

const layers = [...Object.keys(systems), "career", "sky"] as Layer[];

export function viewOf(shot: Shot): View {
  const { from, look, roll = 0, frame, shade, gain = 16, exposure = 0.9, show = {} } = shot;
  const up = new THREE.Vector3(Math.sin(roll), Math.cos(roll), 0);
  const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(vector(from), vector(look), up));
  return [...from, ...turn.toArray(), ...frame, ...shade, gain, exposure, ...layers.map((layer) => show[layer] ?? 0)];
}

/** Two opposite quaternions are the same rotation. Picks the one that turns the short way round. */
export function facing(view: View, previous: View): View {
  let dot = 0;
  for (let i = ROTATION; i < FRAME; i++) dot += view[i] * previous[i];
  return dot < 0 ? view.map((value, i) => (i >= ROTATION && i < FRAME ? -value : value)) : view;
}

/** The view for each knot of the path, ready for `viewAt`. */
export function viewsFor(knots: readonly Knot[], shots: readonly View[]): View[] {
  const stops: View[] = [];
  for (const shot of shots) stops.push(facing(shot, stops[stops.length - 1] ?? shot));
  return knots.map(({ stop, lean }) => {
    const neighbour = stops[stop + Math.sign(lean)];
    return stops[stop].map((value, i) => (i < LAYERS ? value + (neighbour[i] - value) * Math.abs(lean) : value));
  });
}

/**
 * How far the camera pulls back half way between two landmarks, in galaxy units.
 * Neighbours get a real zoom out and in again. Long flights already have a movement of their own.
 */
const pullBack = (distance: number) => 1.35 * distance * Math.exp(-distance / 6);

export function viewAt(knots: readonly Knot[], views: readonly View[], scroll: number): View {
  const view = follow(knots, views, scroll);
  const { index, t } = locate(knots, scroll);
  const last = views[index];
  const next = views[index + 1] ?? last;
  for (let i = LAYERS; i < view.length; i++) view[i] = presence(last[i], next[i], t);
  if (knots[index].stop === knots[index + 1]?.stop) return view;

  // Rises and falls without a corner at either end, so the pull back never interrupts the path.
  const swell = 16 * t * t * (1 - t) * (1 - t);
  const distance = Math.hypot(next[0] - last[0], next[1] - last[1], next[2] - last[2]);
  const back = pullBack(distance) * swell;
  const away = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion().fromArray(view, ROTATION).normalize());
  view[POSITION] += away.x * back;
  view[POSITION + 1] += away.y * back + back * 0.3;
  view[POSITION + 2] += away.z * back;

  // No words on screen there: the landmarks drift towards the middle and the dark side behind the words lifts.
  const clear = swell * (1 - Math.exp(-distance));
  view[FRAME] *= 1 - 0.6 * clear;
  view[SHADE + 2] *= 1 - 0.75 * clear;
  return view;
}

/**
 * Moves a view towards its goal like a critically damped spring: it starts softly, never overshoots,
 * and can be redirected at any moment. Returns true while something still moves.
 */
export function spring(view: View, speed: number[], goal: View, seconds: number, dt: number): boolean {
  const omega = 2 / seconds;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  let moving = false;
  for (let i = 0; i < view.length; i++) {
    const gap = view[i] - goal[i];
    const pull = (speed[i] + omega * gap) * dt;
    speed[i] = (speed[i] - omega * pull) * decay;
    view[i] = goal[i] + (gap + pull) * decay;
    if (Math.abs(view[i] - goal[i]) > 2e-4 || Math.abs(speed[i]) > 2e-3) moving = true;
  }
  return moving;
}

export function layerOf(view: View, layer: Layer): number {
  return view[LAYERS + layers.indexOf(layer)];
}

export const gainOf = (view: View) => view[GAIN];
export const exposureOf = (view: View) => view[EXPOSURE];
export const shadeOf = (view: View) => [view[SHADE], view[SHADE + 1], view[SHADE + 2]] as const;

export function applyTo(camera: THREE.PerspectiveCamera, view: View, width: number, height: number) {
  camera.position.fromArray(view, POSITION);
  camera.quaternion.fromArray(view, ROTATION).normalize();
  camera.aspect = width / height;
  // Shifts the picture instead of turning the camera, so the landmark sits off centre without distortion.
  camera.setViewOffset(width, height, (-view[FRAME] * width) / 2, (view[FRAME + 1] * height) / 2, width, height);
  camera.updateMatrixWorld();
}
