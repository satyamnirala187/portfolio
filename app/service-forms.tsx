"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Stamp } from "./case-files";

// `tip` is what Mr. Clock adds to it
const forms = [
  {
    name: "Website",
    tip: "Designed and built for phone and desktop, with content that can change later.",
    line: "A dynamic website for your business.",
    who: "Businesses that need a site of their own",
    includes: ["Design and build", "Content that can change", "Phone and desktop"],
    past: true,
  },
  {
    name: "WhatsApp Agent",
    tip: "Customers write where they already are, and the agent takes the request.",
    line: "A WhatsApp agent that answers and takes requests.",
    who: "Businesses whose customers write on WhatsApp",
    includes: ["Answers messages", "Takes requests", "Works inside WhatsApp"],
  },
  {
    name: "Maintenance",
    tip: "For something that is already running: updates, fixes and small improvements.",
    line: "Updates, fixes and small improvements, handled.",
    who: "Websites and agents already in use",
    includes: ["Updates", "Fixes", "Small improvements"],
  },
];

const HIT = 0.26; // seconds until Mr. Clock's hand comes down. The stamp takes two frames less, which is what it needs to get going
const tilts = ["-rotate-[0.6deg]", "rotate-[0.5deg] lg:mt-6", "-rotate-[0.3deg] lg:mt-2"];

// Request slips, each on its manila carbon copy. Pointing at one, tapping it or tabbing into it has it approved.
export function ServiceForms() {
  const [picked, setPicked] = useState(-1);
  const list = useRef<HTMLUListElement>(null);

  const pick = (i: number) => {
    if (i === picked) return;
    setPicked(i);
    window.dispatchEvent(new CustomEvent("stamp", { detail: HIT }));
  };
  const drop = (i: number) => setPicked((now) => (now === i ? -1 : now));

  // The scroll slides the slips up onto the desk.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-slip]", list.current).forEach((slip, i) => {
        gsap.from(slip, {
          y: 80 + 40 * i,
          rotation: [2, -2, 3][i],
          ease: "power2.out",
          scrollTrigger: { trigger: slip.parentElement, start: "top 98%", end: "top 58%", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <div className="pt-6 lg:pt-7">
        <p className="font-mono text-sm font-semibold tracking-[0.06em] text-muted-brown">SERVICE FORMS</p>
        <h2 className="mt-1 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] text-balance lg:text-5xl">
          Nirala Labs, filed as forms.
        </h2>
      </div>

      <ul ref={list} className="mx-auto mt-10 grid max-w-[30rem] gap-y-12 pb-16 lg:mt-9 lg:max-w-none lg:grid-cols-3 lg:gap-x-7 lg:pr-(--lane) lg:pb-20 xl:gap-x-10">
        {forms.map((form, i) => (
          <li
            key={form.name}
            data-tip={form.tip}
            onPointerEnter={(e) => e.pointerType !== "touch" && pick(i)}
            onPointerLeave={(e) => e.pointerType !== "touch" && drop(i)}
            onClick={() => pick(i)}
            onFocus={(e) => e.target.matches(":focus-visible") && pick(i)}
            onBlur={() => drop(i)}
          >
            <div data-slip>
              <div className={tilts[i]}>
                <Slip {...form} no={i + 1} approved={i === picked} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Slip({ no, name, line, who, includes, past, approved }: (typeof forms)[number] & { no: number; approved: boolean }) {
  const row = "grid grid-cols-[5.5rem_1fr] border-b border-brown/15 last:border-b-0 *:py-2.5 [&>dt]:pl-3 [&>dd]:pr-4 [&>dd]:pl-3.5 [&>dt]:font-mono [&>dt]:text-[0.8125rem] [&>dt]:leading-6 [&>dt]:text-muted-brown";

  return (
    <article className="relative">
      <div className="card sheet-shadow absolute inset-0 translate-x-1 translate-y-1.5 rotate-[1.1deg] bg-manila" />
      <div className="paper sheet-shadow relative bg-sheet">
        {/* the margin, ruled in red */}
        <div className="absolute inset-y-0 left-[5.5rem] w-px bg-maroon/35" />

        <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-2 border-b-[3px] border-double border-brown/40 py-2 pr-3 pl-[6.375rem]">
          <p className="font-mono text-[0.8125rem] font-semibold">Form No. 0{no}</p>
          {/* without scripts or with reduced motion it is already stamped */}
          <div aria-hidden>
            <Stamp
              className={`-rotate-[5deg] text-xl transition-[opacity,scale] duration-100 ease-in ${approved ? "delay-[120ms]" : "motion-safe:[@media(scripting:enabled)]:scale-150 motion-safe:[@media(scripting:enabled)]:opacity-0"}`}
            >
              Approved
            </Stamp>
          </div>
        </div>
        <div className="border-b border-brown/15 pt-4 pr-4 pb-4 pl-[6.375rem]">
          <h3 className="font-display text-[1.75rem] leading-none font-semibold tracking-[-0.02em] xl:text-[2rem]">{name}</h3>
          <p className="mt-2 text-lg leading-snug text-pretty">{line}</p>
        </div>
        <dl>
          <div className={row}>
            <dt>For</dt>
            <dd className="text-pretty">{who}</dd>
          </div>
          <div className={row}>
            <dt>Included</dt>
            <dd>
              <ul className="space-y-1">
                {includes.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <svg viewBox="0 0 20 20" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 size-5 shrink-0 stroke-maroon">
                      <path d="M3.5 11.5 8 16C10 11 13 6.5 17.5 3" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          {past && (
            <div className={row}>
              <dt>Past work</dt>
              <dd>
                <a href="#case-files" data-tip="Past work: DataPilot, SoundLikeMe and RouteWise, up in Case Files." className="-my-2.5 inline-block py-2.5 font-semibold underline decoration-maroon decoration-2 underline-offset-4 hover:text-maroon">
                  Three web apps in Case Files
                </a>
              </dd>
            </div>
          )}
        </dl>
        {/* the stub, to tear off and send in */}
        <div className="border-t-2 border-dashed border-brown/30 py-4 pr-4 pl-[6.375rem]">
          <a
            href="#request"
            data-tip={`Takes you to the form, with ${name} already ticked.`}
            onClick={() => window.dispatchEvent(new CustomEvent("request", { detail: name }))}
            className="btn w-full"
          >
            File a Request
            <span className="sr-only">: {name}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
