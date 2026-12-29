"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLine } from "@/lib/voice";

// What he does after landing, one entry per move. Arm 0 is the raised hand and negative swings it out to the left;
// lean tilts him from the feet.
const poses: Record<string, { arm: number[]; lean: number[] }> = {
  home: { arm: [16, 0, 16, 0, 16, 0], lean: [0] }, // wave
  "case-files": { arm: [-58, -48, -54], lean: [-3] }, // point
  timeline: { arm: [-18], lean: [9, 3, 9, 3, 6] }, // walk
  "service-forms": { arm: [26, 26, -96], lean: [4, 4, -4, 0] }, // stamp
  notes: { arm: [10], lean: [-9] }, // curious
  request: { arm: [-58, -48, -54], lean: [-3] }, // point
};

// Mr. Clock is one element that lives in the hero. Every section keeps an empty [data-perch] for him beside its note,
// so he flies between them in page coordinates and never lands on content.
export function Guide() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add({ still: "(prefers-reduced-motion: reduce)", moving: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
      const still = conditions!.still;
      const perches = gsap.utils.toArray<HTMLElement>("[data-perch]");
      const notes = gsap.utils.toArray<HTMLElement>("[data-bubble]");
      const [clock, body, arm, shadow] = ["[data-clock]", "[data-clock-body]", "[data-clock-arm]", "[data-shadow]"].map(
        (part) => document.querySelector<HTMLElement>(part)!,
      );
      let tops: number[] = [];
      let current = 0;
      let flight: gsap.core.Timeline | undefined;

      // The last section whose top has passed `line`, a fraction of the screen height. The hero always owns the top of the page.
      const sectionAt = (line: number) =>
        tops.findLastIndex((top, i) => i === 0 || window.scrollY > Math.max(60, top - window.innerHeight * line));

      const sectionTops = () => perches.map((perch) => perch.closest("section")!.getBoundingClientRect().top + window.scrollY);

      const spot = () => {
        const home = perches[0].getBoundingClientRect();
        const perch = perches[current].getBoundingClientRect();
        return { x: perch.x - home.x, y: perch.y - home.y };
      };

      const settle = (timeline: gsap.core.Timeline) => {
        const pose = poses[perches[current].dataset.perch!];
        timeline
          .addLabel("land")
          .call(() => setLine(notes[current].textContent!), [], "land")
          .fromTo(notes[current], { y: 8 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, "land+=0.08");
        pose.arm.forEach((rotation, i) => timeline.to(arm, { rotation, duration: 0.2, ease: "sine.inOut" }, `land+=${i * 0.2}`));
        pose.lean.forEach((rotation, i) => timeline.to(body, { rotation, duration: 0.2, ease: "sine.inOut" }, `land+=${i * 0.2}`));
        if (still) timeline.progress(1);
        // idle: he breathes from the feet up, so they never leave the paper
        else timeline.to(body, { scaleY: 0.98, duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true }, "land+=1.3");
      };

      const fly = (next: number) => {
        if (next === current) return;
        current = next;
        flight?.kill();
        flight = gsap.timeline();
        if (still) {
          gsap.set(notes, { opacity: 0 });
          gsap.set(clock, spot());
          return settle(flight);
        }

        // From a perch that has scrolled away he comes in from the edge of the screen, not from across the page.
        const seen = clock.getBoundingClientRect();
        const start = Number(gsap.getProperty(clock, "y")) - Math.min(0, seen.bottom) - Math.max(0, seen.top - window.innerHeight);
        gsap.set(clock, { y: start });

        const { x, y } = spot();
        const across = x - Number(gsap.getProperty(clock, "x"));
        const distance = Math.hypot(across, y - start);
        const duration = gsap.utils.clamp(0.5, window.innerWidth < 1024 ? 0.65 : 0.85, distance / 750);
        const touchdown = 0.14 + duration;
        const lift = gsap.utils.clamp(14, 40, distance * 0.08);

        flight
          .to(notes, { opacity: 0, duration: 0.14, ease: "power1.out" }, 0)
          .to(body, { scaleX: 1, scaleY: 1, duration: 0.14 }, 0)
          .to(shadow, { opacity: 0, duration: 0.14, ease: "power1.out" }, 0.1)
          .to(arm, { rotation: -24, duration: 0.25, ease: "sine.inOut" }, 0.1)
          // x settles before y and he rises on the way, which bends the path and always brings him down onto his feet
          .to(clock, { x, duration, ease: "sine.out" }, 0.14)
          .to(clock, { y, duration, ease: "sine.inOut" }, "<")
          .to(body, { rotation: gsap.utils.clamp(-13, 13, across / 28), duration: duration * 0.45, ease: "sine.out" }, "<")
          .to(body, { y: -lift, duration: duration * 0.6, ease: "sine.out" }, "<")
          .to(body, { y: 0, rotation: 0, duration: duration * 0.4, ease: "sine.in" }, ">")
          .to(shadow, { opacity: 1, duration: 0.14, ease: "power1.in" }, touchdown - 0.12)
          .to(body, { scaleX: 1.05, scaleY: 0.91, duration: 0.09, ease: "power2.out" }, touchdown)
          .to(body, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "power2.out" });
        settle(flight);
      };

      // Scrolling down pushes him on at 60% of the screen, scrolling up pulls him back at 72%.
      // The gap keeps a wobble at one line from making him flap.
      const follow = () => fly(gsap.utils.clamp(sectionAt(0.6), sectionAt(0.72), current));

      const measure = () => {
        tops = sectionTops();
        if (flight && flight.time() < flight.labels.land) flight.seek("land");
        gsap.set(clock, spot());
        follow();
      };

      const begin = () => {
        tops = sectionTops();
        current = sectionAt(0.6);
        gsap.set(clock, spot());
        gsap.set(notes.filter((_, i) => i !== current), { opacity: 0 });
        settle((flight = gsap.timeline()));
        // Lenis runs on GSAP's ticker, so this is the same clock as everything else.
        lenis.on("scroll", follow);
        ScrollTrigger.addEventListener("refresh", measure);
      };

      // GSAP's clock keeps counting in a hidden tab: hold the flight, and catch the clock up before letting it go.
      const holdWhenHidden = () => {
        if (!document.hidden) gsap.ticker.tick();
        flight?.paused(document.hidden);
      };

      if ("opening" in document.documentElement.dataset) window.addEventListener("opening-done", begin, { once: true });
      else begin();
      document.addEventListener("visibilitychange", holdWhenHidden);

      return () => {
        window.removeEventListener("opening-done", begin);
        document.removeEventListener("visibilitychange", holdWhenHidden);
        lenis.off("scroll", follow);
        ScrollTrigger.removeEventListener("refresh", measure);
        flight?.kill();
        gsap.set([clock, body, arm, shadow, ...notes], { clearProps: "all" });
      };
    });

    return () => mm.revert();
  }, [lenis]);

  return null;
}
