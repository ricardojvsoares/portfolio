"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import type { PerspectiveCamera } from "three";

import { signals } from "@/lib/universe/signals";

import { createEngine, type Engine } from "./engine";
import { chooseQuality } from "./quality";
import { goTo } from "./travel";

type Props = {
  path: string;
  label: RefObject<HTMLElement | null>;
  onReady: () => void;
  /** The graphics context failed or was taken away. */
  onLost: () => void;
};

export default function GalaxyCanvas(props: Props) {
  return (
    <Canvas
      flat
      linear
      dpr={[1, chooseQuality().dpr]}
      camera={{ fov: 40, near: 0.02, far: 900 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      resize={{ scroll: false, debounce: { scroll: 0, resize: 120 } }}
      style={{ pointerEvents: "none" }}
    >
      <Stage {...props} />
    </Canvas>
  );
}

function Stage({ path, label, onReady, onLost }: Props) {
  const renderer = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const setDpr = useThree((state) => state.setDpr);
  const size = useThree((state) => state.size);
  const ratio = useThree((state) => state.viewport.dpr);
  const engine = useRef<Engine | null>(null);

  useEffect(() => {
    const created = createEngine({ renderer, camera, label: label.current, setPixelRatio: setDpr });
    engine.current = created;
    created.prepare().then(onReady, (error: Error) => {
      if (error.name === "AbortError") return;
      console.error("[galaxy] Could not start", error);
      onLost();
    });

    const canvas = renderer.domElement;
    canvas.addEventListener("webglcontextlost", onLost);
    // Fonts, translations and expanding content all move the blocks the camera follows.
    const layout = new ResizeObserver(() => created.measure());
    layout.observe(document.body);

    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      layout.disconnect();
      created.dispose();
      engine.current = null;
    };
  }, [renderer, camera, label, setDpr, onReady, onLost]);

  useEffect(() => {
    engine.current?.resize(size.width, size.height, ratio);
  }, [size.width, size.height, ratio]);

  useEffect(() => {
    engine.current?.go(path);
  }, [path]);

  useEffect(() => {
    // The canvas lies behind the page, so pointing at a planet is worked out from its place on screen.
    const projectUnder = (event: MouseEvent) =>
      event.target instanceof Element && event.target.closest("a, button, input, textarea, label, h1, h2, h3, p, li")
        ? null
        : (engine.current?.projectAt(event.clientX, event.clientY) ?? null);
    const isOverview = () => path === "/" && signals.destination === null;

    let pointed: string | null = null;
    const point = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const project = isOverview() ? projectUnder(event) : null;
      if (project === pointed) return;
      pointed = project;
      signals.project = project;
      document.documentElement.style.cursor = project ? "pointer" : "";
    };
    const select = (event: MouseEvent) => {
      if (!isOverview()) return;
      const project = projectUnder(event);
      const block = project && document.getElementById(project);
      if (block) goTo(block);
    };
    window.addEventListener("pointermove", point, { passive: true });
    document.addEventListener("click", select);
    return () => {
      window.removeEventListener("pointermove", point);
      document.removeEventListener("click", select);
      document.documentElement.style.cursor = "";
      signals.project = null;
    };
  }, [path]);

  // Priority 1 takes rendering over from React Three Fiber: the gas needs its own pass first.
  useFrame((_, delta) => engine.current?.frame(delta), 1);

  return null;
}
