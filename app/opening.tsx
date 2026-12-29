"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { paperBits } from "@/lib/clock-pixels";
import { gsap } from "@/lib/gsap";
import { setLine } from "@/lib/voice";
import { Folder } from "./folder";
import { Note } from "./note";

const GREETING = "Hi, I’m Mr. Clock. I keep Satyam’s work on time.";

// Seconds. The paper bits have become him, his note is typed, the label is stamped, he leaves the desk, he lands in the hero.
const ALIVE = 1.95;
const NOTE = 2.15;
const LABEL = 3.33;
const LEAVE = 3.72;
const LANDING = 4.45;

export function Opening() {
  const opening = useRef<gsap.core.Timeline>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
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

      // Mr. Clock is one element: he comes alive over the desk's centre box and flies back to his own place in the hero.
      const clock = document.querySelector("[data-clock]")!;
      const parts = [clock, "[data-clock-handle]", "[data-clock-body]", "[data-clock-arm]", "[data-shadow]"];
      const from = document.querySelector("[data-clock-start]")!.getBoundingClientRect();
      const to = clock.getBoundingClientRect();
      const x = from.x + from.width / 2 - (to.x + to.width / 2);
      const y = from.y + from.height / 2 - (to.y + to.height / 2);
      const flight = { duration: LANDING - LEAVE, ease: "power2.inOut" };

      const bits = { time: 0 };
      const draw = paperBits(document.querySelector("#opening canvas")!, from, ALIVE - 0.15); // a short beat as a paper figure before he wakes

      opening.current = gsap
        .timeline()
        .set(clock, { zIndex: 60, x, y, scale: from.width / to.width, opacity: 0 })
        .set("[data-bubble], [data-shadow]", { opacity: 0 })
        .fromTo("[data-ring]", { opacity: 0 }, { opacity: 0.4, duration: 0.8, ease: "sine.out" }, 0)
        .to("[data-ring]", { rotation: 6 * 16, duration: 4, ease: "steps(16)" }, 0)
        .to(bits, { time: ALIVE, duration: ALIVE, ease: "none", onUpdate: () => draw(bits.time) }, 0)

        // the bits become him: a small hop, his shadow lands with his feet, and he waves
        .to(clock, { opacity: 1, duration: 0.1, ease: "power1.out" }, ALIVE - 0.04)
        .to("#opening canvas", { opacity: 0, duration: 0.06, ease: "none" }, ALIVE + 0.03)
        .to("[data-clock-body]", { keyframes: { y: [0, -7, 0], scaleY: [0.96, 1.03, 1] }, duration: 0.3, ease: "sine.inOut" }, ALIVE + 0.08)
        .to("[data-shadow]", { opacity: 1, duration: 0.14, ease: "power1.in" }, ALIVE + 0.24)
        .to("[data-clock-body]", { scaleX: 1.05, scaleY: 0.91, duration: 0.09, ease: "power2.out" }, ALIVE + 0.38)
        .to("[data-clock-body]", { scaleX: 1, scaleY: 1, duration: 0.26, ease: "power2.out" })
        .to("[data-clock-arm]", { keyframes: { rotation: [0, 18, -4, 18, -4, 0] }, duration: 1.1, ease: "sine.inOut" }, ALIVE + 0.1)

        .call(setLine, [GREETING], NOTE) // silent unless Sound On was already pressed
        .fromTo("[data-hello]", { y: 10, scale: 0.96, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.25, ease: "power3.out" }, NOTE)
        .fromTo("[data-letter]", { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: { amount: 0.47 } }, NOTE + 0.1)
        .fromTo("[data-label]", { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.16, ease: "power3.in" }, LABEL)

        // x settles earlier than y, which bends the flight into an arc
        .to(clock, { x: 0, duration: flight.duration, ease: "power2.out" }, LEAVE)
        .to(clock, { y: 0, scale: 1, ...flight }, LEAVE)
        .to(clock, { keyframes: { rotation: [0, 9, 0] }, ...flight }, LEAVE)
        .to("[data-shadow]", { opacity: 0, duration: 0.12, ease: "power1.out" }, LEAVE)
        .to("[data-shadow]", { opacity: 1, duration: 0.18, ease: "power2.out" }, LANDING - 0.18)
        .to("[data-desk]", { autoAlpha: 0, duration: 0.25, ease: "power1.out" }, LEAVE)
        .to("#opening", { autoAlpha: 0, duration: 0.35, ease: "power1.inOut" }, LEAVE + 0.1)
        .from("[data-reveal]", { y: (i) => [28, 14, 10][i], autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, "<")
        // folders drop back to front, then the sheet, then he lands on the pile, and the stamp hits last
        .from(
          "[data-folder]",
          { y: (i) => [44, 72, 104][i], rotation: (i) => [-4, 5, -3][i], duration: 0.6, stagger: 0.05, ease: "power3.out" },
          "<",
        )
        .from("[data-paper]", { y: -34, rotation: 4, duration: 0.5, ease: "power3.out" }, "<0.15")
        .call(
          () => {
            gsap.set(parts, { clearProps: "all" });
            delete html.dataset.opening;
            release();
            window.dispatchEvent(new Event("opening-done")); // guide.tsx takes over
          },
          [],
          LANDING,
        )
        .from("[data-stamp]", { scale: 1.7, autoAlpha: 0, duration: 0.16, ease: "power3.in" }, LANDING);

      // A page opened in a background tab waits there, so the opening is seen rather than skipped.
      const holdWhenHidden = () => {
        if (!document.hidden) gsap.ticker.tick();
        opening.current?.paused(document.hidden);
      };
      if (document.hidden) opening.current.pause();
      document.addEventListener("visibilitychange", holdWhenHidden);

      return () => {
        document.removeEventListener("visibilitychange", holdWhenHidden);
        release();
      };
    });

    return () => mm.revert();
  }, [lenis]);

  return (
    <div id="opening" className="paper fixed inset-0 z-50 hidden place-items-center overflow-hidden bg-cream">
      <div data-desk className="relative h-[min(112vw,64svh,31rem)] w-[min(86vw,46rem)]">
        <div className="absolute inset-0 opacity-50">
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
        <div data-clock-start className="absolute top-[54%] left-1/2 aspect-[720/633] w-[min(54%,34svh,19rem)] -translate-1/2">
          <svg
            data-ring
            viewBox="0 0 200 200"
            fill="none"
            className="absolute top-[40%] left-[54%] size-[118%] -translate-1/2 stroke-brown opacity-0"
          >
            <circle cx="100" cy="100" r="94" pathLength="60" strokeWidth="5" strokeDasharray="0.12 0.88" opacity="0.45" />
            <circle cx="100" cy="100" r="92" pathLength="12" strokeWidth="11" strokeDasharray="0.05 0.95" className="stroke-maroon" />
          </svg>
        </div>
        <Note data-hello className="invisible absolute top-[3%] right-0 sm:top-[8%] sm:-right-[3%]">
          <span className="sr-only">{GREETING}</span>
          <span aria-hidden>
            {[...GREETING].map((letter, i) => (
              <span key={i} data-letter>
                {letter}
              </span>
            ))}
          </span>
        </Note>
        <p
          data-label
          className="paper sheet-shadow invisible absolute bottom-[5%] left-[6%] -rotate-2 bg-sheet px-3 py-2 font-mono text-xs leading-relaxed sm:bottom-[9%] sm:px-4 sm:py-3 sm:text-sm"
        >
          <span className="block border-b border-maroon/50 pb-1 font-semibold sm:pb-1.5">Satyam Nirala</span>
          <span className="block pt-1 sm:pt-1.5">Portfolio</span>
          <span className="block">File No. 001</span>
        </p>
      </div>
      <canvas aria-hidden className="pointer-events-none absolute inset-0 size-full" />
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
