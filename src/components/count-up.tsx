"use client";
import { useEffect, useRef, useState } from "react";

/** Counts up once when scrolled into view. Shows the final number straight away for reduced-motion users and before hydration. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null); const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current; if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; let done = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done) return; done = true; io.disconnect();
      const t0 = performance.now(), dur = 1100;
      const tick = (t: number) => { const k = Math.min(1, (t - t0) / dur); setN(Math.round(value * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick); };
      setN(0); raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{n}</span>;
}
