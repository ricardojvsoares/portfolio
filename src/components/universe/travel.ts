import { scrollFor } from "@/lib/universe/journey";
import { signals } from "@/lib/universe/signals";

const STEP_ASIDE = 180;
const SCROLL = 900;

let stop: (() => void) | null = null;

/**
 * Takes the reader to a block of the page. The camera flies straight there, the page scrolls along,
 * and the words fade out so that the blocks in between do not rush past. Any scroll input hands control back.
 */
export function travelTo(element: HTMLElement) {
  stop?.();
  const block = element.closest<HTMLElement>("[data-stop]") ?? element;
  const box = block.getBoundingClientRect();
  const from = window.scrollY;
  const to = scrollFor({ id: "", top: box.top + from, height: box.height }, window.innerHeight);
  if (Math.abs(to - from) < 2) return;

  const root = document.documentElement;
  if (root.hasAttribute("data-still")) {
    window.scrollTo({ top: to, behavior: "instant" });
    return;
  }
  const started = performance.now();
  const inputs = ["wheel", "touchstart", "keydown"] as const;
  let request = requestAnimationFrame(step);
  root.dataset.travelling = "";
  signals.destination = block.dataset.stop ?? null;
  for (const input of inputs) window.addEventListener(input, finish, { passive: true });
  stop = finish;

  function step(now: number) {
    const t = Math.min(1, Math.max(0, (now - started - STEP_ASIDE) / SCROLL));
    const eased = t * t * t * (t * (t * 6 - 15) + 10);
    window.scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
    if (t < 1) request = requestAnimationFrame(step);
    else finish();
  }

  function finish() {
    cancelAnimationFrame(request);
    for (const input of inputs) window.removeEventListener(input, finish);
    delete root.dataset.travelling;
    signals.destination = null;
    stop = null;
  }
}

/** Handles clicks on links to a block of the current page, the brand link included. */
export function followLink(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || link.target || link.origin !== location.origin || link.pathname !== location.pathname) return;
  const id = decodeURIComponent(link.hash.slice(1));
  const element = id ? document.getElementById(id) : document.querySelector<HTMLElement>("[data-stop]");
  if (!element?.closest("[data-stop]")) return;
  event.preventDefault();
  goTo(element, id);
}

export function goTo(element: HTMLElement, id = element.id) {
  const url = id ? `#${id}` : location.pathname;
  if (location.hash.slice(1) !== id) history.pushState(null, "", url);
  if (id) element.focus({ preventScroll: true });
  travelTo(element);
}
