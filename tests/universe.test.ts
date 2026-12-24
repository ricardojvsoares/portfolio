import { describe, expect, it } from "vitest";

import { layerOf, viewAt, viewOf, viewsFor } from "@/components/universe/view";
import profile from "@/data/en-EN/profile.json";
import projects from "@/data/en-EN/projects.json";
import { relatedTo, technologies } from "@/data/technologies";
import { knotsFor, scrollFor } from "@/lib/universe/journey";
import { career, isPose, poseForPath, poses, systems, type Pose, type PoseId, type SystemId } from "@/lib/universe/layout";

const VIEWPORT = 900;
const order = (Object.keys(poses) as PoseId[]).filter((id) => id !== "contact");
// The page as the browser lays it out: one screen per block, a gap, and a taller block near the end.
const stops = order.map((id, i) => ({ id, top: i * VIEWPORT * 1.4, height: id === "technologies" ? VIEWPORT * 1.6 : VIEWPORT }));
const knots = knotsFor(stops, VIEWPORT);
const end = knots[knots.length - 1].at;
const pathFor = (shape: keyof Pose) => {
  const views = viewsFor(knots, order.map((id) => viewOf(poses[id][shape])));
  return (scroll: number) => viewAt(knots, views, scroll);
};
const shapes = ["wide", "tall"] as const;
const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe("content and galaxy", () => {
  it("every project has a system and a view", () => {
    for (const { slug } of projects) {
      expect(systems).toHaveProperty(slug);
      expect(isPose(slug), slug).toBe(true);
    }
  });

  it("every job and degree has a star and a view", () => {
    for (const { id } of [...profile.experience, ...profile.education]) {
      expect(career).toHaveProperty(id);
      expect(isPose(id), id).toBe(true);
    }
  });

  it("technologies only point at projects and jobs that exist", () => {
    const known = [...projects.map((project) => project.slug), ...profile.experience.map((job) => job.id)];
    for (const item of technologies.flatMap((group) => group.items)) {
      for (const id of item.usedIn) expect(known, item.name).toContain(id);
    }
  });

  it("relates a technology to those used alongside it", () => {
    expect(relatedTo("RabbitMQ")).toContain("Redis");
    expect(relatedTo("RabbitMQ")).not.toContain("Svelte");
    expect(relatedTo(null).size).toBe(0);
  });

  it("knows the view of every route", () => {
    expect(poseForPath("/")).toBeNull();
    expect(poseForPath("/contact")).toBe("contact");
    expect(poseForPath("/projects/dotnet-web-api")).toBe("dotnet-web-api");
    expect(poseForPath("/projects/unknown")).toBe("about");
  });
});

describe.each(shapes)("the camera move on %s screens", (shape) => {
  const at = pathFor(shape);

  it("passes exactly through every view", () => {
    stops.forEach((stop, i) => {
      const view = viewOf(poses[order[i]][shape]);
      expect(gap(at(scrollFor(stop, VIEWPORT)), view)).toBeLessThan(1e-9);
    });
  });

  /** The sharpest bend along the path, in speed or in direction, seen in steps of this size. */
  const sharpest = (step: number) => {
    let bend = 0;
    for (let scroll = step; scroll <= end - step; scroll += step) {
      const [before, now, after] = [at(scroll - step), at(scroll), at(scroll + step)];
      bend = Math.max(bend, Math.hypot(...[0, 1, 2].map((i) => after[i] - 2 * now[i] + before[i])));
    }
    return bend;
  };

  it("is one shot without a cut or a corner", () => {
    // On a smooth path a step four times smaller bends sixteen times less. At a corner it is only four times less.
    expect(sharpest(2)).toBeLessThan(sharpest(8) / 12);
  });

  it("changes the picture gradually and only rests at the two ends of the page", () => {
    const distance = Math.max(...order.map((id) => Math.hypot(...poses[id][shape].from)));
    for (let scroll = 4; scroll <= end; scroll += 4) {
      const [before, now] = [at(scroll - 4), at(scroll)];
      expect(gap(now, before), `jump at ${scroll}`).toBeLessThan(distance / 100);
      for (let i = 3; i < now.length; i++) expect(Math.abs(now[i] - before[i])).toBeLessThan(0.8);
      if (scroll > VIEWPORT / 2 && scroll < end - VIEWPORT / 2) {
        expect(gap(now, before), `halt at ${scroll}`).toBeGreaterThan(1e-4);
      }
    }
  });

  it("never flies through a planet or its rings", () => {
    for (let scroll = 0; scroll <= end; scroll += 6) {
      const view = at(scroll);
      for (const id of Object.keys(systems) as SystemId[]) {
        const { at: center, bodies } = systems[id];
        const first: { radius: number; ring?: readonly number[] } = bodies[0];
        const reach = (first.ring?.[1] ?? first.radius) * layerOf(view, id);
        expect(gap(view, [...center]), `${id} at ${scroll}`).toBeGreaterThan(reach * 1.4);
      }
    }
  });
});
