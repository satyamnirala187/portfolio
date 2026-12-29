"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLine } from "@/lib/voice";

// What he does once he has landed. Arm 0 is the raised hand and negative swings it out to the left; lean tilts him from the feet.
const poses: Record<string, { arm: number[]; lean: number[] }> = {
  home: { arm: [16, 0, 16, 0, 16, 0], lean: [0] }, // wave
  "case-files": { arm: [-58, -48, -54], lean: [-3] }, // point
  timeline: { arm: [-18], lean: [6, 3, 6] }, // walk
  "service-forms": { arm: [26, 26, -96], lean: [4, 4, -4, 0] }, // stamp
  notes: { arm: [10], lean: [-9] }, // curious
  request: { arm: [-58, -48, -54], lean: [-3] }, // point
};

const GAP = 12; // between him and his note
const EDGE = 8; // kept clear at the sides of the screen
const arrows: Record<string, [number, number]> = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] };

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (p: number) => p * p * (3 - 2 * p);
const find = (part: string) => document.querySelector<HTMLElement>(part)!;

type Point = { x: number; y: number };

// Mr. Clock floats down the page on one curve, and the scroll position alone decides where on it he is. The curve passes through
// every section's empty [data-perch] at the scroll position its nav link leads to. A nav click takes him straight to the
// target instead, and dragging holds him in place until the next section scrolls in.
export function Guide({ lines }: { lines: string[] }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add({ still: "(prefers-reduced-motion: reduce)", moving: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
      const still = conditions!.still;
      const { clamp } = gsap.utils;
      const perches = gsap.utils.toArray<HTMLElement>("[data-perch]");
      const [clock, handle, body, arm, shadow, note, text] = [
        "[data-clock]",
        "[data-clock-handle]",
        "[data-clock-body]",
        "[data-clock-arm]",
        "[data-shadow]",
        "[data-bubble]",
        "[data-line]",
      ].map(find);

      let trigger: ScrollTrigger | undefined;
      // y is where he is on the screen at that stop, turn is the direction the curve has there
      let stops: (Point & { at: number; link: number; turn: Point })[] = [];
      let screen = { width: 0, height: 0, top: 0 };
      let at: Point = { x: 0, y: 0 }; // where he is on the screen now
      let near = 0; // the closest section
      let lastScroll = 0;
      let loose: boolean | undefined;
      let held: (Point & { section: number; joined: number; target: number }) | undefined;
      let grab: { id: number; x: number; y: number; before: typeof held; moved: boolean } | undefined;
      let jump: (Point & { from: number; to: number }) | undefined;
      let lastTap = -1000;
      let flying = false;
      let impact = 0; // how hard he lands, 0 to 1: only after being carried or sent somewhere

      // --- where the scroll puts him

      const measure = () => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
        const max = ScrollTrigger.maxScroll(window);
        screen = { width: document.documentElement.clientWidth, height: window.innerHeight, top: find("header").getBoundingClientRect().bottom };
        stops = [];
        perches.forEach((perch, i) => {
          const box = perch.getBoundingClientRect();
          const y = box.y + window.scrollY;
          const top = perch.closest("section")!.getBoundingClientRect().top + window.scrollY;
          const link = clamp(0, max, top - padding);
          // a section's stop is where its nav link scrolls to; the hero's is wherever he is first fully on screen
          const at = i ? Math.max(link, stops[i - 1].at + 1) : Math.max(0, y + box.height + 24 - screen.height);
          stops.push({ x: box.x, y: y - at, at, link, turn: { x: 0, y: 0 } });
        });
        // Each stop shares one direction with the stretches on both sides, so the curve has no corner. Their harmonic mean,
        // or none where they oppose, keeps it from swinging past a stop and back.
        const slope = (i: number, k: "x" | "y") => (stops[i + 1][k] - stops[i][k]) / (stops[i + 1].at - stops[i].at);
        const turn = (i: number, k: "x" | "y") => {
          const [a, b] = [slope(Math.max(0, i - 1), k), slope(Math.min(stops.length - 2, i), k)];
          return a * b > 0 ? (2 * a * b) / (a + b) : 0;
        };
        stops.forEach((stop, i) => (stop.turn = { x: turn(i, "x"), y: turn(i, "y") }));
        if (held) Object.assign(held, inside(held));
      };

      const curve = (scroll: number) => {
        const i = clamp(0, stops.length - 2, stops.findLastIndex((stop) => scroll >= stop.at));
        const [a, b] = [stops[i], stops[i + 1]];
        const span = b.at - a.at;
        let p = clamp(0, 1, (scroll - a.at) / span);
        if (still) p = Math.round(p);
        const along = (k: "x" | "y") =>
          mix(a[k], b[k], smooth(p)) + span * p * (1 - p) * ((1 - p) * a.turn[k] - p * b.turn[k]); // a cubic Hermite curve
        return { x: along("x"), y: along("y") + a.at + span * p, near: p < 0.5 ? i : i + 1 };
      };

      const inside = ({ x, y }: Point) => ({
        x: clamp(EDGE, screen.width - clock.offsetWidth - EDGE, x),
        y: clamp(screen.top + EDGE, screen.height - clock.offsetHeight - EDGE, y),
      });

      const place = () => {
        const scroll = trigger!.progress * trigger!.end;
        const velocity = trigger!.getVelocity();
        const on = curve(scroll);
        // He belongs to the screen, except where he is fixed to the page: before the first stop, and with reduced motion.
        // Phones scroll ahead of scripts, so whichever he is attached to is the one he cannot shake against.
        let [x, y, free] = [on.x, on.y - scroll, !still && scroll > stops[0].at];
        near = on.near;

        if (jump) {
          const end = stops[jump.to].link;
          const done = clamp(0, 1, (scroll - jump.from) / (end - jump.from));
          if (Math.abs(end - scroll) < 1) {
            jump = undefined;
            rest.restart(true);
          } else if (lenis.isScrolling === "smooth" && lenis.userData.jump) {
            const goal = curve(end);
            x = mix(jump.x, goal.x, done);
            y = mix(jump.y, goal.y - end, done);
            free = true;
          } else {
            jump = undefined; // the visitor took over the scroll on the way
            hold(at);
            rejoin(0.9);
          }
        }

        if (held) {
          const way = Math.sign(near - held.section);
          let target = 0;
          if (way && !grab) {
            const next = stops[held.section + way].at;
            const half = (stops[held.section].at + next) / 2;
            target = still ? 1 : smooth(clamp(0, 1, (scroll - half) / (next - half)));
          }
          if (still) held.joined = Math.max(held.joined, target);
          else if (target !== held.target && !back?.isActive()) {
            held.target = target;
            // the hand-back is tied to scroll too; the short tween only stops a very fast scroll from teleporting him
            gsap.to(held, { joined: target, duration: 0.6, ease: "power2.out", overwrite: true, onUpdate: place });
          }
          if (held.joined > 0.999) held = undefined;
          else {
            x = mix(held.x, x, held.joined);
            y = mix(held.y, y, held.joined) - 40 * Math.sin(Math.PI * held.joined);
            free = true;
          }
        }

        if (free !== loose) {
          loose = free;
          Object.assign(clock.style, free ? { position: "fixed", left: "0", top: "0" } : { position: "", left: "", top: "" });
        }
        gsap.set(clock, free ? { x, y } : { x: x - stops[0].x, y: y + scroll - stops[0].y - stops[0].at });

        const across = scroll === lastScroll ? 0 : ((x - at.x) / (scroll - lastScroll)) * velocity;
        const riding = !held || held.joined > 0;
        lastScroll = scroll;
        at = { x, y };

        if (still) {
          if (near !== said && !grab) settle();
          return;
        }
        if (grab) return;
        const speed = riding ? Math.abs(velocity) : 0;
        if (speed > 60) {
          if (!flying) takeOff();
          float(Math.min(0.5, speed / 3000), across / 140 + velocity / 900, -velocity / 100);
          rest.restart(true);
        }
        if (shown) {
          const spot = beside();
          if (speed > 900 || near !== said || spot.side !== side) hide();
          else {
            noteX(spot.x - clamp(-12, 12, across / 60));
            noteY(spot.y);
          }
        }
      };

      // --- how he carries himself

      // Lifted, tilted, pushed along by the water, and bobbing on it. The bob never stops, so it also draws the other three.
      const air = { up: 0, tilt: 0, drift: 0, bob: 0 };
      const carry = () => {
        gsap.set(handle, { y: -18 * air.up + air.drift - 4 * air.bob, scale: 1 + 0.07 * air.up, rotation: air.tilt + 1.6 * air.bob - 0.8 });
        gsap.set(shadow, { opacity: 1 - 0.65 * air.up - 0.15 * air.bob, scale: 1 + 0.35 * air.up + 0.04 * air.bob });
      };
      const rise = gsap.quickTo(air, "up", { duration: 0.35, ease: "power2.out" });
      const tilt = gsap.quickTo(air, "tilt", { duration: 0.7, ease: "power2.out" });
      const push = gsap.quickTo(air, "drift", { duration: 0.7, ease: "power2.out" });
      const float = (up: number, lean: number, drift = 0) => {
        if (still) return;
        rise(up);
        tilt(clamp(-10, 10, lean));
        push(clamp(-20, 20, drift));
      };

      let act: gsap.core.Timeline | undefined;
      const perform = () => {
        act?.kill();
        return (act = gsap.timeline());
      };

      const takeOff = () => {
        flying = true;
        perform()
          .to(arm, { rotation: -24, duration: 0.5, ease: "sine.inOut" })
          .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.4, ease: "sine.inOut" }, 0);
      };

      const settle = () => {
        const pose = poses[perches[near].dataset.perch!];
        const squash = impact;
        flying = false;
        impact = 0;
        if (still) {
          gsap.set(arm, { rotation: pose.arm.at(-1) });
          gsap.set(body, { rotation: pose.lean.at(-1) });
        } else {
          float(0, 0);
          const land = perform()
            .to(body, { scaleX: 1 + 0.05 * squash, scaleY: 1 - 0.09 * squash, duration: 0.09, ease: "power2.out" }, 0.08)
            .to(body, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "power2.out" });
          pose.arm.forEach((rotation, i) => land.to(arm, { rotation, duration: 0.32, ease: "sine.inOut" }, 0.1 + i * 0.32));
          pose.lean.forEach((rotation, i) => land.to(body, { rotation, duration: 0.32, ease: "sine.inOut" }, 0.1 + i * 0.32));
        }
        say();
      };
      const rest = gsap
        .delayedCall(0.1, () => {
          if (grab) float(1, 0);
          else if (!jump) settle(); // a late frame on the way must not introduce a section he is only passing
        })
        .pause();

      // --- his note

      let shown = false;
      let said = -1;
      let side = "";
      const noteX = gsap.quickTo(note, "x", { duration: 0.3, ease: "power3.out" });
      const noteY = gsap.quickTo(note, "y", { duration: 0.3, ease: "power3.out" });

      // To his right if it fits, else his left, else above or below him. Offsets are from where the stylesheet puts it.
      const beside = () => {
        const { offsetWidth: w, offsetHeight: h, offsetLeft, offsetTop } = note;
        const [cw, ch] = [clock.offsetWidth, clock.offsetHeight];
        const right = at.x + cw + GAP + w <= screen.width - EDGE;
        const left = at.x - GAP - w >= EDGE;
        const floor = Math.max(screen.height - EDGE, at.y + ch); // he can start below the fold on a short phone
        const above = at.y - 2 * GAP - h >= screen.top + EDGE; // twice the gap, because he floats upwards
        const [x, y] =
          right || left
            ? [right ? cw + GAP : -GAP - w, clamp(screen.top + EDGE, floor - h, at.y + offsetTop) - at.y]
            : [clamp(EDGE, screen.width - w - EDGE, at.x + (cw - w) / 2) - at.x, above ? -2 * GAP - h : ch + GAP];
        return { x: x - offsetLeft, y: y - offsetTop, side: right ? "right" : left ? "left" : above ? "above" : "below" };
      };

      const hide = () => {
        shown = false;
        gsap.to(note, { opacity: 0, duration: still ? 0 : 0.12, overwrite: "auto" });
      };

      const say = () => {
        said = near;
        text.textContent = lines[near];
        setLine(lines[near]);
        const spot = beside();
        side = spot.side;
        if (shown) {
          noteX(spot.x);
          noteY(spot.y);
        } else {
          shown = true;
          noteX(spot.x, spot.x);
          noteY(spot.y, spot.y);
          gsap.to(note, { opacity: 1, duration: still ? 0 : 0.25, delay: still ? 0 : 0.12, overwrite: "auto" });
        }
      };

      // --- picking him up

      let back: gsap.core.Tween | undefined;
      const hold = (point: Point) => {
        back?.kill();
        if (held) gsap.killTweensOf(held);
        held = { ...inside(point), section: near, joined: 0, target: 0 };
      };

      const pickUp = (e: PointerEvent) => {
        if (grab || !e.isPrimary || e.button) return;
        handle.setPointerCapture(e.pointerId);
        grab = { id: e.pointerId, x: e.clientX - at.x, y: e.clientY - at.y, before: back?.isActive() ? undefined : held, moved: false };
        jump = undefined;
        hold(at);
        hide();
        if (still) return;
        impact = 1;
        float(1, 0);
        perform()
          .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.15 })
          .to(arm, { rotation: 20, duration: 0.22, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);
      };

      const drag = (e: PointerEvent) => {
        if (!grab || !held || e.pointerId !== grab.id) return;
        const to = { x: e.clientX - grab.x, y: e.clientY - grab.y };
        if (!grab.moved && Math.hypot(to.x - held.x, to.y - held.y) < 4) return;
        grab.moved = true;
        Object.assign(held, inside(to));
        float(1, e.movementX * 1.2);
        rest.restart(true);
        place();
      };

      // Heard on the window, for a release and a cancelled touch alike, so he can never stay stuck to the pointer.
      const drop = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        const { moved, before } = grab;
        grab = undefined;
        rest.pause();
        if (moved) held!.section = near;
        else held = before;
        place();
        const twice = !moved && e.timeStamp - lastTap < 350;
        lastTap = moved ? -1000 : e.timeStamp;
        if (twice && held) sendBack();
        else settle();
      };

      const sendBack = () => {
        if (!held) return;
        gsap.killTweensOf(held);
        if (still) {
          held = undefined;
          place();
          return settle();
        }
        hide();
        takeOff();
        impact = 0.7;
        const on = curve(lastScroll);
        rejoin(clamp(0.45, 0.8, Math.hypot(on.x - held.x, on.y - lastScroll - held.y) / 800));
      };

      // From wherever he is held, back onto the curve.
      const rejoin = (duration: number) => {
        const across = curve(lastScroll).x - held!.x;
        back = gsap.to(held!, {
          joined: 1,
          duration,
          ease: "power2.inOut",
          onUpdate: () => {
            if (held) float(Math.sin(Math.PI * held.joined), (across / 60) * Math.sin(Math.PI * held.joined));
            place();
          },
          onComplete: settle,
        });
      };

      const leap = (e: MouseEvent) => {
        const hash = (e.target as Element).closest("a")?.hash;
        const to = perches.findIndex((perch) => `#${perch.closest("section")!.id}` === hash);
        if (still || to < 0 || Math.abs(stops[to].link - lastScroll) < 2) return;
        back?.kill();
        if (held) gsap.killTweensOf(held);
        held = undefined;
        jump = { ...at, from: lastScroll, to };
      };

      const press = (e: KeyboardEvent) => {
        const step = arrows[e.key];
        if (!step) return;
        e.preventDefault();
        hold({ x: at.x + step[0], y: at.y + step[1] });
        place();
        rest.restart(true);
      };
      // Enter and Space reach a button as a click with no pointer behind it.
      const enter = (e: MouseEvent) => e.detail === 0 && sendBack();

      // --- start

      const remeasure = () => {
        measure();
        place();
      };
      const begin = (e?: Event) => {
        gsap.set(note, { opacity: 0 });
        if (e) impact = 1; // he has just flown in from the opening
        measure();
        // on a page that starts scrolled, onUpdate already runs inside create()
        trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            trigger = self;
            place();
          },
        });
        place();
        settle();
        if (!still) gsap.to(air, { bob: 1, duration: 1.7, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: carry });
        ScrollTrigger.addEventListener("refresh", remeasure);
        document.addEventListener("click", leap);
        handle.addEventListener("pointerdown", pickUp);
        handle.addEventListener("pointermove", drag);
        window.addEventListener("pointerup", drop);
        window.addEventListener("pointercancel", drop);
        handle.addEventListener("keydown", press);
        handle.addEventListener("click", enter);
      };

      if ("opening" in document.documentElement.dataset) window.addEventListener("opening-done", begin, { once: true });
      else begin();

      return () => {
        window.removeEventListener("opening-done", begin);
        ScrollTrigger.removeEventListener("refresh", remeasure);
        document.removeEventListener("click", leap);
        gsap.killTweensOf(air);
        handle.removeEventListener("pointerdown", pickUp);
        handle.removeEventListener("pointermove", drag);
        window.removeEventListener("pointerup", drop);
        window.removeEventListener("pointercancel", drop);
        handle.removeEventListener("keydown", press);
        handle.removeEventListener("click", enter);
        if (held) gsap.killTweensOf(held);
        back?.kill();
        act?.kill();
        gsap.set([clock, handle, body, arm, shadow, note], { clearProps: "all" });
      };
    });

    return () => mm.revert();
  }, [lines, lenis]);

  return null;
}
