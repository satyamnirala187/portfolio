"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// Water: a wheel push is poured in at this rate per second, and Lenis follows at the same rate.
// Two equal delays in a row make speed build up, carry on and fade, and can never overshoot.
const FLOW = 6;

let push = 0; // wheel travel not poured in yet

// One clock: GSAP's ticker drives Lenis, and Lenis drives ScrollTrigger. Never add a second RAF loop.
// Lenis turns its own smoothing off for prefers-reduced-motion, and leaves touch to the phone's own momentum.
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  useLenis(ScrollTrigger.update);

  useEffect(() => {
    const raf = (time: number, delta: number) => {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) return;
      if (push) {
        const step = Math.abs(push) < 1 ? push : push * (1 - Math.exp((-FLOW * delta) / 1000));
        push -= step;
        lenis.scrollTo(lenis.targetScroll + step, { programmatic: false, lerp: FLOW / 60 });
      }
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(raf);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        // guide.tsx reads `jump` to glide Mr. Clock straight to the link's section
        anchors: { duration: 1.5, easing: gsap.parseEase("power2.inOut"), userData: { jump: true }, onStart: () => (push = 0) },
        virtualScroll: ({ deltaX, deltaY, event }) => {
          const lenis = lenisRef.current?.lenis;
          // zooming, sideways swipes, touch and reduced motion are left alone, and so is anything that scrolls by itself
          if (event.type !== "wheel" || event.ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return true;
          if (!lenis || lenis.isStopped || lenis.prefersReducedMotion) return true;
          if ((event.target as Element).closest("[data-lenis-prevent]")) return true;
          event.preventDefault();
          push = push * deltaY < 0 ? deltaY : push + deltaY; // turning round answers at once
          return false;
        },
      }}
    >
      {children}
    </ReactLenis>
  );
}
