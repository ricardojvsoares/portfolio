"use client";

import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import type { Locale } from "@/i18n/config";
import { NODE_H, NODE_W, type Diagram, type DiagramEdge, type DiagramNode } from "@/data/diagrams";
import { cn } from "@/lib/utils";

const SEGMENT_STAGGER = 360; // ms between trace segments; each draws in 420ms

function toPath(points: DiagramEdge["points"]) {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

/**
 * A project drawn as a schematic. The orange trace draws a request through the system once it
 * scrolls into view; hovering or focusing a box lights its connections and reads out what it does.
 * Everything is visible and complete without JavaScript or with reduced motion.
 */
export function Schematic({
  diagram,
  title,
  traceLabel,
  interactive = true,
  className,
}: {
  diagram: Diagram;
  title: string;
  traceLabel?: string;
  interactive?: boolean;
  className?: string;
}) {
  const locale = useLocale() as Locale;
  const titleId = useId();
  // useId can contain characters that break url(#id) references.
  const markerId = `sch-${titleId.replace(/[^a-zA-Z0-9_-]/g, "")}-arrow`;
  const ref = useRef<HTMLElement | null>(null);
  const [run, setRun] = useState(0);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const byId = new Map(diagram.nodes.map((node) => [node.id, node]));
  const traceEdges = diagram.trace
    .map((id) => diagram.edges.find((edge) => edge.id === id))
    .filter((edge): edge is DiagramEdge => Boolean(edge));

  // The order in which boxes light: the first edge's source, then every edge's target.
  const litOrder = new Map<string, number>();
  traceEdges.forEach((edge, i) => {
    if (i === 0 && !litOrder.has(edge.from)) litOrder.set(edge.from, 0);
    if (!litOrder.has(edge.to)) litOrder.set(edge.to, i + 1);
  });

  const hot = new Set<string>();
  if (active) {
    hot.add(active);
    for (const edge of diagram.edges) {
      if (edge.from === active || edge.to === active) {
        hot.add(edge.id);
        hot.add(edge.from);
        hot.add(edge.to);
      }
    }
  }

  const activeNode = active ? byId.get(active) : undefined;

  return (
    <figure
      ref={ref}
      data-inview={inView ? "" : undefined}
      className={cn("schematic min-w-0", active && "has-active", className)}
    >
      <div className="sch-scroll">
      <svg
        viewBox={`0 0 ${diagram.width} ${diagram.height}`}
        role="group"
        aria-labelledby={titleId}
        className="block h-auto w-full overflow-visible"
      >
        <title id={titleId}>{title}</title>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" className="sch-arrow" />
          </marker>
        </defs>

        <g aria-hidden="true">
          {diagram.edges.map((edge) => (
            <path
              key={edge.id}
              d={toPath(edge.points)}
              markerEnd={`url(#${markerId})`}
              className={cn("sch-edge", edge.async && "is-async", hot.has(edge.id) && "is-hot")}
            />
          ))}
        </g>

        <g>
          {diagram.nodes.map((node) => (
            <NodeBox
              key={node.id}
              node={node}
              detail={node.detail[locale]}
              interactive={interactive}
              dim={Boolean(active) && !hot.has(node.id)}
              onEnter={() => setActive(node.id)}
              onLeave={() => setActive((current) => (current === node.id ? null : current))}
            />
          ))}
        </g>

        <g key={run} aria-hidden="true" className="sch-trace">
          {traceEdges.map((edge, i) => (
            <path
              key={edge.id}
              d={toPath(edge.points)}
              pathLength={1}
              className="sch-trace-seg"
              style={{ "--d": `${i * SEGMENT_STAGGER}ms` } as CSSProperties}
            />
          ))}
          {[...litOrder.entries()].map(([id, order]) => {
            const node = byId.get(id);
            if (!node) return null;
            return (
              <rect
                key={id}
                x={node.x}
                y={node.y}
                width={NODE_W}
                height={NODE_H}
                rx={2}
                className="sch-lit"
                style={{ "--d": `${order * SEGMENT_STAGGER + 260}ms` } as CSSProperties}
              />
            );
          })}
        </g>
      </svg>
      </div>

      {interactive ? (
        <div className="mt-5 flex min-h-11 flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-4">
          {traceLabel ? (
            <button
              type="button"
              onClick={() => {
                setInView(true);
                setRun((value) => value + 1);
              }}
              className="press inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink decoration-accent decoration-1 underline-offset-4 hover:underline"
            >
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-accent" />
              {traceLabel}
            </button>
          ) : null}
          <p aria-live="polite" className="min-w-0 flex-1 text-sm text-ink-2">
            {activeNode ? (
              <>
                <span className="font-medium text-ink" translate="no">
                  {activeNode.label}
                </span>{" "}
                {activeNode.detail[locale]}
              </>
            ) : null}
          </p>
        </div>
      ) : null}
    </figure>
  );
}

function NodeBox({
  node,
  detail,
  interactive,
  dim,
  onEnter,
  onLeave,
}: {
  node: DiagramNode;
  detail: string;
  interactive: boolean;
  dim: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const { x, y, kind } = node;

  return (
    <g
      className={cn("sch-node", `is-${kind}`, dim && "is-dim")}
      {...(interactive
        ? {
            tabIndex: 0,
            role: "img",
            "aria-label": `${node.label}, ${node.sub}. ${detail}`,
            onPointerEnter: onEnter,
            onPointerLeave: onLeave,
            onFocus: onEnter,
            onBlur: onLeave,
          }
        : { "aria-label": `${node.label}, ${node.sub}`, role: "img" })}
    >
      <rect x={x} y={y} width={NODE_W} height={NODE_H} rx={2} className="sch-box" />
      {kind === "store" ? <line x1={x} x2={x + NODE_W} y1={y + 8} y2={y + 8} className="sch-mark" /> : null}
      {kind === "queue"
        ? [0, 1, 2].map((i) => (
            <line
              key={i}
              x1={x + NODE_W - 10 - i * 5}
              x2={x + NODE_W - 10 - i * 5}
              y1={y + NODE_H - 22}
              y2={y + NODE_H - 10}
              className="sch-mark"
            />
          ))
        : null}
      {kind === "worker" ? (
        <rect x={x + NODE_W - 14} y={y + NODE_H - 14} width={6} height={6} className="sch-fill" />
      ) : null}
      <text x={x + 14} y={y + 28} className="sch-label">
        {node.label}
      </text>
      <text x={x + 14} y={y + 46} className="sch-sub">
        {node.sub}
      </text>
    </g>
  );
}
