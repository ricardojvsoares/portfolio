"use client";

import { useEffect, useState, type ReactNode } from "react";

let visited = false;

/** The words of a new page fade in while the camera flies there. The first page shows at once. */
export default function Template({ children }: { children: ReactNode }) {
  const [arriving] = useState(() => visited);

  useEffect(() => {
    visited = true;
  }, []);

  return (
    <div className={`flex flex-1 flex-col ${arriving ? "animate-in duration-1000 fade-in" : ""}`}>{children}</div>
  );
}
