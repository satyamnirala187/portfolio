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
  request: { arm: [-132, -120, -128], lean: [-3] }, // down at the form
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
// `from` and `to` are the ends of the edge it is on, which is as wide as the perch's parent.
type Stop = Point & { at: number; land: number; link: number; stuck: number; held: number; from: number; to: number; perch: HTMLElement };

// Where he was put down, at the scroll position `since`. On an edge that is `seat`, and `down` is how far he has slid
// onto it from `drop`.
type Held = Point & { section: number; since: number; joined: number; target: number; seat?: HTMLElement; drop: Point; down: number };

type Visit = { seat: HTMLElement; line: string; hit: number };

// Mr. Clock sits on the top edge of every section, in its empty [data-perch], and rides along with the page. When his seat
// reaches the header he floats down to the next one, and the scroll position alone decides where on the way he is.
// A nav click takes him straight to the target, and dragging holds him in place until the next seat scrolls in.
// Put down on an edge, he sits there, and that spot is his seat on it from then on. An open case file (case-files.tsx)
// calls him over with a "folder" event, and a service form (service-forms.tsx) has him stamp with a "stamp" event.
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
      let hidden = false; // behind the papers
      let held: Held | undefined;
      let origin: Point = { x: 0, y: 0 }; // where the stylesheet puts him on the page
      const moved = new Map<HTMLElement, number>(); // seats the visitor chose, 0 to 1 along their edge
      let grab: { id: number; x: number; y: number; moved: boolean } | undefined;
      let jump: (Point & { from: number; to: number }) | undefined;
      let lastTap = -1000;
      let seated = true;
      let flying = false;
      let bob: gsap.core.Tween | undefined;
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
          const edge = perch.parentElement!.getBoundingClientRect();
          const [from, to] = [edge.left, edge.right - box.width];
          const x = moved.has(perch) ? mix(from, to, moved.get(perch)!) : box.x;
          if (!stops.length) origin = { x: box.x, y };
          const last = stops.at(-1);
          const before = last?.at ?? -1;
          const met = Math.max(before + 1, Math.min(max, y - screen.top - HEADROOM)); // his seat would reach the header here
          const there = sticky ? Math.min(met, stuck) : met;
          const ride = Math.min(screen.height * 0.45, (there - before) * 0.55);
          // no flight is a dash: a long way down lands later, and a long way sideways sets off sooner
          const land = last ? Math.min(there, Math.max(there - ride, before + (y - last.y - last.held) / 2)) : there - ride;
          if (last) last.at = clamp(Math.max(0, last.land), last.at, land - 1.2 * Math.abs(x - last.x));
          stops.push({ x, y, at: Math.min(max, met + held), land, link: clamp(0, max, top - padding), stuck, held, from, to, perch });
        });
        if (held) Object.assign(held, inside(held));
      };

      const carried = ({ stuck, held }: Stop, scroll: number) => clamp(0, held, scroll - stuck);
      const height = (stop: Stop, scroll: number) => stop.y + carried(stop, scroll) - scroll; // of a seat, on the screen

      // The seat he is on, or nearest to.
      const here = () => {
        const seat = held && held.joined < 0.5 ? stops.findIndex(({ perch }) => perch === held!.seat) : -1;
        return seat < 0 ? near : seat;
      };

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
          y: mix(height(a, scroll), height(b, scroll), smooth(p)),
          near,
          seated: p === 0 || p === 1,
          behind: p > 0 && p < 1 && Math.abs(height(b, scroll) - mix(height(a, scroll), height(b, scroll), smooth(p))) > clock.offsetHeight,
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
        const on = visit ? { ...visit.seat.getBoundingClientRect().toJSON(), near, seated: true, behind: false, stuck: true } : curve(scroll);
        const away = clock.parentElement !== home;
        // Sitting, he belongs to the page, and on his way or on a sticky seat to the screen. Phones scroll ahead of
        // scripts, so whichever he is attached to is the one he cannot shake against.
        let [x, y, free] = [on.x, on.y, away || (!still && (!on.seated || on.stuck))];
        let sits = on.seated;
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

        const seat = held && stops.find(({ perch }) => perch === held!.seat);
        if (held && seat) {
          const y = height(seat, scroll);
          const spot = inside({ x: seat.x, y });
          Object.assign(held, { x: mix(held.drop.x, spot.x, held.down), y: mix(held.drop.y, spot.y, held.down) });
          sits = held.down === 1 && spot.y === y;
          // the scroll has him on this same seat, so it can take over
          if (sits && on.seated && stops[near] === seat) held = undefined;
        } else if (held) sits = false;

        if (held) {
          const way = Math.sign(near - held.section);
          let target = 0;
          if (way && !grab) {
            const [from, to] = way > 0 ? [stops[held.section], stops[held.section + 1]] : [stops[held.section - 1], stops[held.section]];
            const half = (from.at + to.land) / 2;
            const reach = way * screen.height * 0.25;
            const start = way > 0 ? Math.max(half, held.since) : Math.min(half, held.since);
            const end = way > 0 ? Math.max(to.land, start + reach) : Math.min(from.at, start + reach);
            const done = clamp(0, 1, (scroll - start) / (end - start));
            target = still ? Math.ceil(done) : smooth(done);
          }
          if (still) held.joined = Math.max(held.joined, target);
          else if (target !== held.target && !back?.isActive()) {
            held.target = target;
            // the hand-back is tied to scroll too; the short tween only stops a very fast scroll from teleporting him
            gsap.to(held, { joined: target, duration: 0.6, ease: "power2.out", overwrite: true, onUpdate: place });
          }
          if (held.joined > 0.999) held = undefined;
          else if (seat && sits && !held.joined) {
            // sitting on an edge he was put on before the scroll brought him there
            [x, y] = [held.x, held.y];
            free = scroll > seat.stuck && carried(seat, scroll) < seat.held;
          } else {
            sits = false;
            x = mix(held.x, x, held.joined);
            y = mix(held.y, y, held.joined) - (away ? 0 : 40) * Math.sin(Math.PI * held.joined); // not up into the header on his way to a folder
            free = true;
          }
        }

        if (free !== loose) {
          loose = free;
          Object.assign(clock.style, free ? { position: "fixed", left: "0", top: "0" } : { position: "", left: "", top: "" });
        }
        // On his way down he slips behind the folders and forms instead of over what is written on them.
        const behind = on.behind && !held && !jump && !grab;
        if (behind !== hidden) clock.toggleAttribute("data-behind", (hidden = behind));
        gsap.set(clock, free ? { x, y } : { x: x - origin.x, y: y + scroll - origin.y });

        const across = scroll === lastScroll ? 0 : ((x - at.x) / (scroll - lastScroll)) * velocity;
        seated = sits && !jump;
        const riding = !held || held.joined > 0;
        lastScroll = scroll;
        at = { x, y };
        bob?.paused(y > screen.height || y + sink / LEGS < 0); // nobody sees him there

        if (still) {
          if (here() !== said && !grab) settle();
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
          const spot = spots().find((spot) => spot.side === side);
          if (speed > 900 || here() !== said || !spot || !(seated || held)) hide();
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
      let blow: gsap.core.Timeline | undefined; // the one that brings a stamp down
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
        const pose = poses[visit ? "folder" : stops[here()].perch.dataset.perch!] ?? quiet;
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
          else if (blow?.isActive()) rest.restart(true); // the page can be scrolling while he stamps
          else if (!jump) settle(); // a late frame on the way must not introduce a section he is only passing
        })
        .pause();

      // --- his note

      let shown = false;
      let said = -1;
      let side = "";
      const noteX = gsap.quickTo(note, "x", { duration: 0.3, ease: "power3.out" });
      const noteY = gsap.quickTo(note, "y", { duration: 0.3, ease: "power3.out" });

      // Where his note fits beside him, best place first. Offsets are from where the stylesheet puts it.
      const spots = () => {
        const { offsetWidth: w, offsetHeight: h, offsetLeft, offsetTop } = note;
        const [cw, ch] = [clock.offsetWidth, clock.offsetHeight];
        if (!visit && at.y + ch / 2 < screen.top) return []; // the last seat can scroll away behind the header with him
        const top = (visit ? 0 : screen.top) + EDGE;
        const floor = Math.max(screen.height - EDGE, at.y + ch); // he can start below the fold on a short phone
        const level = clamp(top, floor - h, at.y + offsetTop) - at.y - offsetTop;
        const centre = clamp(EDGE, screen.width - w - EDGE, at.x + (cw - w) / 2) - at.x - offsetLeft;
        return [
          { side: "right", x: cw + GAP - offsetLeft, y: level, fits: !visit && at.x + cw + GAP + w <= screen.width - EDGE }, // in an open folder the × is there
          { side: "left", x: -GAP - w - offsetLeft, y: level, fits: at.x - GAP - w >= EDGE },
          { side: "above", x: centre, y: -2 * GAP - h - offsetTop, fits: at.y - 2 * GAP - h >= top }, // twice the gap, because he floats upwards
          { side: "below", x: centre, y: ch + GAP - offsetTop, fits: visit || at.y + ch + GAP + h <= screen.height - EDGE },
        ].filter(({ fits }) => fits);
      };

      // Nothing to read or press is under it there.
      const clear = ({ x, y }: Point) => {
        const [left, top] = [at.x + note.offsetLeft + x, at.y + note.offsetTop + y];
        return gsap.utils.toArray<HTMLElement>("#page :is(main, footer) :is(h1, h2, h3, p, a, button, dt, dd, label, input, textarea)").every((el) => {
          const box = el.getBoundingClientRect();
          return clock.contains(el) || box.right <= left || box.left >= left + note.offsetWidth || box.bottom <= top || box.top >= top + note.offsetHeight;
        });
      };

      const hide = () => {
        shown = false;
        gsap.to(note, { opacity: 0, duration: still ? 0 : 0.12, overwrite: "auto" });
      };

      const say = () => {
        said = here();
        const line = visit?.line ?? stops[said].perch.dataset.says;
        if (!line) return hide();
        text.textContent = line;
        setLine(line);
        // The space above every edge is kept free for it, but not below. On his way down it would cover what he passes.
        const spot = seated || held || visit ? spots().find((spot) => visit || (seated && spot.side !== "below") || clear(spot)) : undefined;
        if (!spot) return hide();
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
        const drop = inside(point);
        held = { ...drop, section: near, since: lastScroll, joined: 0, target: 0, drop, down: 0 };
      };

      // Let go on the edge of a section, he sits down on it right there.
      const sitDown = () => {
        const off = (stop: Stop) => Math.abs(height(stop, lastScroll) - at.y);
        const half = clock.offsetWidth / 2;
        const [seat] = stops.filter(({ from, to }) => at.x > from - half && at.x < to + half).sort((a, b) => off(a) - off(b));
        if (visit || !seat || off(seat) > clock.offsetHeight / 2) return;
        moved.set(seat.perch, (clamp(seat.from, seat.to, at.x) - seat.from) / (seat.to - seat.from || 1));
        measure();
        Object.assign(held!, { seat: seat.perch, drop: at, section: stops.findIndex(({ perch }) => perch === seat.perch) });
        stand(false);
        if (still) held!.down = 1;
        else gsap.to(held!, { down: 1, duration: 0.25, ease: "power2.out", onUpdate: place, onComplete: say });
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
          Object.assign(held!, { section: near, since: lastScroll });
          lastTap = -1000;
          sitDown();
          place();
          return settle();
        }
        const twice = e.timeStamp - lastTap < 350;
        lastTap = e.timeStamp;
        if (twice && astray()) reset();
        else if (!held || held.seat) getUp(!standing);
      };
      const astray = () => !!held || moved.has(stops[near].perch);
      const reset = () => {
        if (!held) hold(at);
        held!.seat = undefined;
        if (!visit) {
          moved.clear();
          measure();
        }
        sendBack();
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
        const to = stops.findIndex(({ perch }) => `#${perch.closest("section")?.id}` === hash); // none for a seat that a hot reload has replaced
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
        if (astray()) reset();
        else getUp(!standing);
      };

      // His hand comes down `hit` seconds from now, together with the stamp on a form.
      const strike = (e: Event) => {
        if (grab || still) return;
        const hit = (e as CustomEvent<number>).detail;
        const after = (poses[stops[here()].perch.dataset.perch!] ?? point).arm.at(-1);
        blow = perform()
          .to(arm, { rotation: 30, duration: hit - 0.1, ease: "power2.out" })
          .to(body, { rotation: 2, scaleX: 1, scaleY: 1, duration: hit - 0.1, ease: "power2.out" }, 0)
          .to(arm, { rotation: -104, duration: 0.1, ease: "power2.in" })
          .to(body, { rotation: -3, duration: 0.1, ease: "power2.in" }, "<")
          .to(arm, { rotation: after, duration: 0.3, ease: "sine.inOut" }, "+=0.12")
          .to(body, { rotation: 0, duration: 0.3, ease: "sine.inOut" }, "<");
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
        if (!still) bob = gsap.to(air, { bob: 1, duration: 1.7, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: carry });
        ScrollTrigger.addEventListener("refresh", remeasure);
        document.addEventListener("click", leap);
        window.addEventListener("folder", callOver);
        window.addEventListener("stamp", strike);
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
        window.removeEventListener("stamp", strike);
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
