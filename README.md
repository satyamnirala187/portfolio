# Satyam Nirala — Portfolio

Next.js (App Router), TypeScript, Tailwind CSS v4, GSAP and Lenis. No backend.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

- Palette and font tokens: `app/globals.css`
- The opening plays once per browser session. To replay it, run `sessionStorage.clear()` in the console and reload.
- Mr. Clock: `app/guide.tsx` places him from the scroll position and handles dragging, `lib/voice.ts` is his voice. Give a section an empty `[data-perch]` and a line in `sections`, and he will stop there.
- Opening: the timeline is in `app/opening.tsx`, the paper bits in `lib/clock-pixels.ts`.
- Animation: import `gsap` from `lib/gsap.ts`. `app/smooth-scroll.tsx` runs Lenis on GSAP's ticker; do not add another RAF loop. `FLOW` in that file sets how heavy the scroll feels: lower is slower and more like water.
