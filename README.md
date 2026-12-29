# Satyam Nirala — Portfolio

Next.js (App Router), TypeScript, Tailwind CSS v4, GSAP and Lenis. No backend.

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

- Palette and font tokens: `app/globals.css`
- Animation: import `gsap` from `lib/gsap.ts`. `app/smooth-scroll.tsx` runs Lenis on GSAP's ticker; do not add another RAF loop.
