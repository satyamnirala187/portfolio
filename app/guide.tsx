"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLine } from "@/lib/voice";

// What he does once he has sat down. Arm 0 is the raised hand and negative swings it out to the left; lean tilts him over his seat.
const wave = { arm: [16, 0, 16, 0, 16, 0], lean: [0] };
const point = { arm: [-92, -82, -88], lean: [-2] };
const poses: Record<string, { arm: number[]; lean: number[] }> = {
  home: wave,
  "case-files": point,
  timeline: { arm: [-18], lean: [3, -2, 2, 0] },
  "service-forms": { arm: [26, 26, -96], lean: [2, 2, -2, 0] }, // stamp
  notes: { arm: [10], lean: [-4] }, // curious
  request: point,
  folder: { arm: [-112, -100, -108], lean: [-3, -2] }, // his hand comes down with the stamp
};
const quiet = { arm: [0], lean: [0] };

const GAP = 12; // between him and his note
const EDGE = 8; // kept clear at the sides of the screen
const HEADROOM = 8; // between the header and him when his seat has to leave
const LEGS = 0.21; // how much of his height is legs: he sinks by this much to sit down
const HANG = 1.3; // toes down, his legs reach further than when he stands on them
const arrows: Record<string, [number, number]> = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] };

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smooth = (p: number) => p * p * (3 - 2 * p);
const find = (part: string) => document.querySelector<HTMLElement>(part)!;

type Point = { x: number; y: number };

// x and y are the seat's place on the page. He leaves it at the scroll position `at`, and arrives at `land`.
// A seat in a sticky part of its section stays still on the screen for the `held` pixels after `stuck`.
type Stop = Point & { at: number; land: number; link: number; stuck: number; held: number; perch: HTMLElement };

type Visit = { seat: HTMLElement; line: string; hit: number };

// Mr. Clock sits on the top edge of every section, in its empty [data-perch], and rides along with the page. When his seat
// reaches the header he floats down to the next one, and the scroll position alone decides where on the way he is.
// A nav click takes him straight to the target, dragging holds him in place until the next seat scrolls in,
// and an open case file (case-files.tsx) calls him over with a "folder" event.
export function Guide() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add({ still: "(prefers-reduced-motion: reduce)", moving: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
      const still = conditions!.still;
      const { clamp } = gsap.utils;
      const [clock, handle, body, arm, shadow, note, text] = [
        "[data-clock]",
        "[data-clock-handle]",
        "[data-clock-body]",
        "[data-clock-arm]",
        "[data-shadow]",
        "[data-bubble]",
        "[data-line]",
      ].map(find);
      const legs = gsap.utils.toArray<HTMLElement>("[data-clock-leg]");
      const home = clock.parentElement!;

      let trigger: ScrollTrigger | undefined;
      let stops: Stop[] = [];
      let screen = { width: 0, height: 0, top: 0 };
      let at: Point = { x: 0, y: 0 }; // where he is on the screen now
      let near = 0; // the closest seat
      let visit: Visit | undefined;
      let standing = false;
      let sink = 0; // LEGS in pixels
      let lastScroll = 0;
      let loose: boolean | undefined;
      let held: (Point & { section: number; joined: number; target: number }) | undefined;
      let grab: { id: number; x: number; y: number; moved: boolean } | undefined;
      let jump: (Point & { from: number; to: number }) | undefined;
      let lastTap = -1000;
      let flying = false;
      let impact = 0; // how hard he lands, 0 to 1: only after being carried or sent somewhere

      // --- where the scroll puts him

      const measure = () => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
        const max = ScrollTrigger.maxScroll(window);
        screen = { width: document.documentElement.clientWidth, height: window.innerHeight, top: find("header").getBoundingClientRect().bottom };
        sink = clock.offsetHeight * LEGS;
        stops = [];
        gsap.utils.toArray<HTMLElement>("#page [data-perch]").forEach((perch) => {
          const box = perch.getBoundingClientRect();
          if (!box.width) return; // only used on the other screen size
          const section = perch.closest("section")!;
          const top = section.getBoundingClientRect().top + window.scrollY;
          // a sticky part is the first thing in its section, so that is where it is before it sticks
          let part = perch.parentElement!;
          while (part !== section && getComputedStyle(part).position !== "sticky") part = part.parentElement!;
          const sticky = part !== section;
          const held = sticky ? section.offsetHeight - part.offsetHeight : 0;
          const stuck = sticky ? top - parseFloat(getComputedStyle(part).top) : 0;
          const y = sticky ? top + box.y - part.getBoundingClientRect().y : box.y + window.scrollY;
          const last = stops.at(-1);
          const before = last?.at ?? -1;
          const met = Math.max(before + 1, Math.min(max, y - screen.top - HEADROOM)); // his seat would reach the header here
          const there = sticky ? Math.min(met, stuck) : met;
          const ride = Math.min(screen.height * 0.45, (there - before) * 0.55);
          // no flight is a dash: a long way down lands later, and a long way sideways sets off sooner
          const land = last ? Math.min(there, Math.max(there - ride, before + (y - last.y - last.held) / 2)) : there - ride;
          if (last) last.at = clamp(Math.max(0, last.land, last.stuck + last.held), last.at, land - 1.2 * Math.abs(box.x - last.x));
          stops.push({ x: box.x, y, at: Math.min(max, met + held), land, link: clamp(0, max, top - padding), stuck, held, perch });
        });
        if (held) Object.assign(held, inside(held));
      };

      const carried = ({ stuck, held }: Stop, scroll: number) => clamp(0, held, scroll - stuck);

      // Where he is on the screen at a scroll position. On his way he starts and ends at the page's own speed, so he
      // lifts off one seat and settles on the next without a jolt.
      const curve = (scroll: number) => {
        const i = Math.max(0, stops.findLastIndex((stop) => scroll >= stop.at));
        const [a, b] = [stops[i], stops[i + 1] ?? stops[i]];
        let p = a === b ? 0 : clamp(0, 1, (scroll - a.at) / (b.land - a.at));
        if (still) p = p > 0.3 ? 1 : 0;
        const near = p < 0.5 ? i : i + 1;
        const ride = carried(stops[near], scroll);
        return {
          x: mix(a.x, b.x, smooth(p)),
          y: mix(a.y + carried(a, scroll), b.y + carried(b, scroll), smooth(p)) - scroll,
          near,
          seated: p === 0 || p === 1,
          stuck: ride > 0 && ride < stops[near].held,
        };
      };

      const inside = ({ x, y }: Point) => ({
        x: clamp(EDGE, screen.width - clock.offsetWidth - EDGE, x),
        y: clamp((visit ? 0 : screen.top) + EDGE, screen.height - clock.offsetHeight - EDGE, y),
      });

      const place = () => {
        const scroll = trigger!.progress * trigger!.end;
        const velocity = trigger!.getVelocity();
        const on = visit ? { ...visit.seat.getBoundingClientRect().toJSON(), near, seated: true, stuck: true } : curve(scroll);
        const away = clock.parentElement !== home;
        // Sitting, he belongs to the page, and on his way or on a sticky seat to the screen. Phones scroll ahead of
        // scripts, so whichever he is attached to is the one he cannot shake against.
        let [x, y, free] = [on.x, on.y, away || (!still && (!on.seated || on.stuck))];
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
            y = mix(jump.y, goal.y, done);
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
            const [from, to] = way > 0 ? [stops[held.section], stops[held.section + 1]] : [stops[held.section - 1], stops[held.section]];
            const half = (from.at + to.land) / 2;
            const end = way > 0 ? to.land : from.at;
            target = still ? 1 : smooth(clamp(0, 1, (scroll - half) / (end - half)));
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
            y = mix(held.y, y, held.joined) - (away ? 0 : 40) * Math.sin(Math.PI * held.joined); // not up into the header on his way to a folder
            free = true;
          }
        }

        if (free !== loose) {
          loose = free;
          Object.assign(clock.style, free ? { position: "fixed", left: "0", top: "0" } : { position: "", left: "", top: "" });
        }
        gsap.set(clock, free ? { x, y } : { x: x - stops[0].x, y: y + scroll - stops[0].y });

        const across = scroll === lastScroll ? 0 : ((x - at.x) / (scroll - lastScroll)) * velocity;
        const seated = on.seated && !held && !jump;
        const riding = !held || held.joined > 0;
        lastScroll = scroll;
        at = { x, y };

        if (still) {
          if (near !== said && !grab) settle();
          return;
        }
        if (grab) return;
        const speed = riding ? Math.abs(velocity) : 0;
        if (seated && flying) {
          flying = false;
          float(0, 0);
        }
        afloat(seated ? 0 : 1);
        if (speed > 60) {
          if (!seated) {
            if (!flying) takeOff();
            float(Math.min(0.5, speed / 3000), across / 140 + velocity / 900, -velocity / 100);
          }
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

      // Lifted, tilted, pushed along by the water, standing or sitting, and afloat or on something solid.
      // The bob never stops, so it also draws the others: it rocks him while he floats, and swings his legs while he sits.
      const air = { up: 0, tilt: 0, drift: 0, stand: 0, afloat: 0, bob: 0 };
      const carry = () => {
        const seat = 1 - air.stand;
        const rotation = air.tilt + (1.6 * air.bob - 0.8) * air.afloat;
        gsap.set(handle, { y: sink * seat - 18 * air.up + air.drift - 4 * air.bob * air.afloat, scale: 1 + 0.07 * air.up, rotation });
        gsap.set(shadow, {
          y: sink * seat * air.afloat, // under his feet in the air, under his seat on an edge
          opacity: 1 - 0.65 * air.up - 0.15 * air.bob * air.afloat,
          scale: 1 + 0.35 * air.up,
        });
        legs.forEach((leg, i) => {
          const swing = i ? air.bob : 1 - air.bob;
          const out = seat * (3 + 5 * swing) * (i ? -1 : 1);
          gsap.set(leg, { rotation: out - 0.8 * rotation, scaleY: 1 + seat * (HANG - 1 - 0.1 * swing), scaleX: i ? -1 : 1 });
        });
      };
      const rise = gsap.quickTo(air, "up", { duration: 0.35, ease: "power2.out" });
      const tilt = gsap.quickTo(air, "tilt", { duration: 0.7, ease: "power2.out" });
      const push = gsap.quickTo(air, "drift", { duration: 0.7, ease: "power2.out" });
      const afloat = gsap.quickTo(air, "afloat", { duration: 0.5, ease: "power2.out" });
      const upright = gsap.quickTo(air, "stand", { duration: 0.45, ease: "power2.inOut" });
      const stand = (up: boolean) => {
        standing = up;
        if (!still) return void upright(up ? 1 : 0);
        air.stand = up ? 1 : 0;
        carry();
      };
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
        stand(!!visit); // on a folder he is at work, everywhere else he sits
        perform()
          .to(arm, { rotation: -24, duration: 0.5, ease: "sine.inOut" })
          .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.4, ease: "sine.inOut" }, 0);
      };

      const settle = () => {
        const pose = poses[visit ? "folder" : stops[near].perch.dataset.perch!] ?? quiet;
        const begin = visit ? 0 : 0.1;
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
          pose.arm.forEach((rotation, i) => land.to(arm, { rotation, duration: 0.32, ease: "sine.inOut" }, begin + i * 0.32));
          pose.lean.forEach((rotation, i) => land.to(body, { rotation, duration: 0.32, ease: "sine.inOut" }, begin + i * 0.32));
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
        const top = (visit ? 0 : screen.top) + EDGE;
        const right = !visit && at.x + cw + GAP + w <= screen.width - EDGE; // in an open folder the × is there
        const left = at.x - GAP - w >= EDGE;
        const floor = Math.max(screen.height - EDGE, at.y + ch); // he can start below the fold on a short phone
        const above = at.y - 2 * GAP - h >= top; // twice the gap, because he floats upwards
        const [x, y] =
          right || left
            ? [right ? cw + GAP : -GAP - w, clamp(top, floor - h, at.y + offsetTop) - at.y]
            : [clamp(EDGE, screen.width - w - EDGE, at.x + (cw - w) / 2) - at.x, above ? -2 * GAP - h : ch + GAP];
        return { x: x - offsetLeft, y: y - offsetTop, side: right ? "right" : left ? "left" : above ? "above" : "below" };
      };

      const hide = () => {
        shown = false;
        gsap.to(note, { opacity: 0, duration: still ? 0 : 0.12, overwrite: "auto" });
      };

      const say = () => {
        said = near;
        const line = visit?.line ?? stops[near].perch.dataset.says;
        if (!line) return hide();
        text.textContent = line;
        setLine(line);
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
        grab = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      };

      const drag = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        if (!grab.moved) {
          if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 4) return;
          grab = { id: e.pointerId, x: grab.x - at.x, y: grab.y - at.y, moved: true };
          jump = undefined;
          impact = 1;
          hold(at);
          hide();
          stand(true);
          if (!still)
            perform()
              .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.15 })
              .to(arm, { rotation: 20, duration: 0.22, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);
        }
        Object.assign(held!, inside({ x: e.clientX - grab.x, y: e.clientY - grab.y }));
        float(1, e.movementX * 1.2);
        rest.restart(true);
        place();
      };

      // Heard on the window, for a release and a cancelled touch alike, so he can never stay stuck to the pointer.
      const drop = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.id) return;
        const { moved } = grab;
        grab = undefined;
        if (moved) {
          rest.pause();
          held!.section = near;
          lastTap = -1000;
          place();
          return settle();
        }
        const twice = e.timeStamp - lastTap < 350;
        lastTap = e.timeStamp;
        if (held && twice) sendBack();
        else if (!held) getUp(!standing);
      };

      // A click: he pushes himself up from his seat, or sits down again.
      const getUp = (up: boolean) => {
        stand(up);
        if (still) return;
        const { arm: swing } = up ? wave : quiet;
        const act = perform().to(body, { rotation: 0, scaleY: up ? 0.95 : 1, duration: 0.12, ease: "power2.out" });
        act.to(body, { scaleY: 1, duration: 0.3, ease: "power2.out" });
        swing.forEach((rotation, i) => act.to(arm, { rotation, duration: 0.28, ease: "sine.inOut" }, 0.1 + i * 0.28));
      };

      const sendBack = () => {
        if (!held) return;
        gsap.killTweensOf(held);
        if (still) {
          held = undefined;
          stand(!!visit);
          place();
          return settle();
        }
        hide();
        takeOff();
        impact = 0.7;
        const on = visit?.seat.getBoundingClientRect() ?? curve(lastScroll);
        rejoin(clamp(0.45, 0.8, Math.hypot(on.x - held.x, on.y - held.y) / 800));
      };

      // From wherever he is held, back onto the curve.
      const rejoin = (duration: number) => {
        const across = (visit?.seat.getBoundingClientRect() ?? curve(lastScroll)).x - held!.x;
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

      // An open case file calls him to its edge, and sends him home when it closes. He moves into the dialog for that,
      // because the browser puts a dialog above everything else on the page and switches the rest off.
      const callOver = (e: Event) => {
        const next = (e as CustomEvent<Visit | null>).detail ?? undefined;
        const dialog = next?.seat.closest("dialog");
        grab = jump = undefined;
        hold(at);
        Object.assign(held!, at);
        visit = next;
        if (dialog && clock.parentElement !== dialog) {
          dialog.append(clock);
          dialog.addEventListener("close", goHome, { once: true });
          loose = undefined;
        }
        if (still) return sendBack();
        hide();
        takeOff();
        impact = 0.5;
        rejoin(next ? next.hit - 0.32 : 0.42);
      };
      const goHome = () => {
        visit = undefined;
        home.append(clock);
        loose = undefined;
        place();
        if (!still) return;
        stand(false);
        settle();
      };

      const leap = (e: MouseEvent) => {
        const hash = (e.target as Element).closest("a")?.hash;
        const to = stops.findIndex(({ perch }) => `#${perch.closest("section")!.id}` === hash);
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
        stand(true);
        place();
        rest.restart(true);
      };
      // Enter and Space reach a button as a click with no pointer behind it.
      const enter = (e: MouseEvent) => {
        if (e.detail) return;
        if (held) sendBack();
        else getUp(!standing);
      };

      // --- start

      const remeasure = () => {
        measure();
        place();
      };
      const begin = (e?: Event) => {
        gsap.set(note, { opacity: 0 });
        if (e) impact = air.stand = 1; // he has just flown in from the opening, and lands on his feet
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
        carry();
        stand(false);
        settle();
        if (!still) gsap.to(air, { bob: 1, duration: 1.7, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: carry });
        ScrollTrigger.addEventListener("refresh", remeasure);
        document.addEventListener("click", leap);
        window.addEventListener("folder", callOver);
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
        window.removeEventListener("folder", callOver);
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
        if (clock.parentElement !== home) home.append(clock);
        gsap.set([clock, handle, body, arm, shadow, note, ...legs], { clearProps: "all" });
      };
    });

    return () => mm.revert();
  }, [lenis]);

  return null;
}
