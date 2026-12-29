"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap } from "@/lib/gsap";
import { Folder } from "./folder";

const LANDING = 2.3;
const TICKS = 12;

export function Opening() {
  const opening = useRef<gsap.core.Timeline>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // He waves when he lands (or when the page loads without the opening), once more later, then rests.
      const wave = gsap
        .timeline({ delay: 0.6, repeat: 1, repeatDelay: 6 })
        .to("[data-clock-arm]", { rotation: 16, duration: 0.22, ease: "sine.inOut", repeat: 5, yoyo: true });

      const html = document.documentElement;
      if (!html.dataset.opening) return;
      clearTimeout(Number(html.dataset.opening));

      const page = document.getElementById("page")!;
      const release = () => {
        page.inert = false;
        lenis.start();
      };
      page.inert = true;
      wave.pause();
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
          { x, y: y + 48, scale: scale * 0.92, rotation: -6, autoAlpha: 0 },
          { y, scale, rotation: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out" },
          0,
        )
        // each tick of the ring stamps one mark on the line
        .to("[data-ring]", { rotation: 6 * TICKS, duration: 1.2, ease: `steps(${TICKS})` }, 0.3)
        .fromTo(
          "[data-mark]",
          { scale: 1.8, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.1, stagger: 1.2 / TICKS, ease: "power3.in" },
          0.3,
        )
        // x settles earlier than y, which bends the flight into an arc
        .to(clock, { x: 0, duration: flight.duration, ease: "power2.out" }, LANDING - flight.duration)
        .to(clock, { y: 0, scale: 1, ...flight }, "<")
        .to(clock, { keyframes: { rotation: [0, 9, 0] }, ...flight }, "<")
        // no contact shadow while his feet are off the desk
        .to("[data-shadow]", { autoAlpha: 0, duration: 0.12, ease: "power1.out" }, "<")
        .to("[data-shadow]", { autoAlpha: 1, duration: 0.18, ease: "power2.out" }, LANDING - 0.18)
        .to("[data-desk]", { autoAlpha: 0, duration: 0.18, ease: "power1.out" }, LANDING - flight.duration)
        .to("#opening", { autoAlpha: 0, duration: 0.3, ease: "power1.inOut" }, "<0.1")
        .from("[data-reveal]", { y: (i) => [28, 14, 10][i], autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, "<")
        // folders drop back to front, then the sheet, then the stamp, then Mr. Clock lands on the pile
        .from(
          "[data-folder]",
          { y: (i) => [44, 72, 104][i], rotation: (i) => [-4, 5, -3][i], duration: 0.6, stagger: 0.05, ease: "power3.out" },
          "<",
        )
        .from("[data-paper]", { y: -34, rotation: 4, duration: 0.5, ease: "power3.out" }, "<0.15")
        .from("[data-stamp]", { scale: 1.7, autoAlpha: 0, duration: 0.18, ease: "power3.in" }, LANDING - 0.2)
        .call(
          () => {
            gsap.set(clock, { clearProps: "all" });
            delete html.dataset.opening;
            release();
            wave.restart();
          },
          [],
          LANDING,
        )
        .from("[data-bubble]", { y: 8, autoAlpha: 0, duration: 0.3, ease: "power2.out" }, LANDING);

      return release;
    });

    return () => mm.revert();
  }, [lenis]);

  return (
    <div id="opening" className="paper fixed inset-0 z-50 hidden place-items-center overflow-hidden bg-cream">
      <div data-desk className="relative h-[min(88vw,62svh,31rem)] w-[min(86vw,46rem)]">
        <div className="absolute inset-0 opacity-55">
          <div className="absolute inset-0 rotate-[-3deg]">
            <Folder tab={2} />
          </div>
          <div className="absolute inset-x-0 top-[7%] bottom-0 rotate-[2deg]">
            <Folder tab={1} />
          </div>
          <div className="absolute inset-x-0 top-[14%] bottom-0">
            <Folder tab={0} />
          </div>
        </div>
        <div data-clock-start className="absolute right-[9%] bottom-[17%] aspect-[720/633] w-[min(52%,34svh,20rem)]">
          <svg
            data-ring
            viewBox="0 0 200 200"
            fill="none"
            className="absolute top-[40%] left-[54%] size-[112%] -translate-1/2 stroke-brown"
          >
            <circle cx="100" cy="100" r="94" pathLength="60" strokeWidth="5" strokeDasharray="0.12 0.88" opacity="0.45" />
            <circle cx="100" cy="100" r="92" pathLength="12" strokeWidth="11" strokeDasharray="0.05 0.95" className="stroke-maroon" />
          </svg>
        </div>
        <p className="paper sheet-shadow absolute top-[30%] left-[7%] -rotate-2 bg-sheet px-2.5 py-2 font-mono text-[0.6875rem] leading-relaxed sm:px-4 sm:py-3 sm:text-sm">
          <span className="block border-b border-maroon/50 pb-1 font-semibold sm:pb-1.5">Satyam Nirala</span>
          <span className="block pt-1 sm:pt-1.5">Portfolio</span>
          <span className="block">File No. 001</span>
        </p>
        <p className="absolute bottom-[20%] left-[7%] w-min font-mono text-[0.8125rem] leading-snug font-medium sm:text-base">Opening the&nbsp;file</p>
        <div className="absolute inset-x-[7%] bottom-[8%] ink flex gap-[1.5%] border-b border-brown/30 pb-1.5">
          {Array.from({ length: TICKS }, (_, i) => (
            <i key={i} data-mark className="invisible h-2.5 flex-1 bg-maroon" />
          ))}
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
