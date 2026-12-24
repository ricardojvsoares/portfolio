/**
 * Turns the scroll position into a point on one continuous camera move.
 * No DOM and no Three.js here, so the path can be tested directly.
 */

/** The words sit beside the landmark when this matches and below it otherwise. Mirrors the `wide` variant in globals.css. */
export const WIDE = "(min-aspect-ratio: 6/5) and (min-width: 40rem)";

/** A block of the page and the view that belongs to it. */
export type Stop<Id extends string = string> = { id: Id; top: number; height: number };

/** The camera passes through the view of `stop` when the page is scrolled to `at`, leaning a little towards the previous (-) or next (+) one. */
export type Knot = { at: number; stop: number; lean: number };

/** How far before and after its reading place a block already has its view, as a share of the screen height. */
const DWELL = 0.17;
/** How far the camera drifts in that time, as a share of the way to the neighbouring view. */
const LEAN = 0.06;

/**
 * How fast the camera still moves where it arrives and leaves, compared with its average speed.
 * 0 would halt it at every block and 1 would never slow down for reading.
 */
const FLOW = 0.3;

/** The scroll position that puts a block in its reading place: centred, or aligned to the top when it is taller than the screen. */
export function scrollFor({ top, height }: Stop, viewport: number): number {
  return Math.max(0, top - Math.max(0, viewport - height) / 2);
}

/**
 * The camera arrives a little before the words and leaves a little after them. In between it never stands still:
 * it drifts from the side of the previous view to the side of the next one.
 */
export function knotsFor(stops: readonly Stop[], viewport: number): Knot[] {
  const knots: Knot[] = [];
  const add = (at: number, stop: number, lean: number) => {
    // Blocks can share a scroll position at the very end of the page; the path needs distinct ones.
    if (knots.length === 0 || at > knots[knots.length - 1].at + 1) knots.push({ at, stop, lean });
  };
  stops.forEach((stop, index) => {
    const start = scrollFor(stop, viewport);
    // A block taller than the screen keeps its view until its last line has been read.
    const end = start + Math.max(0, stop.height - viewport);
    const isFirst = index === 0;
    const isLast = index === stops.length - 1;
    if (!isFirst) add(start - DWELL * viewport, index, -LEAN);
    add(start, index, 0);
    add(end, index, 0);
    if (!isFirst && !isLast) add(end + DWELL * viewport, index, LEAN);
  });
  return knots;
}

export type Leg = { index: number; t: number };

/** The stretch between two knots that holds a scroll position, and how far along it is. */
export function locate(knots: readonly Knot[], scroll: number): Leg {
  const last = knots.length - 1;
  if (last < 1 || scroll <= knots[0].at) return { index: 0, t: 0 };
  if (scroll >= knots[last].at) return { index: last - 1, t: 1 };
  let index = 0;
  while (scroll >= knots[index + 1].at) index++;
  return { index, t: (scroll - knots[index].at) / (knots[index + 1].at - knots[index].at) };
}

/**
 * A smooth curve through one list of numbers per knot. Speed and direction are continuous everywhere,
 * so there is no cut and no corner, and the same scroll position gives the same result in both directions.
 */
export function follow(knots: readonly Knot[], values: readonly (readonly number[])[], scroll: number): number[] {
  if (knots.length < 2) return [...values[0]];
  const { index, t } = locate(knots, scroll);
  const span = knots[index + 1].at - knots[index].at;
  const [t2, t3] = [t * t, t * t * t];
  return values[index].map((from, n) => {
    const slope = (i: number) =>
      i === 0 || i === knots.length - 1
        ? 0
        : (FLOW * (values[i + 1][n] - values[i - 1][n])) / (knots[i + 1].at - knots[i - 1].at);
    return (
      (2 * t3 - 3 * t2 + 1) * from +
      (t3 - 2 * t2 + t) * span * slope(index) +
      (3 * t2 - 2 * t3) * values[index + 1][n] +
      (t3 - t2) * span * slope(index + 1)
    );
  });
}

const ramp = (from: number, to: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

/**
 * How present a landmark is between two views. One that is being left stays until it is far away again,
 * and one that is ahead grows from the first moment of the approach, so nothing pops in or out up close.
 */
export function presence(from: number, to: number, t: number): number {
  if (from > 0 && to > 0) return from + (to - from) * ramp(0, 1, t);
  if (from > 0) return from * (1 - ramp(0.55, 0.92, t));
  return to * ramp(0, 0.6, t);
}
