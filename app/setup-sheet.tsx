"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const palette = [
  ["Cream", "#FFF6E8", "bg-cream"],
  ["Sheet", "#FFFBF2", "bg-sheet"],
  ["Brown", "#2B160F", "bg-brown"],
  ["Muted brown", "#6B4A3A", "bg-muted-brown"],
  ["Maroon", "#8E1F2F", "bg-maroon"],
  ["Manila", "#E8C99B", "bg-manila"],
  ["Orange", "#E07A2F", "bg-orange"],
  ["Sage", "#7A8B6F", "bg-sage"],
];

// shortcut: temporary proof of palette, fonts and scroll motion, delete when Prompt 1 builds the real hero
export function SetupSheet() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        })
        .from("[data-sheet]", { yPercent: 18 }, 0)
        .from("[data-rule]", { scaleX: 0 }, 0);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="overflow-hidden pt-8 pb-24">
      <h2 className="label w-fit rounded-t-lg bg-manila px-5 pt-3 pb-2">Setup sheet</h2>
      <div className="bg-manila p-3 sm:p-6">
        <div data-sheet className="bg-sheet p-5 sm:p-10">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
            {palette.map(([name, hex, swatch]) => (
              <li key={name}>
                <div className={`h-20 border border-manila ${swatch}`} />
                <p className="mt-3 font-semibold">{name}</p>
                <p className="label text-muted-brown">{hex}</p>
              </li>
            ))}
          </ul>
          <div data-rule className="my-10 h-0.5 origin-left bg-maroon" />
          <p className="font-display text-4xl font-semibold sm:text-5xl">Fraunces</p>
          <p className="mt-3 text-xl">Instrument Sans</p>
          <p className="label mt-3">IBM Plex Mono</p>
        </div>
      </div>
    </section>
  );
}
