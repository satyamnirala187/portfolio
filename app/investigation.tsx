"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { Stamp } from "./case-files";

// each with what Mr. Clock adds to it
const lines = {
  "What is being checked": ["Whether a payment screenshot shown to a shop is real or fake. Fake ones cheat shops.", "A shop is shown a picture and has to trust it. That is the gap being looked at."],
  "What is being built": ["A dataset of 1,000–2,000 images, and an approach to detect the fakes.", "The pictures come first. Without enough of them, no approach can be tested fairly."],
  Status: ["Not published yet, and no results to show.", "Still open. When there is nothing to show yet, I say so."],
};

// A reporter's pad, bound with a wire at the top. The scroll turns its cover up and over, then the stamp lands on the page.
// Without scripts or with reduced motion it already lies open.
export function Investigation() {
  const pad = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // GSAP asks for the pad's height again while it cleans up, when React has already emptied the ref
      const book = pad.current;
      if (!book) return;
      // both are done just before the section arrives under the header, however low the screen is
      const section = book.closest("section");
      const arrival = (px: number) => () => `top ${Math.max(120, innerHeight * 0.2) - px}`;
      gsap.fromTo(
        "[data-flap]",
        { autoAlpha: 1, rotationX: 0, transformPerspective: () => 6 * (book.offsetHeight || 500) },
        {
          rotationX: 110, // past edge-on its back is hidden: it has gone behind the pad
          ease: "sine.inOut",
          scrollTrigger: { trigger: book, start: "top 90%", endTrigger: section, end: arrival(0), scrub: true, invalidateOnRefresh: true },
        },
      );
      gsap.from(book.querySelector("[data-stamp]"), {
        scale: 1.7,
        autoAlpha: 0,
        duration: 0.16,
        ease: "power3.in",
        scrollTrigger: { trigger: section, start: arrival(16), toggleActions: "play none none reverse" },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <div className="pt-6 lg:pt-7">
        <p className="font-mono text-sm font-semibold tracking-[0.06em] text-muted-brown">INVESTIGATION NOTES</p>
        <h2 className="mt-1 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] text-balance lg:text-5xl">One open investigation.</h2>
      </div>

      <article ref={pad} tabIndex={0} data-tip="Can software tell a fake UPI payment screenshot from a real one? That is the question here." className="relative shelf:scroll-mt-26 mx-auto mt-12 mb-20 max-w-[34rem] -rotate-[0.5deg] lg:mx-0 lg:mb-24 lg:w-[calc(100%-2*var(--clock))] lg:max-w-none">
        <div className="card sheet-shadow absolute inset-0 translate-y-3 rounded-[3px] bg-manila" />
        <div className="paper sheet-shadow absolute inset-x-0.5 inset-y-0 translate-y-2 bg-sheet" />
        <div className="paper sheet-shadow absolute inset-x-0.5 inset-y-0 translate-y-1 bg-sheet" />

        <div className="paper sheet-shadow relative bg-sheet pt-14">
          <div className="rules relative px-5 pb-8 lg:grid lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:px-0">
            <div className="lg:px-8 xl:px-10">
              <h3 className="font-display text-[1.75rem] leading-8 font-semibold tracking-[-0.02em] lg:text-[clamp(2.125rem,3.2vw,2.875rem)] lg:leading-[4rem]">
                Fake UPI payment screenshot detection
              </h3>
              <div className="flex h-24 items-center lg:h-32">
                <Stamp className="-rotate-[4deg] text-[clamp(0.9375rem,5vw,1.375rem)] lg:text-[clamp(1rem,1.6vw,1.375rem)]">Research in progress</Stamp>
              </div>
            </div>
            {/* the red line down the middle of a reporter's page */}
            <div className="absolute inset-y-0 left-[45%] w-px bg-maroon/35 max-lg:hidden" />
            <dl className="space-y-8 lg:pr-10 lg:pl-8">
              {Object.entries(lines).map(([term, [text, tip]]) => (
                <div key={term} data-tip={tip}>
                  <dt className="font-mono text-[0.8125rem] leading-8 font-semibold text-muted-brown">{term}</dt>
                  <dd className="text-lg leading-8 text-pretty lg:text-xl lg:leading-8">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div data-flap aria-hidden className="card sheet-shadow invisible absolute inset-0 origin-top rounded-[3px] bg-manila backface-hidden">
          <p className="paper sheet-shadow absolute top-1/2 left-1/2 -translate-1/2 bg-sheet px-6 py-3 font-mono font-semibold whitespace-nowrap">Investigation notes</p>
        </div>

        <div className="wire absolute inset-x-4 -top-3 h-9 lg:inset-x-6" />
      </article>
    </>
  );
}
