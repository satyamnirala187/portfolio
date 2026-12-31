"use client";

import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Stamp } from "./case-files";

// In order. Only confirmed dates are printed: an entry without one has a name on its label instead. `tip` is what Mr. Clock adds.
const entries: { label: string; title: string | string[]; role?: string; tip: string }[] = [
  { label: "CSE + UI", title: "Computer Science student and UI designer", tip: "Computer Science student and UI designer. I build the product and care how it feels to use." },
  { label: "IIT Guwahati", title: "BSc (Hons) Data Science and AI", role: "Online", tip: "BSc (Hons) in Data Science and AI at IIT Guwahati, studied online, next to Computer Science." },
  { label: "May 2026–Present", title: "IEEE Computer Society, FOT", role: "Outreach Lead", tip: "Satyam leads outreach for the IEEE Computer Society, FOT, since May 2026." },
  { label: "Jun 2026–Present", title: "Picapool", tip: "Picapool, since June 2026. Only the name is on file here." },
  { label: "Nov 2026", title: "Nirala Labs started", tip: "Nirala Labs began in November 2026: websites, WhatsApp agents and maintenance." },
  { label: "Builds, 2026", title: ["DataPilot", "SoundLikeMe", "RouteWise"], tip: "Three builds from 2026. Each one has its own folder in Case Files." },
  { label: "Now", title: "Product\u2011minded builder", tip: "This is today: thinking about the product first, then building it." },
];

// how each tag hangs on desktop: how far below the cord, in svh, and how crooked, in degrees
const hangs = [[5, -0.7], [9, 0.6], [6, -0.5], [8, 0.5], [4, -0.4], [11, 0.9], [6, -0.8]];

// The same two layouts as the `rail` variant in globals.css.
const RAIL = "(width >= 64rem) and (height >= 40rem) and (scripting: enabled) and (prefers-reduced-motion: no-preference)";
const DONE = 0.9; // the last tenth of the pinned scroll holds still, so the last tag can be read

const { clamp } = gsap.utils;
const smooth = (p: number) => p * p * (3 - 2 * p);

// Manila shipping tags on one cord. On desktop the section is held in place and scrolling pulls them past sideways,
// everywhere else they are a list beside the cord. How far the cord is threaded, and which tag is lit, depends only on the
// scroll position. Without scripts or with reduced motion it is the finished list.
export function Timeline({ roof }: { roof: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const mm = gsap.matchMedia();
    mm.add({ rail: RAIL, moving: "(prefers-reduced-motion: no-preference)" }, ({ conditions }) => {
      const rail = conditions!.rail;
      const find = (part: string) => gsap.utils.toArray<HTMLElement>(part, section.current);
      const [[list], [cord], [stamp], tags] = ["[data-rail]", "[data-cord]", "li:last-child [data-stamp]", "[data-tag]"].map(find);
      const lights = tags.map((tag) => tag.querySelectorAll("[data-lit]"));
      const strike = gsap.fromTo(stamp, { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.16, ease: "power3.in", paused: true });

      let marks: number[] = []; // where along the cord each tag hangs
      let length = 0;
      let travel = 0;
      const measure = () => {
        marks = tags.map(({ parentElement: item }) => (rail ? item!.offsetLeft + item!.offsetWidth / 2 : item!.offsetTop + item!.offsetHeight / 2));
        length = rail ? list.offsetWidth : list.offsetHeight;
        travel = length - list.parentElement!.clientWidth;
      };

      const draw = ({ progress }: ScrollTrigger) => {
        const last = marks.at(-1)!;
        const p = Math.min(1, progress / DONE);
        const head = rail ? gsap.utils.interpolate(marks[0], last, p) : Math.min(last, progress * length);
        // a tag lights up over the last stretch before the cord reaches it, while the one before it goes out
        const reached = marks.map((mark, i) => {
          const stretch = 0.3 * (mark - (marks[i - 1] ?? 0));
          return smooth(clamp(0, 1, (head - mark) / stretch + 1));
        });
        if (rail) gsap.set(list, { x: -travel * p });
        gsap.set(cord, { [rail ? "x" : "y"]: head - length });
        tags.forEach((tag, i) => {
          const lit = reached[i] - (reached[i + 1] ?? 0);
          gsap.set(tag, { scale: 0.95 + 0.05 * lit });
          gsap.set(lights[i], { opacity: lit });
        });
        if (head > last - 1) strike.play();
        else strike.reverse();
      };

      measure();
      const trigger = ScrollTrigger.create({
        trigger: rail ? section.current : list,
        start: () => (rail ? `top ${getComputedStyle(list.parentElement!).top}` : "top 62%"),
        end: rail ? "bottom bottom" : "bottom 62%",
        onUpdate: draw,
        onRefresh: (self) => {
          measure();
          draw(self);
        },
      });
      draw(trigger);

      // The rail only moves with the scroll, so Tab has to bring a tag along itself.
      const reach = (e: FocusEvent) => {
        const tag = e.target as HTMLElement;
        if (!rail || !tag.matches("[data-tag]:focus-visible")) return;
        const way = (marks[tags.indexOf(tag)] - marks[0]) / (marks.at(-1)! - marks[0]);
        lenis.scrollTo(trigger.start + (trigger.end - trigger.start) * DONE * way, { immediate: true }); // the next Tab may come at any time
      };
      list.addEventListener("focusin", reach);

      return () => {
        list.removeEventListener("focusin", reach);
        gsap.set([list, cord, stamp, ...tags, ...find("[data-lit]")], { clearProps: "all" });
      };
    });
    return () => mm.revert();
  }, [lenis]);

  return (
    <section ref={section} id="timeline" className="pb-8 rail:h-[calc(360svh-3.25rem)] rail:pb-0">
      <div className="contents rail:sticky rail:top-13 rail:flex rail:h-[calc(100svh-3.25rem)] rail:flex-col">
        <div className="pt-24 lg:pt-34">{roof}</div>

        <div className="pt-6 lg:pt-7">
          <p className="font-mono text-sm font-semibold tracking-[0.06em] text-muted-brown">TIMELINE</p>
          <h2 className="mt-1 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] lg:text-5xl">The file so far.</h2>
        </div>

        {/* As a list it is narrow enough for Mr. Clock to float down beside the tags. On desktop it is one layer,
            or the tags' soft shadows are painted again on every frame. */}
        <div data-rail className="relative mt-9 mr-(--lane) max-w-xl rail:my-auto rail:mr-0 rail:w-max rail:max-w-none rail:pr-44 rail:will-change-transform">
          {/* the cord: a pencilled line for the whole way, and the red thread that is pulled along it */}
          <div aria-hidden className="absolute inset-y-0 left-1.5 w-px bg-brown/35 rail:inset-x-[-50vw] rail:inset-y-auto rail:top-1.5 rail:h-px rail:w-auto" />
          <div aria-hidden className="absolute inset-y-0 left-0 w-3 overflow-clip rail:right-0 rail:bottom-auto rail:left-[-50vw] rail:h-3 rail:w-auto">
            <div data-cord className="cord absolute inset-y-0 left-1 w-1 rail:inset-x-0 rail:top-1 rail:bottom-auto rail:h-1 rail:w-auto" />
          </div>
          <ol className="flex flex-col gap-y-5 rail:flex-row rail:items-start rail:gap-x-12">
            {entries.map((entry, i) => (
              <li key={entry.label} style={{ "--drop": `${hangs[i][0]}svh`, "--tilt": `${hangs[i][1]}deg` } as React.CSSProperties} className="@container rail:w-[clamp(17rem,min(26vw,44svh),30rem)] rail:origin-top rail:rotate-(--tilt)">
                <Tag {...entry} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Tag({ label, title, role, tip }: (typeof entries)[number]) {
  const names = Array.isArray(title) ? title : null;
  const type = "mt-3 font-display text-[clamp(1.125rem,(100cqw-5.75rem)/7.6,1.625rem)] font-semibold tracking-[-0.02em] rail:text-[9.25cqw]";

  return (
    <article data-tag data-tip={tip} tabIndex={0} className="relative origin-left pl-8 rail:origin-top rail:pt-(--drop) rail:pl-0">
      <div className="relative">
        <div className="folder-shadow absolute inset-0">
          <div className="tag card absolute inset-0 bg-[color-mix(in_oklab,var(--color-manila)_93%,var(--color-brown))]" />
        </div>
        <div data-lit className="tag card absolute inset-0 bg-[color-mix(in_oklab,var(--color-manila)_72%,var(--color-sheet))]" />

        <div className="relative py-4 pr-3 pl-12 rail:px-7 rail:pt-13 rail:pb-8">
          <div className="border-b border-brown/35 pb-2 font-mono text-[0.8125rem] font-semibold">
            {label === "Now" ? <Stamp className="w-max -rotate-[4deg] text-[1.375rem]">{label}</Stamp> : <p>{label}</p>}
          </div>
          {names ? (
            <ul className={`leading-[1.2] ${type}`}>
              {names.map((name) => (
                <li key={name} className="flex items-center justify-between gap-2">
                  {name}
                  {name === "DataPilot" && <Stamp className="-mt-2 -rotate-[4deg] border-[3px] px-1 text-[0.6875rem] @max-[15rem]:border-2 @max-[15rem]:px-0.5 @max-[15rem]:text-[0.5rem]">Shipped</Stamp>}
                </li>
              ))}
            </ul>
          ) : (
            <h3 className={`leading-[1.1] text-balance ${type}`}>{title}</h3>
          )}
          {role && <p className="mt-2 text-lg leading-snug">{role}</p>}
        </div>

        {/* the reinforced hole */}
        <span className="absolute top-1/2 left-4 size-6.5 -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--color-manila)_60%,var(--color-brown))] rail:top-3.5 rail:left-1/2 rail:-translate-x-1/2 rail:translate-y-0">
          <span data-lit className="absolute inset-0 rounded-full bg-maroon" />
          <span className="absolute inset-[30%] rounded-full bg-cream shadow-[inset_0_1px_1.5px_--alpha(var(--color-brown)/55%)]" />
        </span>
      </div>

      {/* the string, looped over the cord and through the hole */}
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden className="absolute top-1/2 left-1 h-2.5 w-14 -translate-y-1/2 fill-none stroke-muted-brown stroke-[1.5] rail:hidden">
        <path d="M0 1 100 5 0 9" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden className="absolute top-1 left-1/2 hidden h-[calc(var(--drop)+1.375rem)] w-2.5 -translate-x-1/2 fill-none stroke-muted-brown stroke-[1.5] rail:block">
        <path d="M1 0 5 100 9 0" vectorEffect="non-scaling-stroke" />
      </svg>
    </article>
  );
}
