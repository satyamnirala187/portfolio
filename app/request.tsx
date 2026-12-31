"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLenis } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EMAIL, LINKEDIN } from "@/lib/links";
import { Out, Stamp } from "./case-files";

// What each tick writes on the need line. The first three are the names on the service forms, whose links tick them.
const starters: Record<string, string> = {
  Website: "I need a website for my business.",
  "WhatsApp Agent": "I need a WhatsApp agent that answers and takes requests.",
  Maintenance: "I need updates, fixes and small improvements.",
  "Something else": "I need help with ",
};

// What Mr. Clock adds about each place on the form.
const tips = {
  name: "Your name, so the reply can start with it.",
  contact: "An email address or a WhatsApp number, whichever you answer. This page does not store it.",
  need: "One line is enough. Say what should be better once it is done.",
  prepare: "This writes your request out on a carbon copy. Nothing is sent yet.",
  email: "Opens your email app, addressed to Satyam.",
  linkedin: "Satyam on LinkedIn. You can send a message there too.",
};

const LAND = 0.75; // seconds until the stamp is on the copy, together with Mr. Clock's hand

type Fields = { name: string; contact: string; about?: string; need: string };

// Invisible characters have no place in an email: control codes, and the marks that turn the direction of the text around.
const read = (form: HTMLFormElement) =>
  Object.fromEntries(
    [...new FormData(form)].map(([key, value]) => [key, String(value).replace(/[^\P{Cc}\n\t]|[\u202a-\u202e\u2066-\u2069]/gu, "").trim()]),
  ) as Fields;

const check = ({ name, contact, need }: Fields) => {
  const wrong: Partial<Record<"name" | "contact" | "need", string>> = {};
  if (!name) wrong.name = "Write your name here.";
  if (!contact) wrong.contact = "Write where I can reply to you.";
  else if (!/^\S+@\S+\.\S+$/.test(contact) && !/^\+?(?:[\s().-]*\d){8,15}$/.test(contact))
    wrong.contact = "Check this email or WhatsApp number.";
  if (!need) wrong.need = "Write what you need. One line is enough.";
  else if (need === starters["Something else"].trim()) wrong.need = "Finish this line. What do you need help with?";
  return wrong;
};

const write = ({ name, contact, about, need }: Fields) =>
  `Hello Satyam, I have a request.\n\nName: ${name}\nReply to: ${contact}\n${about ? `About: ${about}\n` : ""}\n${need}`;

const LONGEST = 2000; // Windows does nothing at all with a longer email link

const mail = (subject: string, body: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll("\n", "\r\n"))}`;

// A duplicate book. Nothing here can send a request, so it writes one out: the carbon copy comes out from under the
// form, and the visitor's own email app sends it. The fields belong to the browser, and `fields` follows them from the first try on.
export function Request() {
  const lenis = useLenis();
  const desk = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const copy = useRef<HTMLElement>(null);
  const [fields, setFields] = useState<Fields>();
  const [ready, setReady] = useState(false);

  const wrong = fields ? check(fields) : {};
  const text = ready && fields && !Object.keys(wrong).length ? write(fields) : undefined;

  const follow = () => fields && setFields(read(form.current!));

  // A tick writes its line only over an empty line or another starter, never over the visitor's own words.
  const start = (about: string) => {
    const need = form.current!.elements.namedItem("need") as HTMLTextAreaElement;
    if (["", ...Object.values(starters)].some((starter) => starter.trim() === need.value.trim())) need.value = starters[about];
  };

  useEffect(() => {
    const pick = (e: Event) => {
      const about = (e as CustomEvent<string>).detail;
      form.current!.querySelector<HTMLInputElement>(`[value="${about}"]`)!.click();
    };
    window.addEventListener("request", pick);
    return () => window.removeEventListener("request", pick);
  }, []);

  // A longer request makes the page longer, and Mr. Clock's place depends on that.
  useEffect(() => {
    const size = new ResizeObserver(() => ScrollTrigger.refresh(true));
    size.observe(desk.current!);
    return () => size.disconnect();
  }, []);

  // The scroll slides the book up onto the desk.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-book]", {
        y: 110,
        rotation: 2,
        ease: "power2.out",
        scrollTrigger: { trigger: desk.current, start: "top 98%", end: "top 55%", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  const prepare = (e: React.FormEvent) => {
    e.preventDefault();
    const next = read(form.current!);
    const [first] = Object.keys(check(next));
    flushSync(() => {
      setFields(next);
      setReady(!first);
    });
    if (first) {
      const field = form.current!.elements.namedItem(first) as HTMLElement;
      field.focus({ preventScroll: true });
      return field.scrollIntoView({ block: "nearest" }); // focus alone does not scroll when the field already has it
    }

    const paper = copy.current!;
    const [box, book] = [paper, form.current!].map((el) => el.getBoundingClientRect());
    paper.querySelector("a")!.focus({ preventScroll: true });

    // no further than it takes to see all of it, and never up behind the header or Mr. Clock's ledge
    const top = Math.max(88, desk.current!.parentElement!.querySelector(".ledge")!.getBoundingClientRect().bottom);
    const hidden = Math.min(box.bottom + 24 - innerHeight, box.top - 16 - top);
    if (hidden > 0) {
      lenis?.resize(); // the page has just grown
      lenis?.scrollTo(scrollY + hidden, { duration: 0.9, easing: gsap.parseEase("power2.inOut") });
    }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const under = matchMedia("(width >= 64rem)").matches ? { x: book.right - box.right } : { y: book.bottom - box.bottom };
    gsap.fromTo(paper, under, { x: 0, y: 0, duration: 0.6, ease: "power3.out", overwrite: true });
    gsap.fromTo(
      paper.querySelector("[data-stamp]"),
      { scale: 1.7, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.15, delay: LAND - 0.15, ease: "power3.in", overwrite: true },
    );
    window.dispatchEvent(new CustomEvent("stamp", { detail: LAND }));
  };

  return (
    // the scroll margins keep whatever has the focus, and its label, out from under the header and the shelf
    <div ref={desk} className="isolate grid grid-cols-1 pb-18 sm:pb-28 lane:pr-(--lane) lg:pb-32 [&_:is(a,button,input,textarea)]:scroll-mt-10 shelf:[&_:is(a,button,input,textarea)]:scroll-mt-26 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14">
      <div className="pt-6 lg:pt-7">
        <p className="font-mono text-sm font-semibold tracking-[0.06em] text-muted-brown">FILE A REQUEST</p>
        <h2 className="mt-1 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] text-balance lg:text-5xl">
          Let’s build something useful.
        </h2>
      </div>

      <div data-book className="relative z-10 mt-6 sm:mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-11 lg:self-start">
        {/* under the top sheet, and bound with it at the top: the copy, and the carbon paper */}
        <div className="card sheet-shadow absolute inset-0 origin-top translate-y-2 rotate-[0.5deg] bg-manila" />
        <div className="sheet-shadow absolute inset-0 origin-top translate-y-1 -rotate-[0.25deg] bg-muted-brown" />

        {/* method="dialog" does nothing outside a dialog, so a press before the scripts are here cannot put names in the address bar */}
        <form ref={form} method="dialog" noValidate onSubmit={prepare} onInput={follow} className="paper sheet-shadow relative bg-sheet">
          <div className="card flex h-11 items-center justify-between bg-manila px-4 font-mono text-[0.8125rem] font-semibold shadow-[0_1px_2px_--alpha(var(--color-brown)/35%)] sm:px-8">
            <p>Request form</p>
            <Staple className="left-[calc(55%-2rem)] rotate-2 sm:left-[38%]" />
            <Staple className="left-[calc(55%+0.75rem)] -rotate-3 sm:left-[62%]" />
            <p>Original</p>
          </div>
          <div className="mt-1.5 border-t-2 border-dotted border-brown/35" />

          <div className="grid grid-cols-1 gap-x-8 gap-y-0.5 px-4 pt-3 pb-5 sm:grid-cols-2 sm:gap-y-3 sm:px-8 sm:pt-6 sm:pb-8">
            <Field id="name" label="Name" tip={tips.name} wrong={wrong.name}>
              {(props) => <input {...props} type="text" maxLength={100} autoComplete="name" className={`${line} h-10 sm:h-11`} />}
            </Field>
            <Field id="contact" label="Email or WhatsApp" tip={tips.contact} wrong={wrong.contact}>
              {(props) => (
                <input {...props} type="text" maxLength={254} inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} className={`${line} h-10 sm:h-11`} />
              )}
            </Field>

            <fieldset className="sm:col-span-2">
              <legend className={label}>Tick one to start</legend>
              <div className="-mx-1 grid grid-cols-[auto_auto] justify-between md:grid-cols-[repeat(4,auto)] lg:max-xl:grid-cols-[auto_auto] lg:max-xl:justify-start lg:max-xl:gap-x-8">
                {Object.keys(starters).map((about) => (
                  <label key={about} data-tip={`Tick it and I start the line for you: “${starters[about].trim()}”`} className="flex min-h-12 cursor-pointer items-center gap-2.5 px-1 font-semibold max-[389px]:text-[0.9375rem]">
                    <span className="relative">
                      <input
                        type="radio"
                        name="about"
                        value={about}
                        onChange={() => start(about)}
                        className="peer block size-5.5 cursor-pointer appearance-none rounded-[2px] border-[1.5px] border-brown/70"
                      />
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                        className="pointer-events-none absolute -top-1.5 -left-0.5 size-7.5 scale-75 stroke-maroon opacity-0 transition-[scale,opacity] duration-100 ease-out peer-checked:scale-100 peer-checked:opacity-100"
                      >
                        <path d="M3.5 11.5 8 16C10 11 13 6.5 17.5 3" />
                      </svg>
                    </span>
                    {about}
                  </label>
                ))}
              </div>
            </fieldset>

            <Field id="need" label="What do you need?" tip={tips.need} wrong={wrong.need} className="sm:col-span-2">
              {(props) => (
                <textarea
                  {...props}
                  rows={2}
                  maxLength={5000}
                  onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest" })} // Chrome leaves out the scroll margin of a textarea
                  className={`${line} rules field-sizing-content min-h-16 resize-none leading-8 sm:min-h-24`}
                />
              )}
            </Field>

            <div className="mt-1 flex flex-col gap-x-6 gap-y-3 sm:col-span-2 sm:flex-row sm:items-center">
              <button type="submit" data-tip={tips.prepare} className="btn btn-primary [@media(scripting:none)]:hidden">
                Prepare my request
              </button>
              <p className="text-[0.9375rem] leading-snug text-pretty text-muted-brown">
                <span className="[@media(scripting:none)]:hidden">This page only prepares it. You send it from your own email.</span>
                <span className="hidden [@media(scripting:none)]:inline">This form needs JavaScript. Please write to me by email or on LinkedIn.</span>
              </p>
            </div>
          </div>
        </form>
      </div>

      {text ? (
        <Copy ref={copy} text={text} subject={`Request from ${fields!.name}${fields!.about ? `: ${fields!.about}` : ""}`} />
      ) : (
        <div className="mt-8 sm:mt-14 lg:mt-10">
          <p className="text-lg">Or skip the form and write to me directly.</p>
          <div className="mt-3 flex gap-3">
            <a href={`mailto:${EMAIL}`} data-tip={tips.email} className="btn flex-1 sm:flex-none">
              Email
            </a>
            <Out href={LINKEDIN} name="LinkedIn" of="Satyam Nirala" tip={tips.linkedin} className="flex-1 sm:flex-none" />
          </div>
        </div>
      )}
    </div>
  );
}

const label = "font-mono text-[0.8125rem] font-semibold text-muted-brown";
const line = "block w-full rounded-none border-b border-brown/55 bg-transparent text-lg caret-maroon outline-offset-0! aria-invalid:border-maroon";

type Control = { id: string; name: string; required: true; "aria-invalid"?: true; "aria-describedby"?: string };

// The space for a correction is always there, so nothing moves when one is written in.
function Field({ id, label: title, tip, wrong, className = "", children }: { id: string; label: string; tip: string; wrong?: string; className?: string; children: (props: Control) => React.ReactNode }) {
  return (
    <div data-tip={tip} className={className}>
      <label htmlFor={`request-${id}`} className={`${label} mb-0.5 block`}>
        {title}
      </label>
      {children({ id: `request-${id}`, name: id, required: true, ...(wrong && { "aria-invalid": true, "aria-describedby": `request-${id}-wrong` }) })}
      <p id={`request-${id}-wrong`} className="flex min-h-6 gap-1.5 pt-1 text-[0.9375rem] leading-5 font-semibold text-maroon">
        {wrong && (
          <>
            {/* a proofreader's caret: something is missing here */}
            <svg viewBox="0 0 12 12" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 size-3.5 shrink-0 stroke-current">
              <path d="M1.5 11 6 2l4.5 9" />
            </svg>
            {wrong}
          </>
        )}
      </p>
    </div>
  );
}

function Copy({ ref, text, subject }: { ref: React.Ref<HTMLElement>; text: string; subject: string }) {
  const typed = useRef<HTMLParagraphElement>(null);
  const [copied, setCopied] = useState("");
  const [failed, setFailed] = useState(false);
  const done = copied === text;
  const filled = mail(subject, text);
  const long = filled.length > LONGEST;

  const take = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setFailed(false);
    } catch {
      // no permission, or the page is not on https: the visitor copies it by hand
      if (typed.current) getSelection()?.selectAllChildren(typed.current); // gone if the form was changed meanwhile
      setFailed(true);
    }
  };

  return (
    <section ref={ref} aria-labelledby="request-copy" className="relative mt-10 lg:mt-8 lg:self-start">
      <div className="-rotate-[0.7deg]">
        <div className="folder-shadow absolute inset-0">
          <div className="perforated paper absolute inset-0 bg-[color-mix(in_oklab,var(--color-manila)_42%,var(--color-sheet))]" />
        </div>

        <div className="relative px-4 pt-7 pb-6 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div>
              <h3 id="request-copy" className="font-display text-[1.75rem] leading-none font-semibold tracking-[-0.02em]">
                Your request
              </h3>
              <p className={`${label} mt-1.5`}>Carbon copy</p>
            </div>
            <Stamp className="-rotate-[4deg] text-base sm:text-lg">Ready to send</Stamp>
          </div>

          <p ref={typed} className="mt-4 border-y border-brown/25 py-3 font-mono text-[0.9375rem] leading-6 wrap-anywhere whitespace-pre-wrap">
            {text}
          </p>

          <a
            href={long ? mail(subject, "") : filled}
            onClick={long ? take : undefined}
            data-tip={long ? "Copies the text and opens an empty email. Paste it there, then press send." : "Opens your email app with all of this filled in. You press send, not me."}
            onKeyDown={(e) => e.repeat && e.preventDefault()} // Enter, still held down from the form
            className="btn btn-primary mt-5 w-full"
          >
            Send by email
          </a>
          <div className="mt-3 flex gap-3 *:flex-1 *:px-2 max-[359px]:text-[0.9375rem]">
            <button type="button" onClick={take} data-tip="Copies the whole request, to paste anywhere you like." className="btn">
              {done ? "Copied" : "Copy request"}
            </button>
            <Out href={LINKEDIN} name="LinkedIn" of="Satyam Nirala" tip={tips.linkedin} className="" />
          </div>
          <p aria-live="polite" className="mt-3 leading-snug text-pretty wrap-anywhere">
            {failed
              ? `Your browser did not allow copying. The text is selected: copy it by hand and send it to ${EMAIL}.`
              : done
                ? `Copied. Paste it in an email to ${EMAIL}, or in a message on LinkedIn.`
                : long
                  ? "This is too long to fill in for you. The button copies it and opens an empty email: paste it there."
                  : `Your email app opens with this filled in, and you press send. No email app? Copy it and send it to ${EMAIL}.`}
          </p>

          <div className="mt-6 border-t-2 border-dashed border-brown/30 pt-4">
            <p className={label}>Once you send it</p>
            <ol className="mt-1.5 flex items-center gap-2.5 font-display text-xl font-semibold max-[359px]:gap-2 max-[359px]:text-lg sm:gap-3.5">
              {["Filed", "Read", "Answered"].map((step, i) => (
                <li key={step} className="flex items-center gap-2.5 max-[359px]:gap-2 sm:gap-3.5">
                  {i > 0 && (
                    <svg viewBox="0 0 16 10" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="w-5 stroke-maroon">
                      <path d="M11 1l4 4-4 4M14.5 5H1" />
                    </svg>
                  )}
                  {step}
                </li>
              ))}
            </ol>
            <p className="mt-2 text-pretty">You will get a reply, even if the answer is no.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Staple({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 8" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`absolute top-4 w-6 stroke-muted-brown drop-shadow-[0_1.5px_0.5px_--alpha(var(--color-brown)/35%)] sm:w-8 ${className}`}>
      <path d="M2 6.5 3 2h26l1 4.5" />
    </svg>
  );
}
