"use client";

import { useLayoutEffect } from "react";

/**
 * Adds html.js once React runs. CSS only hides reveal-on-scroll content under that class, so the
 * page reads in full without scripts.
 */
export function JsFlag() {
  useLayoutEffect(() => {
    document.documentElement.classList.add("js");
  }, []);
  return null;
}
