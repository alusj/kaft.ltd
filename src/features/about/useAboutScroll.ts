import { useEffect, useRef, useState } from "react";

/** Returns the id of the section currently in the reading zone of the screen. */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");
  useEffect(() => {
    const list = key.split("|");
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = list.find((id) => visible.get(id));
        if (first) setActive(first);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
    );
    let tries = 0;
    let timer = 0;
    const watch = () => {
      const found = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
      found.forEach((el) => io.observe(el));
      // The team section loads with the page; retry briefly in case it is not there yet.
      if (found.length < list.length && tries++ < 20) timer = window.setTimeout(watch, 150);
    };
    watch();
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [key]);
  return active;
}

/** Thin bar at the very top of the screen that fills as the page is read. */
export function useReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ref.current?.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return ref;
}
