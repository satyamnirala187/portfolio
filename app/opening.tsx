"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";

const LANDING = 2.4;

export function Opening() {
  const opening = useRef<gsap.core.Timeline>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({
          repeat: -1,
          repeatDelay: 3.5,
          scrollTrigger: {
            trigger: "#home",
            start: "top bottom",
            end: "bottom top",
            toggleActions: "play pause resume pause",
          },
        })
        .to("[data-clock-arm]", {
          rotation: 16,
          duration: 0.25,
          ease: "sine.inOut",
          repeat: 5,
          yoyo: true,
        });

      const html = document.documentElement;
      if (!html.dataset.opening) return;
      clearTimeout(Number(html.dataset.opening));

      const page = document.getElementById("page")!;
      const release = () => {
        page.inert = false;
        lenis.start();
      };
      page.inert = true;
      lenis.stop();

      // Mr. Clock is one element: he starts over the opening's centre box and flies back to his own place in the hero.
      const clock = document.querySelector("[data-clock]")!;
      const from = document.querySelector("[data-clock-start]")!.getBoundingClientRect();
      const to = clock.getBoundingClientRect();
      const x = from.x + from.width / 2 - (to.x + to.width / 2);
      const y = from.y + from.height / 2 - (to.y + to.height / 2);
      const scale = from.width / to.width;
      const flight = { duration: 0.85, ease: "power2.inOut" };

      opening.current = gsap
        .timeline()
        .set(clock, { zIndex: 60 })
        .fromTo(
          clock,
          { x, y: y + 60, scale: scale * 0.8, rotation: -8, autoAlpha: 0 },
          { y, scale, rotation: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out" },
          0,
        )
        .fromTo(
          "[data-ring]",
          { scale: 0.72, rotation: -14, autoAlpha: 0 },
          { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.4, stagger: 0.12, ease: "power3.out" },
          0,
        )
        .fromTo(
          "[data-opening-text]",
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" },
          0.25,
        )
        .fromTo("[data-progress]", { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "power1.inOut" }, 0.3)
        // x settles earlier than y, which bends the flight into an arc
        .to(clock, { x: 0, duration: flight.duration, ease: "power2.out" }, LANDING - flight.duration)
        .to(clock, { y: 0, scale: 1, ...flight }, "<")
        .to(clock, { keyframes: { rotation: [0, 9, 0] }, ...flight }, "<")
        .to("[data-ring], [data-opening-text]", { autoAlpha: 0, duration: 0.2, ease: "power1.out" }, "<")
        .to("#opening", { autoAlpha: 0, duration: 0.4, ease: "power1.inOut" }, "<0.15")
        .from("[data-reveal]", { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.04, ease: "power3.out" }, "<")
        .from("[data-paper]", { y: 48, duration: 0.7, ease: "power3.out" }, "<0.1")
        .call(
          () => {
            gsap.set(clock, { clearProps: "all" });
            delete html.dataset.opening;
            release();
          },
          [],
          LANDING,
        )
        .from("[data-stamp]", { scale: 1.7, autoAlpha: 0, duration: 0.22, ease: "power3.in" }, LANDING)
        .from("[data-bubble]", { y: 8, autoAlpha: 0, duration: 0.35, ease: "power2.out" }, LANDING + 0.1);

      return release;
    });

    return () => mm.revert();
  }, [lenis]);

  return (
    <div id="opening" className="fixed inset-0 z-50 hidden place-items-center overflow-hidden bg-cream">
      <span
        data-ring
        className="invisible absolute top-1/2 left-1/2 -translate-1/2 size-[min(116vw,88svh,40rem)] rounded-full border border-manila"
      />
      <span
        data-ring
        className="invisible absolute top-1/2 left-1/2 -translate-1/2 size-[min(88vw,68svh,30rem)] rounded-full border border-dashed border-maroon/40"
      />
      <div className="relative grid justify-items-center text-center">
        <div data-clock-start className="aspect-[720/633] w-[min(56vw,36svh,18rem)]" />
        <p data-opening-text className="label invisible mt-6 text-maroon">
          Opening the file
        </p>
        <p
          data-opening-text
          className="invisible mt-3 font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-none font-semibold"
        >
          Mr. Clock
        </p>
        <div data-opening-text className="invisible mt-6 h-0.5 w-32 bg-manila sm:w-48">
          <div data-progress className="h-full origin-left bg-maroon" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => opening.current?.progress(1)}
        className="btn absolute right-5 bottom-5 sm:right-10 sm:bottom-8"
      >
        Skip
      </button>
    </div>
  );
}
