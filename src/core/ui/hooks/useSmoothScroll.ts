"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "../gsap";

/** Lenis chỉ làm mượt cuộn do code/anchor gọi; bánh xe chuột, cảm ứng cuộn như thường. Tắt khi người dùng chọn giảm chuyển động. */
export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ smoothWheel: false, anchors: { offset: -16, duration: 1.6 } });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return {
    scrollTo(top: number, duration = 2.4) {
      if (lenisRef.current) lenisRef.current.scrollTo(top, { duration, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else window.scrollTo({ top, behavior: "smooth" });
    },
  };
}
