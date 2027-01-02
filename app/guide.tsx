"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

// What he does once he has sat down. Arm 0 is the raised hand and negative swings it out to the left; lean tilts him over his seat.
const wave = { arm: [30, -12, 28, -10, 26, 0], lean: [0] };
const point = { arm: [-92, -82, -88], lean: [-2] };
const poses: Record<string, { arm: number[]; lean: number[] }> = {
  home: wave,
  "case-files": point,
  timeline: { arm: [-18], lean: [3, -2, 2, 0] },
  "service-forms": point,
  notes: { arm: [10], lean: [-4] }, // curious
  request: { arm: [-132, -120, -128], lean: [-3] }, // down at the form
  folder: { arm: [-112, -100, -108], lean: [-3, -2] }, // his hand comes down with the stamp
};
const quiet = { arm: [0], lean: [0] };

const GAP = 12; // between him and his note
const EDGE = 8; // kept clear at the sides of the screen
const HEADROOM = 8; // between the header and him when his seat has to leave
const TEXT = ":is(h1, h2, h3, p, a, dt, dd, li, label, input, textarea, figcaption)"; // what his note stays off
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

// What the visitor points at, taps or tabs to: the closest thing he has something to say about.
const about = (el: EventTarget | null) => (el instanceof Element ? el.closest<HTMLElement>("[data-tip]") : null) ?? undefined;
const focused = () => (document.activeElement?.matches(":focus-visible") ? about(document.activeElement) : undefined);

// how much of the boxes a w by h note at x, y lies over
const covers = (boxes: DOMRect[], x: number, y: number, w: number, h: number, from: number) =>
  boxes.reduce((sum, { left, right, top, bottom }) => sum + Math.max(0, Math.min(right, x + w) - Math.max(left, x)) * Math.max(0, Math.min(bottom, y + h) - Math.max(top, y, from)), 0);

// Mr. Clock sits on the top edge of every section, in its empty [data-perch], and rides along with the page. When his seat
// reaches the header he floats down his lane to the next one, and the scroll position alone decides where on the way he is.
// A nav click takes him straight to the target, and dragging holds him in place until the next seat scrolls in.
// Put down on an edge, he sits there, and that spot is his seat on it from then on. An open case file (case-files.tsx)
// calls him over with a "folder" event, and the request form (request.tsx) has him stamp with a "stamp" event.
// Asked about anything with a [data-tip], he points at it and his note says that instead.
export function Guide() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();

    mm.add({ still: "(prefers-reduced-motion: reduce)", moving: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
      const still = conditions!.still;
      const { clamp } = gsap.utils;
      const [clock, handle, body, arm, elbow, folder, shadow, note, text] = [
        "[data-clock]",
        "[data-clock-handle]",
        "[data-clock-body]",
        "[data-clock-arm]",
        "[data-clock-elbow]",
        "[data-clock-folder]",
        "[data-shadow]",
        "[data-bubble]",
        "[data-line]",
      ].map(find);
      const legs = gsap.utils.toArray<HTMLElement>("[data-clock-leg]");
      const eyes = gsap.utils.toArray<HTMLElement>("[data-clock-eye]");
      const layers = gsap.utils.toArray<HTMLElement>("[data-turn]");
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
      let asked: HTMLElement | undefined; // what he is talking about now
      let wanted: HTMLElement | undefined; // what he is asked about
      let held: Held | undefined;
      let origin: Point = { x: 0, y: 0 }; // where the stylesheet puts him on the page
      const moved = new Map<HTMLElement, number>(); // seats the visitor chose, 0 to 1 along their edge
      let grab: { id: number; x: number; y: number; moved: boolean } | undefined;
      let jump: (Point & { from: number; to: number }) | undefined;
      let lastTap = -1000;
      let seated = true;
      let flying = false;
      let bob: gsap.core.Tween | undefined;
      let pointer: Point | undefined; // of a mouse, on the screen
      let impact = 0; // how hard he lands, 0 to 1: only after being carried or sent somewhere

      // --- where the scroll puts him

      const measure = () => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
        const max = ScrollTrigger.maxScroll(window);
        const header = find("header");
        const top = header.offsetHeight + parseFloat(getComputedStyle(header).top); // of what stays while scrolling
        screen = { width: document.documentElement.clientWidth, height: window.innerHeight, top };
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
          const [from, to] = [edge.left, Math.max(box.x, edge.right - box.width)];
          const x = moved.has(perch) ? mix(from, to, moved.get(perch)!) : box.x;
          if (!stops.length) origin = { x: box.x, y };
          const last = stops.at(-1);
          const before = last?.at ?? -1;
          const met = Math.max(before + 1, Math.min(max, y - roof())); // his seat would reach the header here
          const there = sticky ? Math.min(met, stuck) : met;
          const ride = Math.min(screen.height * 0.45, (there - before) * 0.55);
          // no flight is a dash: a long way down lands later
          const land = last ? Math.min(there, Math.max(there - ride, before + (y - last.y - last.held) / 2)) : there - ride;
          stops.push({ x, y, at: Math.min(max, met + held), land, link: clamp(0, max, top - padding - parseFloat(getComputedStyle(section).scrollMarginTop)), stuck, held, from, to, perch });
        });
        if (held) Object.assign(held, inside(held));
      };

      // As high as he goes on the way. Sitting, he is lower than the box of his picture.
      const roof = () => screen.top + HEADROOM - sink;
      const carried = ({ stuck, held }: Stop, scroll: number) => clamp(0, held, scroll - stuck);
      const height = (stop: Stop, scroll: number) => stop.y + carried(stop, scroll) - scroll; // of a seat, on the screen

      // The seat he is on, or nearest to.
      const here = () => {
        const seat = held && held.joined < 0.5 ? stops.findIndex(({ perch }) => perch === held!.seat) : -1;
        return seat < 0 ? near : seat;
      };

      // Where he is on the screen at a scroll position. On his way he starts and ends at the page's own speed, so he
      // lifts off one seat and settles on the next without a jolt.
      // With reduced motion he is on the next seat at once. After the last one he waits under the header.
      const curve = (scroll: number) => {
        const i = Math.max(0, stops.findLastIndex((stop) => scroll >= stop.at));
        const [a, b] = [stops[i], stops[i + 1] ?? stops[i]];
        let p = a === b ? 0 : clamp(0, 1, (scroll - a.at) / (b.land - a.at));
        if (still) p = p > 0 ? 1 : 0;
        const near = p < 0.5 || (still && height(b, scroll) > screen.height) ? i : i + 1;
        const ride = carried(stops[near], scroll);
        const y = mix(height(a, scroll), height(b, scroll), smooth(p));
        return {
          x: mix(a.x, b.x, smooth(p)),
          y: Math.max(roof(), y),
          near,
          seated: (p === 0 || p === 1) && y > roof() - 1,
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
        let [x, y, free] = [on.x, on.y, away || !on.seated || on.stuck];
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
        gsap.set(clock, free ? { x, y } : { x: x - origin.x, y: y + scroll - origin.y });

        const across = scroll === lastScroll ? 0 : ((x - at.x) / (scroll - lastScroll)) * velocity;
        seated = sits && !jump;
        const riding = !held || held.joined > 0;
        lastScroll = scroll;
        at = { x, y };
        bob?.paused(y > screen.height || y + sink / LEGS < 0); // nobody sees him there

        // What he was asked about has scrolled away from the pointer. Tab scrolls by itself, so what has the focus stays.
        if (asked && Math.abs(velocity) > 60 && asked !== focused()) {
          asked = undefined;
          if (wanted !== focused()) wanted = undefined;
          hide();
          if (!still) rest.restart(true);
        }

        if (still) {
          if ((here() !== said || (tipped && !asked)) && !grab) settle();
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
          const spot = places()[pick];
          // on a shelf the page slides in below him, and under the end of a long note
          const over = on.stuck && !visit && !held && spot?.y + note.offsetHeight > y + clock.offsetHeight;
          if (speed > (tipped || over ? 60 : 900) || here() !== said || !spot?.fits || !(seated || held)) hide();
          else {
            noteX(spot.x - at.x - note.offsetLeft - clamp(-12, 12, across / 60));
            noteY(spot.y - at.y - note.offsetTop);
          }
        }
      };

      // --- how he carries himself

      // Lifted, tilted, pushed along by the water, standing or sitting, and afloat or on something solid.
      // The bob never stops, so it also draws the others: it rocks him while he floats, and swings his legs while he sits.
      const air = { up: 0, tilt: 0, drift: 0, stand: 0, afloat: 0, bob: 0 };
      const reach = { turn: 0 }; // of his arm. A small wave comes from the elbow, which follows a little late, and a long reach from the shoulder
      const face = { x: 0, y: 0 }; // where he is turned to, -1 to 1
      const slides = layers.map((layer) => {
        const [x, y] = layer.dataset.turn!.split(" ").map(Number);
        const [setX, setY] = [gsap.quickSetter(layer, "xPercent"), gsap.quickSetter(layer, "yPercent")];
        return () => {
          setX(x * face.x);
          setY(y * face.y);
        };
      });
      let drawn = { ...face };
      let bent = 0;
      const carry = () => {
        const bend = 0.7 * clamp(-30, 30, reach.turn);
        gsap.set(arm, { rotation: reach.turn - bend });
        if (still) gsap.set(elbow, { rotation: bend });
        else if (bend !== bent) follow((bent = bend));
        if (face.x !== drawn.x || face.y !== drawn.y) {
          drawn = { ...face };
          slides.forEach((slide) => slide());
        }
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
      const follow = gsap.quickTo(elbow, "rotation", { duration: 0.18, ease: "power2.out" });
      const turnX = gsap.quickTo(face, "x", { duration: 0.5, ease: "power3.out" });
      const turnY = gsap.quickTo(face, "y", { duration: 0.5, ease: "power3.out" });
      const sway = gsap.quickTo(folder, "rotation", { duration: 0.95, ease: "power3.out" });
      const look = (x: number, y: number) => {
        turnX(clamp(-1, 1, x));
        turnY(clamp(-1, 1, y));
        sway(-3.2 * clamp(-1, 1, x));
      };
      // He looks at what he is asked about, or else at the pointer.
      const watch = () => {
        const box = asked && asked !== handle && asked.getBoundingClientRect();
        const goal = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : pointer;
        if (!goal) return look(0, 0);
        look((goal.x - at.x - clock.offsetWidth / 2) / (screen.width / 2), (goal.y - at.y - clock.offsetHeight / 2) / (screen.height / 2));
      };
      let lids: gsap.core.Timeline | undefined;
      const blink = () => {
        lids = gsap
          .timeline({ delay: gsap.utils.random(2.4, 5.6), onComplete: blink })
          .to(eyes, { scaleY: 0.07, duration: 0.07, ease: "power2.in" })
          .to(eyes, { scaleY: 1, duration: 0.12, ease: "power2.out" }, "+=0.03");
      };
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
        if (up) look(lean / 10, drift / 20); // the way he is going
        else watch();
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
          .to(reach, { turn: -24, duration: 0.5, ease: "sine.inOut" })
          .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.4, ease: "sine.inOut" }, 0);
      };

      // His hand reaches for the nearest point of what he is asked about, and he leans that way.
      const aim = (el: HTMLElement) => {
        const box = el.getBoundingClientRect();
        const [x, y] = [at.x + clock.offsetWidth * 0.3, at.y + clock.offsetHeight * 0.48];
        const [across, down] = [clamp(box.left, box.right, x) - x, clamp(Math.max(screen.top, box.top), box.bottom, y) - y];
        const angle = (Math.atan2(down, across) * 180) / Math.PI + 131; // his raised hand is at -131 degrees
        const turn = angle > 110 ? angle - 360 : angle;
        // part of it is the elbow, which moves his hand less than the shoulder does
        return { arm: [clamp(-104, 34, turn + clamp(-12, 12, 0.68 * turn))], lean: [clamp(-4, 4, (box.x + box.width / 2 - x) / 120)] };
      };
      const pose = () =>
        asked === handle ? wave : asked ? aim(asked) : (poses[visit ? "folder" : stops[here()].perch.dataset.perch!] ?? quiet);

      const settle = () => {
        const { arm: hand, lean } = pose();
        const begin = visit ? 0 : 0.1;
        const squash = impact;
        flying = false;
        impact = 0;
        if (still) {
          reach.turn = hand.at(-1)!;
          carry();
          gsap.set(body, { rotation: lean.at(-1) });
        } else {
          float(0, 0);
          const land = perform()
            .to(body, { scaleX: 1 + 0.05 * squash, scaleY: 1 - 0.09 * squash, duration: 0.09, ease: "power2.out" }, 0.08)
            .to(body, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "power2.out" });
          hand.forEach((turn, i) => land.to(reach, { turn, duration: 0.32, ease: "sine.inOut" }, begin + i * 0.32));
          lean.forEach((rotation, i) => land.to(body, { rotation, duration: 0.32, ease: "sine.inOut" }, begin + i * 0.32));
        }
        say();
      };
      const rest = gsap
        .delayedCall(0.1, () => {
          if (grab) float(1, 0);
          else if (blow?.isActive()) rest.restart(true); // the page can be scrolling while he stamps
          else if (held?.joined && !back?.isActive()) rejoin(0.5); // stopped halfway back from where he was put, he finishes it
          else if (!jump) settle(); // a late frame on the way must not introduce a section he is only passing
        })
        .pause();

      // --- his note

      let shown = false;
      let tipped = false; // it is about what he was asked
      let said = -1;
      let pick = 0; // which of its places it is at
      const noteX = gsap.quickTo(note, "x", { duration: 0.3, ease: "power3.out" });
      const noteY = gsap.quickTo(note, "y", { duration: 0.3, ease: "power3.out" });

      // Where his note can be on the screen: beside him, over him or under him. Asked about something, it can also slide up
      // and down beside him, to get off what he is asked about.
      const places = (slide = false) => {
        const { offsetWidth: w, offsetHeight: h, offsetTop } = note;
        const [cw, ch] = [clock.offsetWidth, clock.offsetHeight];
        const top = (visit ? 0 : screen.top) + EDGE;
        const floor = Math.max(screen.height - EDGE, at.y + ch); // he can start below the fold on a short phone
        const level = clamp(top, Math.max(top, floor - h), at.y + offsetTop);
        const [right, left] = [at.x + cw + GAP, at.x - GAP - w];
        const centre = clamp(EDGE, screen.width - w - EDGE, at.x + (cw - w) / 2);
        const all = [
          [visit ? screen.width : right, level], // in an open folder the × is there
          [left, level],
          [centre, at.y - 2 * GAP - h], // twice the gap, because he floats upwards
          [centre, at.y + ch + GAP],
        ];
        if (slide) for (let y = Math.max(top, at.y - h); y < Math.min(floor - h, at.y + ch); y += 8) all.push([left, y], [right, y]); // never out of his reach
        return all.map(([x, y]) => ({ x, y, fits: x >= EDGE && x + w <= screen.width - EDGE && y >= top && y + h <= floor }));
      };

      // of every line of text, because a heading is as wide as its section, and of every control
      const range = document.createRange();
      const boxes = (root: Element) =>
        gsap.utils.toArray<HTMLElement>(TEXT, root).flatMap((el) => {
          if (clock.contains(el)) return [];
          if (el.matches("a, input, textarea")) return el.getBoundingClientRect();
          range.selectNodeContents(el);
          return [...range.getClientRects()];
        });

      // The first place where it is over nothing there is to read or press. Asked about something it always finds one: over
      // that itself only if there is no other way, and over as little of the rest as possible.
      const choose = () => {
        if (!visit && at.y + clock.offsetHeight / 2 < screen.top) return -1; // the last seat can scroll away behind the header with him
        const spots = places(!!asked);
        const { offsetWidth: w, offsetHeight: h } = note;
        const edge = seated ? at.y + clock.offsetHeight : screen.top; // the space above every edge is kept free for it
        const rest = boxes(find(visit ? "dialog" : "#page"));
        if (!asked) return spots.findIndex(({ x, y, fits }) => fits && (visit || ((seated || held) && !covers(rest, x, y, w, h, edge))));
        const own = asked.matches(`${TEXT}, button`) ? [asked.getBoundingClientRect()] : boxes(asked);
        const cost = spots.map(({ x, y, fits }) => (fits ? 100 * covers(own, x, y, w, h, 0) + 4 * covers(rest, x, y, w, h, edge) + 20 * Math.abs(y - spots[0].y) : Infinity));
        return cost.indexOf(Math.min(...cost));
      };

      const hide = () => {
        shown = false;
        gsap.to(note, { opacity: 0, duration: still ? 0 : 0.12, overwrite: "auto" });
      };

      const say = () => {
        said = here();
        tipped = !!asked;
        const line = asked?.dataset.tip ?? visit?.line ?? stops[said].perch.dataset.says;
        if (!line) return hide();
        if (text.textContent !== line) text.textContent = line;
        pick = choose();
        const spot = places(!!asked)[pick];
        if (!spot) return hide();
        const [x, y] = [spot.x - at.x - note.offsetLeft, spot.y - at.y - note.offsetTop];
        if (shown) {
          noteX(x);
          noteY(y);
        } else {
          shown = true;
          noteX(x, x);
          noteY(y, y);
          gsap.to(note, { opacity: 1, duration: still ? 0 : 0.25, delay: still || asked ? 0 : 0.12, overwrite: "auto" });
        }
      };

      // --- what he is asked about

      // A moment later, so that a pointer on its way across the page does not set him off at everything it passes.
      const answer = gsap
        .delayedCall(0.12, () => {
          if (wanted === asked) return;
          asked = wanted;
          if (blow?.isActive()) say(); // his hand is busy with the stamp, and goes there afterwards
          else if (!grab && !jump && !back?.isActive()) settle();
        })
        .pause();
      const ask = (el = focused()) => {
        if (el === wanted) return;
        wanted = el;
        answer.restart(true);
      };
      const hover = (e: PointerEvent) => {
        // browsers also send this when the page scrolls under a pointer that lies still
        if (e.pointerType === "touch" || grab || !(e.movementX || e.movementY)) return;
        ask(about(e.target));
        pointer = { x: e.clientX, y: e.clientY };
        if (!still && seated && !asked) watch();
      };
      const tap = (e: PointerEvent) => {
        if (e.pointerType === "touch" && !grab?.moved) ask(about(e.target)); // heard before `drop`: putting him down is no question
      };
      const leave = (e: PointerEvent) => {
        if (e.pointerType === "touch") return; // a finger also leaves when it is lifted
        ask();
        pointer = undefined;
        if (!still && seated) watch();
      };
      const focus = () => focused() && ask(focused());
      const blur = (e: FocusEvent) => about(e.target) === wanted && ask();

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
          jump = asked = wanted = undefined;
          impact = 1;
          hold(at);
          hide();
          stand(true);
          if (!still)
            perform()
              .to(body, { rotation: 0, scaleX: 1, scaleY: 1, duration: 0.15 })
              .to(reach, { turn: 20, duration: 0.22, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);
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
        swing.forEach((turn, i) => act.to(reach, { turn, duration: 0.28, ease: "sine.inOut" }, 0.1 + i * 0.28));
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
        grab = jump = asked = wanted = undefined;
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

      // His hand comes down `hit` seconds from now, together with the stamp on the request.
      const strike = (e: Event) => {
        if (grab || still) return;
        const hit = (e as CustomEvent<number>).detail;
        blow = perform()
          .to(reach, { turn: 30, duration: hit - 0.1, ease: "power2.out" })
          .to(body, { rotation: 2, scaleX: 1, scaleY: 1, duration: hit - 0.1, ease: "power2.out" }, 0)
          .to(reach, { turn: -104, duration: 0.1, ease: "power2.in" })
          .to(body, { rotation: -3, duration: 0.1, ease: "power2.in" }, "<")
          .to(reach, { turn: () => pose().arm.at(-1)!, duration: 0.3, ease: "sine.inOut" }, "+=0.12")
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
        if (!still) {
          bob = gsap.to(air, { bob: 1, duration: 1.7, ease: "sine.inOut", repeat: -1, yoyo: true, onUpdate: carry });
          blink();
        }
        ScrollTrigger.addEventListener("refresh", remeasure);
        document.addEventListener("click", leap);
        window.addEventListener("folder", callOver);
        window.addEventListener("stamp", strike);
        window.addEventListener("pointermove", hover);
        window.addEventListener("pointerup", tap);
        document.documentElement.addEventListener("pointerleave", leave);
        document.addEventListener("focusin", focus);
        document.addEventListener("focusout", blur);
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
        window.removeEventListener("pointermove", hover);
        window.removeEventListener("pointerup", tap);
        document.documentElement.removeEventListener("pointerleave", leave);
        document.removeEventListener("focusin", focus);
        document.removeEventListener("focusout", blur);
        answer.kill();
        gsap.killTweensOf([air, reach, face]);
        lids?.kill();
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
        gsap.set([clock, handle, body, arm, elbow, folder, shadow, note, ...legs], { clearProps: "all" });
        gsap.set([...layers, ...eyes], { clearProps: "transform" }); // their places are style attributes
      };
    });

    return () => mm.revert();
  }, [lenis]);

  return null;
}
