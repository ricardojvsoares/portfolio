/**
 * What the page asks of the galaxy. The galaxy reads this on every frame,
 * so a hover or a selection never re-renders React.
 */
export const signals = {
  /** Technology whose star and connections are lit. */
  technology: null as string | null,
  /** Project whose system stands out in the overview. */
  project: null as string | null,
  /** Stop the camera is flying straight to, instead of following the scroll. */
  destination: null as string | null,
};

export function highlightProject(slug: string | null) {
  signals.project = slug;
}

/** Reads the blocks the camera passes from the page. */
export function readStops() {
  return [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((element) => {
    const box = element.getBoundingClientRect();
    return { id: element.dataset.stop ?? "", top: box.top + window.scrollY, height: box.height };
  });
}
