"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { WIDE } from "@/lib/universe/journey";
import { cn } from "@/lib/utils";

import { followLink } from "./travel";

const GalaxyCanvas = dynamic(() => import("./galaxy-canvas"), { ssr: false });

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function canRender() {
  try {
    // Refuses software rendering, which would be slower than showing the picture.
    return document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }) !== null;
  } catch {
    return false;
  }
}

/**
 * The galaxy behind every page. It is mounted once in the root layout and stays while pages change.
 * Until it is ready, without WebGL and with reduced motion, a single picture of the same galaxy takes its place.
 */
export function Universe() {
  const path = usePathname();
  const reduced = useSyncExternalStore(subscribeToMotion, () => matchMedia(REDUCED).matches, () => false);
  const [capable, setCapable] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const label = useRef<HTMLParagraphElement>(null);
  const live = capable === true && !reduced;
  const still = capable === false || reduced;

  useEffect(() => {
    // The words come first. The scene starts loading once the page has settled.
    const start = () => setCapable(canRender());
    const wait = () =>
      "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 300);
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
    return () => window.removeEventListener("load", wait);
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-still", still);
  }, [still]);

  useEffect(() => {
    // Runs before the router, which would leave the page where it is.
    document.addEventListener("click", followLink, { capture: true });
    return () => document.removeEventListener("click", followLink, { capture: true });
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onLost = useCallback(() => {
    setReady(false);
    setCapable(false);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      <picture
        className={cn(
          "absolute inset-0 transition-opacity duration-1000",
          live && ready && "opacity-0",
          path !== "/" && (still ? "opacity-40" : "opacity-0"),
        )}
      >
        <source media={WIDE} srcSet="/universe/galaxy-wide.webp" />
        <img src="/universe/galaxy-tall.webp" alt="" fetchPriority="high" className="size-full object-cover" />
      </picture>
      {live ? (
        <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
          <GalaxyCanvas path={path} label={label} onReady={onReady} onLost={onLost} />
        </div>
      ) : null}
      <p
        ref={label}
        translate="no"
        className="absolute top-0 left-0 -mt-7 ml-2 text-sm font-medium whitespace-nowrap text-foreground opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}
