"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// One clock: GSAP's ticker drives Lenis, and Lenis drives ScrollTrigger. Never add a second RAF loop.
// Lenis turns its own smoothing off for prefers-reduced-motion.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  useLenis(ScrollTrigger.update);

  useEffect(() => {
    const raf = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(raf);
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.09, anchors: true }}>
      {children}
    </ReactLenis>
  );
}
