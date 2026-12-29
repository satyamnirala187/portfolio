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
- Mr. Clock: poses and flight are in `app/guide.tsx`, his voice in `lib/voice.ts`. Give a section an empty `[data-perch]` next to its `Note` and he will fly there.
- Animation: import `gsap` from `lib/gsap.ts`. `app/smooth-scroll.tsx` runs Lenis on GSAP's ticker; do not add another RAF loop.
