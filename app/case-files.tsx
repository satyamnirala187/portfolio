"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLenis } from "lenis/react";
import { type CaseFile, files, type Print } from "@/lib/files";
import { Flip, gsap, ScrollTrigger } from "@/lib/gsap";
import { Folder } from "./folder";
import { Perch } from "./perch";
import { SoundToggle } from "./sound-toggle";

// seconds from the click
const SWING = 0.24; // the cover starts to swing open
const HIT = 1.05; // the stamp lands, and Mr. Clock's hand comes down
const LATER = 0.12; // from folder to folder both come later, so the next one is seen closed first

const tilts = ["-rotate-[0.9deg]", "rotate-[0.7deg] lg:mt-7", "-rotate-[0.5deg] lg:mt-2"];

const around = (index: number) => (index + files.length) % files.length;
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CaseFiles() {
  const lenis = useLenis();
  const [current, setCurrent] = useState(0);
  const shown = useRef(0); // the same as `current`, but right even between two fast key presses
  const clicked = useRef(0); // the folder that was opened, which gets the focus back
  const list = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const flight = useRef<gsap.core.Timeline>(null);
  const folds = useRef<(gsap.core.Timeline | undefined)[]>([]); // how far each folder that is out is open
  const hit = useRef<gsap.core.Timeline>(null);
  const swipe = useRef<{ id: number; x: number; y: number; at: number; active: boolean }>(null);

  const cards = () => gsap.utils.toArray<HTMLElement>("[data-card]", list.current);
  const slots = () => gsap.utils.toArray<HTMLElement>("[data-slot]", dialog.current); // a folder with its cover, moved as one
  const panels = () => gsap.utils.toArray<HTMLElement>("[data-file]", dialog.current);
  const part = (name: string) => dialog.current!.querySelector<HTMLElement>(name)!;

  // The folders are dealt onto the desk by the scroll. A stamp is a hit, not a slide, so it lands by itself once its folder rests.
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      list.current!.querySelectorAll("li").forEach((item, i) => {
        gsap.from(item.querySelector("[data-deal]"), {
          y: 90 + 30 * i,
          rotation: [-3, 2, 4][i],
          ease: "power2.out",
          scrollTrigger: { trigger: item, start: "top 98%", end: "top 58%", scrub: true },
        });
        gsap.from(item.querySelector("[data-stamp]"), {
          scale: 1.7,
          autoAlpha: 0,
          duration: 0.16,
          delay: 0.09 * i,
          ease: "power3.in",
          scrollTrigger: { trigger: item, start: "top 60%", toggleActions: "play none none reverse" },
        });
      });
    });
    return () => mm.revert();
  }, []);

  // The first time the browser lays out the open folders takes a moment, so that is done while the finger is still going down.
  useEffect(() => {
    const cards = list.current!;
    const warm = () => {
      const { style } = dialog.current!;
      style.cssText = "display: block; visibility: hidden";
      dialog.current!.getBoundingClientRect();
      style.cssText = "";
    };
    cards.addEventListener("pointerdown", warm, { once: true });
    return () => cards.removeEventListener("pointerdown", warm);
  }, []);

  // --- a folder opens: its closed cover swings to the left, and the left page turns over with it

  const unfold = (index: number) => {
    const card = cards()[index];
    const slot = slots()[index];
    const panel = panels()[index];
    const cover = slot.querySelector<HTMLElement>("[data-cover]")!;
    const wide = matchMedia("(width >= 64rem)").matches;
    const [left, right] = gsap.utils.toArray<HTMLElement>("[data-leaf]", panel);
    const x = Number(gsap.getProperty(slot, "x"));

    cover.replaceChildren(card.cloneNode(true));
    (cover.firstElementChild as HTMLElement).style.visibility = ""; // the card itself is hidden while its folder is out
    gsap.set([cover, panel, left], { clearProps: "all" });
    gsap.set(slot, { x: 0 });

    // closed, the cover lies exactly on the page behind it
    const page = (wide ? right : panel).getBoundingClientRect();
    const scale = page.width / card.offsetWidth;
    gsap.set(cover, {
      width: card.offsetWidth,
      height: card.offsetHeight,
      x: page.x + (page.width - card.offsetWidth) / 2,
      y: page.y + ((scale - 1) * card.offsetHeight) / 2,
      scale,
    });
    gsap.set(slot, { x });

    const swing = { rotationY: 0, duration: 0.64, ease: "sine.inOut" };
    const hinge = (width: number) => ({ transformPerspective: 6 * width }); // far enough away that the cover stays on the screen as it stands up
    const timeline = gsap
      .timeline({ paused: true })
      .fromTo(cover.firstElementChild, { rotationY: 0, transformOrigin: "0% 50%", ...hinge(card.offsetWidth) }, { ...swing, rotationY: -180 }, 0)
      // near edge-on, print would be crushed or cut off by the cover, so only bare paper is seen then
      .fromTo(cover.querySelectorAll("[data-ink]"), { opacity: 1 }, { opacity: 0, duration: 0.1, ease: "none" }, 0.16)
      .fromTo(panel.querySelectorAll("[data-ink]"), { opacity: 0 }, { opacity: 1, duration: 0.18, ease: "none" }, wide ? 0.36 : 0.26);
    if (wide) timeline.fromTo(left, { rotationY: 180, transformOrigin: "100% 50%", ...hinge(page.width) }, swing, 0);
    return (folds.current[index] = timeline);
  };

  // Back to how the page renders it.
  const tidy = (index: number) => {
    const slot = slots()[index];
    folds.current[index]?.progress(1).kill();
    folds.current[index] = undefined;
    slot.querySelector("[data-cover]")!.replaceChildren();
    gsap.killTweensOf(slot);
    gsap.set([slot, ...slot.querySelectorAll("[data-cover], [data-file], [data-leaf], [data-ink]")], { clearProps: "all" });
  };

  // --- its flight between the desk and the screen, opening on the way, played backwards to close

  const fly = (index: number) => {
    const card = cards()[index];
    const panel = panels()[index];
    const cover = slots()[index].querySelector("[data-cover]")!;
    const wide = matchMedia("(width >= 64rem)").matches;

    flight.current?.kill();
    const fold = unfold(index);
    const [x, y, scale] = ["x", "y", "scale"].map((name) => Number(gsap.getProperty(cover, name)));
    const from = Flip.fit(cover, card, { scale: true, getVars: true }) as { x: number; y: number; rotation: number };
    const page = panel.getBoundingClientRect();
    const middle = x + card.offsetWidth / 2;

    return (flight.current = gsap
      .timeline({ paused: true, defaults: { duration: 0.6, ease: "power2.inOut" } })
      .fromTo("[data-dim]", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0)
      .fromTo(cover, { x: from.x, y: from.y, rotation: from.rotation, scale: 1 }, { x, y, rotation: 0, scale }, 0)
      .fromTo(
        panel,
        { x: from.x + card.offsetWidth / 2 - middle, y: from.y - page.y, scale: 1 / scale, transformOrigin: `${middle - page.x}px 0px` },
        { x: 0, y: 0, scale: 1 },
        0,
      )
      .fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: "none" }, 0.06)
      .add(fold.paused(false), SWING)
      .fromTo(wide ? "[data-controls]" : "[data-controls], [data-sound]", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" }, 0.45));
  };

  // The stamp comes down on the page, and the paper gives a little under it.
  const strike = (index: number, seconds: number) => {
    hit.current?.progress(1);
    const [stamp, page] = ["[data-stamp]", "[data-page]"].map((name) => panels()[index].querySelector(name));
    hit.current = gsap
      .timeline()
      .fromTo(stamp, { scale: 1.5, autoAlpha: 0, transformOrigin: "85% 40%" }, { scale: 1, autoAlpha: 1, duration: 0.15, ease: "power3.in" }, seconds - 0.15)
      .to(page, { keyframes: { y: [0, 3, 0] }, duration: 0.2, ease: "sine.inOut" }, seconds);
    if (isStill()) hit.current.progress(1);
  };

  // guide.tsx brings Mr. Clock along: with a seat he stands there and points as the stamp lands, without one he goes home.
  const callClock = (detail?: { seat: HTMLElement; line: string; hit: number }) => window.dispatchEvent(new CustomEvent("folder", { detail }));

  const show = (index: number, seconds: number) => {
    shown.current = index;
    flushSync(() => setCurrent(index));
    for (const page of [panels()[index], ...panels()[index].querySelectorAll("[data-page], [role=region]")]) page.scrollTop = 0;
    cards().forEach((card, i) => (card.style.visibility = i === index ? "hidden" : ""));
    strike(index, seconds);
    callClock({ seat: part("[data-perch]"), line: files[index].says, hit: seconds });
  };

  const open = (index: number) => {
    clicked.current = index;
    lenis?.stop();
    dialog.current!.showModal();
    part("[data-close]").focus();
    const timeline = fly(index); // before show(), which hides the card
    show(index, HIT);
    if (isStill()) timeline.progress(1);
    else timeline.play();
  };

  // The folder on the screen shuts as it leaves, and the next one comes in closed and opens like the first one did.
  const turn = (step: 1 | -1) => {
    if (flight.current?.reversed()) return; // already closing
    const [from, to] = [shown.current, around(shown.current + step)];
    if (panels()[from].contains(document.activeElement)) dialog.current!.focus(); // that page is about to be switched off
    const opened = folds.current[from]?.time() ?? 0;
    const first = flight.current !== null;
    flight.current?.progress(1).kill();
    flight.current = null;
    if (isStill()) {
      tidy(from);
      return show(to, HIT);
    }
    // the first folder opened as a part of its flight, so it needs a fold of its own to shut with
    const leaving = first ? unfold(from).time(opened) : folds.current[from]!;
    const coming = folds.current[to] ?? unfold(to);
    show(to, HIT + LATER);

    const [out, next] = [from, to].map((index) => slots()[index]);
    const away = step * innerWidth;
    leaving.timeScale(1.8).reverse();
    gsap.set(panels()[from], { visibility: "visible" });
    gsap.to(out, { x: -away, zIndex: 0, duration: 0.55, ease: "power2.out", overwrite: true, onComplete: () => tidy(from) });
    gsap.set(panels()[to], { visibility: "visible" });
    gsap.set(next, { x: Number(gsap.getProperty(next, "x")) || away, zIndex: 1 });
    gsap.to(next, { x: 0, duration: 0.55, ease: "power3.out", overwrite: true });
    coming.timeScale(1);
    if (coming.reversed()) coming.play(); // called back while it was still leaving
    else coming.delay(SWING + LATER).restart(true);
  };

  const close = () => {
    if (flight.current?.reversed()) return;
    hit.current?.progress(1);
    if (isStill()) return dialog.current!.close();
    const index = shown.current;
    const place = cards()[index].closest("li")!;
    const { top, bottom } = place.getBoundingClientRect();
    // on phones the folders are far apart, so the page moves behind the sheet to the one going back
    if (bottom < 160 || top > innerHeight - 160) {
      lenis?.scrollTo(place, { immediate: true, force: true, offset: -72 });
      ScrollTrigger.update(); // the folder lies still before its place is measured
    }
    callClock();
    let timeline = flight.current!;
    if (!timeline?.isActive()) {
      // from wherever it has got to, sideways and in opening
      const slot = slots()[index];
      const x = gsap.getProperty(slot, "x");
      const opened = folds.current[index]?.time() ?? 0;
      gsap.set(slot, { x: 0 });
      timeline = fly(index).time(Math.max(0.6, SWING + opened));
      gsap.fromTo(slot, { x }, { x: 0, duration: 0.25, ease: "power2.out", overwrite: true });
    }
    timeline.eventCallback("onReverseComplete", () => dialog.current?.close()).timeScale(1.4).reverse();
  };

  // Runs however the folder was closed, also when the browser closes it by itself.
  const closed = () => {
    for (const { current } of [flight, hit]) current?.progress(1).kill();
    flight.current = null;
    files.forEach((_, i) => tidy(i));
    gsap.set(cards(), { clearProps: "all" }); // or GSAP's leftovers switch off their hover lift
    lenis?.start();
    cards()[clicked.current].querySelector("button")!.focus({ preventScroll: true });
    ScrollTrigger.update();
  };

  // --- swiping, with touch or a pen: the folder follows the finger, and the next one comes in closed beside it

  const drag = (e: React.PointerEvent) => {
    const start = swipe.current;
    if (!start || e.pointerId !== start.id) return;
    const here = slots()[shown.current];
    if (!start.active) {
      const [x, y] = [e.clientX - start.x, e.clientY - start.y];
      if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(y)) return;
      start.active = true;
      flight.current?.progress(1);
      start.x -= Number(gsap.getProperty(here, "x")); // it may still be on its way in
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const x = e.clientX - start.x;
    const side = Math.sign(-x) || 1;
    const [beside, other] = [side, -side].map((step) => around(shown.current + step));
    if (folds.current[other]) tidy(other);
    if (!folds.current[beside]) unfold(beside);
    gsap.set(panels()[beside], { visibility: "visible" });
    gsap.set(here, { x, overwrite: true });
    gsap.set(slots()[beside], { x: x + side * innerWidth, overwrite: true });
  };

  const release = (e: React.PointerEvent) => {
    const start = swipe.current;
    if (!start || e.pointerId !== start.id) return;
    swipe.current = null;
    if (!start.active) return;
    const x = e.clientX - start.x;
    const step = x < 0 ? 1 : -1;
    const speed = Math.abs(x) / (e.timeStamp - start.at);
    if (e.type === "pointerup" && (Math.abs(x) > innerWidth / 4 || (speed > 0.4 && Math.abs(x) > 24))) return turn(step);
    const beside = around(shown.current + step);
    gsap.to(slots()[shown.current], { x: 0, duration: 0.3, ease: "power3.out", overwrite: true });
    gsap.to(slots()[beside], { x: step * innerWidth, duration: 0.3, ease: "power3.out", overwrite: true, onComplete: () => tidy(beside) });
  };

  return (
    <>
      <div className="pt-6 lg:pt-7">
        <p className="font-mono text-sm font-semibold tracking-[0.06em] text-muted-brown">CASE FILES</p>
        <h2 className="mt-1 font-display text-4xl leading-[1.02] font-semibold tracking-[-0.02em] text-balance lg:text-5xl">
          Selected work, filed properly.
        </h2>
      </div>

      <ul ref={list} className="mx-auto mt-10 grid max-w-[44rem] gap-y-14 pb-16 lane:pr-(--lane) lg:mt-9 lg:max-w-none lg:grid-cols-3 lg:gap-x-7 lg:pb-20 xl:gap-x-10">
        {files.map((file, i) => (
          <li
            key={file.id}
            // The browser scrolls to where the folder is before the scroll deals it into its place, so Tab has to look once more.
            // One too tall for the room that is left under the header shows its top.
            onKeyUp={(e) => {
              if (e.key !== "Tab") return;
              const { scrollMarginTop, scrollMarginBottom } = getComputedStyle(e.currentTarget);
              const room = innerHeight - 88 - parseFloat(scrollMarginTop) - parseFloat(scrollMarginBottom);
              e.currentTarget.scrollIntoView({ block: e.currentTarget.offsetHeight > room ? "start" : "nearest" });
            }}
            className="@container scroll-my-3 shelf:scroll-mt-24"
          >
            <div data-deal>
              <div className={tilts[i]}>
                <Cover file={file} tab={i} onOpen={() => open(i)} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby={`file-${files[current].id}`}
        data-lenis-prevent
        tabIndex={-1} // so a click anywhere in it keeps the arrow keys working
        className="file fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none touch-pan-y overflow-hidden bg-transparent p-0 text-brown outline-none backdrop:bg-transparent"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={closed}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") turn(1);
          if (e.key === "ArrowLeft") turn(-1);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" && e.isPrimary && (e.target as Element).closest("[data-file]"))
            swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, active: false };
        }}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div data-dim onClick={close} className="absolute inset-0 max-lg:card max-lg:bg-manila lg:bg-brown/60" />

        {/* one folder passes over the other, but never over the buttons */}
        <div className="isolate">
          {files.map((file, i) => (
            <div key={file.id} data-slot className="pointer-events-none absolute inset-0">
              <OpenFolder file={file} away={i !== current} />
              <div data-cover inert aria-hidden className="absolute top-0 left-0 *:backface-hidden" />
            </div>
          ))}
        </div>

        {/* The page's own sound button is out of reach behind the folder. On desktop this one lies exactly over it. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-[90rem] justify-end pt-2.5 pr-2 lg:items-center lg:gap-x-6 lg:pt-1 lg:pr-10">
          <div
            data-sound
            className="pointer-events-auto max-lg:[&>button]:decoration-maroon lg:paper lg:sheet-shadow lg:-mx-2.5 lg:bg-sheet lg:px-2.5"
          >
            <SoundToggle />
          </div>
          <span aria-hidden className="stamp invisible px-3 py-1.5 text-xs tracking-wide max-lg:hidden">
            File a Request
          </span>
        </div>

        <div className="absolute inset-x-(--side) top-(--top)">
          <Perch id="folder" className="absolute right-16 bottom-[calc(100%-var(--edge))] sm:right-22 lg:right-[33%]" />
        </div>
        {/* beside the tab the folder is see-through, so a click there is a click outside it */}
        <div onClick={close} className="absolute top-(--top) right-(--side) left-[calc(50%-var(--width)/3)] h-(--edge)" />

        {/* On desktop these stick out of the folder like tabs. On phones the sheet keeps its margins clear for them. */}
        <div data-controls className="pointer-events-none absolute inset-x-(--side) top-(--top) h-[calc(var(--bottom)-var(--top))] *:pointer-events-auto">
          <button
            type="button"
            data-close
            aria-label="Close folder"
            onClick={close}
            className="btn absolute top-1 right-0.5 size-9 min-h-0 px-0 after:absolute after:-inset-1 lg:top-(--edge) lg:right-0 lg:size-11 lg:-translate-y-full"
          >
            <svg viewBox="0 0 16 16" fill="none" strokeWidth="1.8" strokeLinecap="round" aria-hidden className="size-4 stroke-current">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
          <Arrow label="Previous" name={files[around(current - 1)].name} onClick={() => turn(-1)} />
          <Arrow label="Next" name={files[around(current + 1)].name} onClick={() => turn(1)} />
        </div>
        <p aria-live="polite" className="sr-only">
          {files[current].name} folder
        </p>
      </dialog>
    </>
  );
}

function Cover({ file, tab, onOpen }: { file: CaseFile; tab: number; onOpen: () => void }) {
  return (
    <article data-card data-tip={file.tips.cover} className="relative h-full transition-[translate] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1.5">
      <div className="max-lg:hidden">
        <Folder tab={tab} name={file.name} />
      </div>
      <div className="lg:hidden">
        <Folder tab={tab % 2} name={file.name} />
      </div>
      <div data-ink className="relative px-[6%] pt-[12%] pb-[10%] sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8 sm:max-lg:pt-[10%]">
        <div className="relative self-start">
          <Mount screen={file.screen} />
          {/* struck across the edge of the mount, the way a stamp ties a photo to its page */}
          <Stamp className="absolute right-[11%] -bottom-6 -rotate-[6deg] lg:-bottom-7 text-[1.625rem]">{file.stamp}</Stamp>
        </div>
        <div className="max-sm:mt-10 lg:mt-7">
          <h3 className="font-display text-[2rem] leading-none font-semibold tracking-[-0.02em]">{file.name}</h3>
          <p className="mt-2 font-mono text-[0.8125rem] text-muted-brown">
            {file.type}, {file.year}
          </p>
          <p className="mt-3 text-lg leading-snug font-bold text-pretty">{file.outcome}</p>
          <p className="mt-1.5 leading-snug text-pretty">{file.line}</p>
        </div>
      </div>
      <button type="button" aria-label={`Open the ${file.name} folder`} onClick={onOpen} className="absolute inset-0 cursor-pointer rounded-[4px]" />
    </article>
  );
}

// An album mount with a real screen in it, or still waiting for one.
function Mount({ screen }: { screen?: Print }) {
  return (
    <div className="paper sheet-shadow aspect-[16/9.4] bg-sheet p-[4.5%]">
      <div className="relative flex h-full items-center justify-center border border-brown/20 bg-manila/35 shadow-[inset_0_1px_4px_--alpha(var(--color-brown)/14%)]">
        {/* the same `sizes` on the cover and in the folder, so it is downloaded once */}
        {screen && <Image src={screen.src} alt={screen.alt} sizes="(width >= 40rem) 27rem, 80vw" className="absolute inset-0 size-full bg-sheet object-contain" />}
        {["-top-1 -left-1", "-top-1 -right-1 rotate-90", "-right-1 -bottom-1 rotate-180", "-bottom-1 -left-1 -rotate-90"].map((corner) => (
          <svg key={corner} viewBox="0 0 28 28" aria-hidden className={`absolute w-[8%] ${corner}`}>
            <path d="M0 0H28L0 28Z" className="fill-[color-mix(in_oklab,var(--color-manila)_62%,var(--color-brown))]" />
            <path d="M3 21L21 3" fill="none" className="stroke-cream/45" />
          </svg>
        ))}
        {!screen && (
          <p className="paper sheet-shadow relative -mt-4 -rotate-[1.2deg] bg-sheet px-3 pt-2.5 pb-1.5 text-center font-mono text-[0.8125rem] leading-snug text-muted-brown">
            <span className="absolute -top-1.5 left-1/2 h-3 w-10 -translate-x-1/2 rotate-2 bg-manila/85" />
            Real screenshot <span className="block">to be filed</span>
          </p>
        )}
      </div>
    </div>
  );
}

// Two pages in a manila folder on desktop, one full-screen sheet on phones.
function OpenFolder({ file, away }: { file: CaseFile; away: boolean }) {
  const glance = { Result: file.result, Status: file.status, "Built with": file.builtWith };

  return (
    <article
      data-file
      aria-labelledby={`file-${file.id}`}
      inert={away}
      className={`pointer-events-auto absolute inset-x-(--side) top-(--top) h-[calc(var(--bottom)-var(--top))] max-lg:paper max-lg:sheet-shadow max-lg:overflow-x-hidden max-lg:overflow-y-auto max-lg:bg-sheet lg:grid lg:grid-cols-2 ${away ? "invisible" : ""}`}
    >
      <div data-leaf className="@container relative min-h-0 backface-hidden">
        <div className="absolute inset-0 max-lg:hidden">
          <Folder tab={0} name={file.name} />
        </div>
        <div
          data-page
          className="px-10 pt-7 lg:paper lg:sheet-shadow lg:absolute lg:inset-x-3.5 lg:top-[calc(7.33cqw+0.875rem)] lg:right-2 lg:bottom-3.5 lg:overflow-x-hidden lg:overflow-y-auto lg:bg-sheet lg:px-9 lg:pt-6 lg:pb-5"
        >
          <div data-ink className="lg:flex lg:min-h-full lg:flex-col">
            <div className="relative">
              <h2 id={`file-${file.id}`} className="font-display text-[clamp(2rem,10.5vw,3rem)] leading-none font-semibold tracking-[-0.025em] lg:text-[clamp(2.25rem,3.6vw,3.25rem)]">
                {file.name}
              </h2>
              <p className="mt-2.5 font-mono text-[0.8125rem] text-muted-brown">
                {file.type}, {file.year}
              </p>
              <Stamp className="mt-1 ml-auto w-fit -rotate-[7deg] text-[1.625rem] @[30rem]:absolute @[30rem]:top-7 @[30rem]:right-0 lg:text-[2rem]">{file.stamp}</Stamp>
            </div>
            <p className="mt-4 text-xl leading-snug font-bold text-pretty @[30rem]:mt-7">{file.outcome}</p>
            <p className="mt-2 text-[1.0625rem] leading-relaxed lg:text-base lg:leading-[1.55] text-pretty">{file.line}</p>

            <div data-tip={file.tips.glance}>
              <h3 className="mt-7 font-display text-2xl font-semibold lg:mt-6">At a glance</h3>
              <dl className="mt-2 border-t border-brown/25">
                {Object.entries(glance).map(([term, detail]) => (
                  <div key={term} className="grid grid-cols-[5.25rem_1fr] gap-x-3 border-b border-brown/15 py-2 leading-snug lg:py-1.5 @[24rem]:grid-cols-[6.25rem_1fr]">
                    <dt className="text-muted-brown">{term}</dt>
                    <dd className="font-medium text-pretty">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 lg:mt-5">
              {file.demo && <Out href={file.demo} name="Live Demo" of={file.name} tip={file.tips.demo} className="btn-primary" />}
              {file.github && <Out href={file.github} name="GitHub" of={file.name} tip={file.tips.github} className={file.demo ? "" : "btn-primary"} />}
            </div>
            {file.note && (
              <p className="mt-6 min-h-8 flex-1 bg-[repeating-linear-gradient(transparent_0_calc(2rem-1px),--alpha(var(--color-brown)/16%)_0_2rem)] font-mono text-[0.8125rem] leading-8 text-muted-brown max-lg:hidden">
                {file.note}
              </p>
            )}
          </div>
        </div>
      </div>

      <div data-leaf className="@container relative min-h-0">
        <div className="folder-shadow absolute inset-0 top-[7.33cqw] max-lg:hidden">
          <div className="card absolute inset-0 rounded-r-[3px] border-l border-brown/35 bg-manila" />
        </div>
        <div
          tabIndex={0} // it scrolls and has nothing else in it to reach with the keyboard
          role="region"
          aria-label={`${file.name} details`}
          data-tip={file.tips.problem}
          className="px-10 pt-8 pb-10 lg:paper lg:sheet-shadow lg:absolute lg:inset-x-3.5 lg:top-[calc(7.33cqw+0.875rem)] lg:bottom-3.5 lg:left-2 lg:overflow-x-hidden lg:overflow-y-auto lg:bg-sheet lg:px-9 lg:pt-6 lg:pb-5"
        >
          <div data-ink>
            <h3 className="font-display text-2xl font-semibold">Problem</h3>
            <p className="mt-2 text-[1.0625rem] leading-relaxed lg:text-base lg:leading-[1.55] text-pretty">{file.problem}</p>

            <div data-tip={file.tips.built}>
              <h3 className="mt-7 font-display text-2xl font-semibold lg:mt-6">What Satyam built</h3>
              {file.built.map((text) => (
                <p key={text} className="mt-2 text-[1.0625rem] leading-relaxed lg:text-base lg:leading-[1.55] text-pretty">
                  {text}
                </p>
              ))}
            </div>

            <div data-tip={file.tips.proof}>
              <h3 className="mt-7 font-display text-2xl font-semibold lg:mt-6">Proof</h3>
              <ul className="mt-2 list-[square] space-y-1.5 pl-5 text-[1.0625rem] leading-relaxed lg:text-base lg:leading-[1.55] marker:text-maroon">
                {file.proof.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
            {file.screen && (
              <figure data-tip={file.tips.screen} className="mt-5 max-w-[30rem]">
                <Mount screen={file.screen} />
                {file.detail && (
                  <div className="mt-3">
                    <Mount screen={file.detail} />
                  </div>
                )}
                <figcaption className="mt-2 text-[0.9375rem] leading-snug text-muted-brown">{file.screen.caption}</figcaption>
              </figure>
            )}

            <div data-tip={file.tips.stack}>
              <h3 className="mt-7 font-display text-2xl font-semibold lg:mt-6">Stack</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {file.stack.map((name) => (
                  <li key={name} className="rounded-[2px] border border-brown/35 px-2 py-0.5 font-mono text-[0.8125rem]">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Stamp({ className, children }: { className: string; children: string }) {
  return (
    <p data-stamp className={`stamp ink border-[5px] px-2.5 leading-tight tracking-[0.08em] ${className}`}>
      {children}
    </p>
  );
}

export function Out({ href, name, of, tip, className }: { href: string; name: string; of: string; tip?: string; className: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-tip={tip} className={`btn ${className}`}>
      {name}
      <span className="sr-only">: {of}, opens in a new tab</span>
    </a>
  );
}

function Arrow({ label, name, onClick }: { label: "Previous" | "Next"; name: string; onClick: () => void }) {
  const back = label === "Previous";
  return (
    <button
      type="button"
      aria-label={`${label} folder, ${name}`}
      onClick={onClick}
      className={`btn absolute top-[calc(50%+var(--edge)/2)] h-14 min-h-0 w-10 -translate-y-1/2 px-0 after:absolute after:-inset-x-0.5 after:-inset-y-1 lg:h-16 lg:w-11 ${back ? "-left-1.5 lg:right-full lg:left-auto" : "-right-1.5 lg:right-auto lg:left-full"}`}
    >
      <svg viewBox="0 0 16 10" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`w-5 stroke-current ${back ? "" : "rotate-180"}`}>
        <path d="M5 1L1 5l4 4M1.5 5H15" />
      </svg>
    </button>
  );
}
