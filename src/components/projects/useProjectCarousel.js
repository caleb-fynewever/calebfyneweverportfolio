import { useCallback, useLayoutEffect, useRef, useState } from "react";

// Express the viewport midpoint in card widths relative to the first card's center.
function measure(viewport) {
  const bounds = viewport.getBoundingClientRect();
  const card = viewport.firstElementChild.getBoundingClientRect();
  const center = (bounds.left + bounds.right - card.left - card.right) / 2;
  return { index: center / card.width, width: card.width };
}

// Cards are equally spaced, but the calendar gaps between them vary.
function timelinePosition(projects, index) {
  const lower = Math.floor(index);
  const start = projects[lower].position;
  const end = projects[lower + 1]?.position ?? start;
  return start + (end - start) * (index - lower);
}

export default function useProjectCarousel(projects) {
  const viewportRef = useRef(null);
  const cursorRef = useRef(null);
  const resizeTarget = useRef(0);
  const [selected, setSelected] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const last = projects.length - 1;

  const followScroll = useCallback(() => {
    const viewport = viewportRef.current;
    const { index } = measure(viewport);
    const middle = Math.max(0, Math.min(index, last));
    cursorRef.current.style.left = `${timelinePosition(projects, middle) * 100}%`;
    setSelected(Math.round(middle));
    const limit = viewport.scrollWidth - viewport.clientWidth;
    const atStart = viewport.scrollLeft <= 1;
    const atEnd = limit > 0 && viewport.scrollLeft >= limit - 1;
    resizeTarget.current = atStart ? 0 : atEnd ? last : middle;
    setAtEnd(atEnd);
  }, [last, projects]);

  const select = useCallback((target, behavior = "instant") => {
    const viewport = viewportRef.current;
    const { index, width } = measure(viewport);
    // The browser clamps the scroll at either end of the row.
    viewport.scrollBy({ left: (target - index) * width, behavior });
    if (behavior === "instant") followScroll();
  }, [followScroll]);

  function step(direction) {
    const atStart = viewportRef.current.scrollLeft <= 1;
    if (direction < 0 && atStart) select(last);
    else if (direction > 0 && atEnd) select(0);
    else select(selected + direction, "auto");
  }

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    followScroll();
    let width = viewport.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === viewport.clientWidth) return;
      width = viewport.clientWidth;
      select(resizeTarget.current);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [followScroll, select]);

  return { viewportRef, cursorRef, selected, atEnd, select, step, followScroll };
}
