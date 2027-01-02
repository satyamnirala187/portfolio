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
- Mr. Clock: `app/clock.tsx` draws him in layers, and how far each one slides when he turns is his depth. `app/guide.tsx` places him from the scroll position, turns him, and handles dragging. The paper bits he is made of in the opening are in `lib/clock-pixels.ts`: redo them when he changes. He has no voice yet, only his note. He sits wherever there is a `<Roof>` or a `<Perch>` (`app/perch.tsx`), and `says` is his line there. He floats from one to the next in a lane kept free at the right edge (`--lane` in `app/globals.css`). A `data-tip` on anything is what he says when it is pointed at, tapped or reached with Tab.
- Case files: the text is in `lib/files.ts`, the folders and the open folder in `app/case-files.tsx`. Every claim there must be true and checkable. The screens are `assets/*-screen.webp` and `assets/soundlikeme-compose.webp`: real ones from the project repos and the running app, only cropped. A file without one shows an empty mount.
- Request form: `app/request.tsx`. It has no server: it writes the request out, and the visitor sends it from their own email app or copies it. All contact addresses are in `lib/links.ts`.
- Opening: the timeline is in `app/opening.tsx`, the paper bits in `lib/clock-pixels.ts`.
- Sharing: the title, description and colours are in `app/layout.tsx`, beside the icons and `opengraph-image.jpg` (the two larger icons for `app/manifest.json` are in `public/`). The site's address, https://satyamnirala.tech, is in `lib/links.ts`, `app/robots.txt` and `app/sitemap.xml`; the `vercel.app` address redirects to it. What search engines are told about Satyam is `who` in `app/page.tsx`: only facts the page shows.
- Security headers: `next.config.ts`. The page is static, so `scripts/build.mjs` builds it twice and allows each inline script by its hash. Build with `npm run build`, not `next build`, or the policy is missing. `next dev` runs without it. Anything from another address has to be added there first.
- Animation: import `gsap` from `lib/gsap.ts`. `app/smooth-scroll.tsx` runs Lenis on GSAP's ticker; do not add another RAF loop. `FLOW` in that file sets how heavy the scroll feels: lower is slower and more like water.
