// Mr. Clock as paper bits for the opening: his image layers sampled onto a 144-wide grid and snapped to the locked palette.
// Run-length coded, so "12r" is twelve maroon bits. c cream, m manila, o orange, r maroon, u muted brown, b brown, . empty
const shape = `
144.
72.15o57.
67.10o7r8o52.
64.7o17r7o49.
61.7o23r7o46.
58.m6o29r5om44.
56.m6o33r6o42.
55.6o12r13b12r6o40.
53.m5o9r5br2u8our5b9r5om38.
51.m5o8r3bru3o13m2o2u4b8r5o37.
50.5o7r4bu3o19m3ou3b8r4om35.
49.4o7r3br3o12mc2m2c8m2our3b6r5o34.
48.4o7r2bu4o5mcm2c2m2rm2r3c2mc6m3or2b7r4o33.
46.m4o6r2br4o4m6cmcm2rm2r7cmc5m3or2b6r4o32.
45.m4o5r2br4o5m9cm2rm2r10c2mc4mou3b5r4om30.
44.5o5r2bu2o6m11cm2rm2rm7cmc2m3c3m2or2b5r4om29.
14.cm27.m4o4r2br3o4m3cm10cm2rmrbmc2mc3mcm5cmo3mou3b4r4om28.
13.c3m25.m4o4r2br3o3mom14cm2rmrb2mc2mcm8coro4mo3b4r4o28.
6.4m3.mc3m24.4o4r2bu3o3moro14cm2rm2r2c2mc2m7cm2rmc4mor2b4r4o27.
6.5m.6m23.4o4r2bu2o5mcurm13cm2rm2rm2cm10coro2m2c3mou2b4r4o26.
5.6m.6m22.4o4r2bu2o4m3cmru13cmrum2u6cm6cm2r2m2c5mou2b4r4o25.
5.4mc8m21.4o4r2bu2o3m6coro21cm8cmrb3mcmc5mor2b4r4o24.
5.13m21.3o4r2bu2o4m6cm2rm24cmcm2cmruc2m3cmc4mor2b3r4o24.
.17m20.4o3r2br2o2m10coro29cmu2m5c7morb4r4o23.
.m2cmc8mc3m19.4o4r2b2o4m10cm37c10mo2b4r4o22.
.m3c9m2c2m4.3cm11.3o4r2b2o3m51c9mou2b3r4o22.
.2m2c5m5c3m3.4cm10.4o3r2buo5m47cm3c9mou2b3r4o21.
.2m2c4m6c4m.m3c2m10.3o4rbu2o3m50c2mc7mc2morb4r3o21.
2.5m7c6m3c3m9.4o3r2b2o3mcm20cm26cmcm2c2mc5mc2mo2b3r4o20.
2.3m7cmc6m3c2m10.3o3r2buo3m22curu27cmcmc10moub4r3o20.
3.4mcm4c6mc5m9.3o4rbro3m23c3rm14cm2cmcm3cmcm3cmc7mo2mo2b3r4o19.
3.3mcmcm3c4m2cmc3m10.3o3r2b2o2m2om21cu2ro14cmcm11cmcmcmc2mo2ro2mu2b3r3o19.
4.3mcm3c4m3cmc3m9.3o4r2b2o2mu2ro20cm3r8c3m2c2m14cmc4m3ro3mo2b3r3o19.
4.3m7cm4c4m10.3o3r2buo4mo3rm19c3rm7cm2r2m2cm8cm3cm3cmu2ru6mu2b3r3o18.
5.3m3c2mcm4c4m10.3o3r2bo5mcmu2ru18co2ro5cmco2rum14cmcmc2mrumc6mo2b3r3o18.
5.6mcm3cm2c3m10.3o3r2buo3m5cmuo18cm2rum6c3ro2mcm7cm7c13mub4r3o17.
6.9m2c5m10.3o3r2bo3m19cm2um4cm3rm5cm3rm4cmcm2u2mcm2cmc15mo2b3r3o17.
6.15m11.3o3rbr3m18cm3u2bu4co2ro5cm2rum2cmcmubu2bum4c13mc2mo2b3r3o17.
7.14m10.3o3r2bu3m18c2u2o2ubu3cm2ru5cu2rom4c2uo2u2bumcmcmc15mu2b3r2o17.
8.12m11.3o3r2bo2m6cm11cmbo2cu3bm3c3rm2cmc3rm2c3mbmcm4bucm2c16mo2b3r3o16.
9.11m11.2o4rbr3m18c2um2co3bu3co2ro3cm3rm2c2m2um2cu4bm4c5mc3mc5mo2b3r3o16.
10.o10m10.2o4rbu4m6cm10cbuo2cu4b3cm2rum2co2rumcmcmbum2c5bmcm3cmcmc11mrb4r2o16.
11.10m10.2o3r2bo3m9cm6c2mb2u2m5bm3c3rmcm3ro3c2mbumco5bum7c4m3c5mub4r2o16.
11.6mcmcm9.3o3r2bo3m15cmcobu8bm3co2ro2m3rm3cmub2u7bu2cm4cmc8mc2mo2b3r2o16.
12.4mcmc3m8.ro4r2bo3m16cmo10bm3cm2rumo2rum2cmcu10bum6c8mcmc2mo2b3r2o16.
12.5m2c3m8.ro4r2b3m17cmo10bm4c3rmu2ro4cmu8bubo7cmc2mc2mcmc3mo2b6r15.
13.4mc2mcmc7.ro4rbuo2m8c2m2cm5cm8bub2cm2co2ro3rm5co8bubm5c2m2cm2cmc2mc3mo2b6r15.
13.4mcmcmcm7.ro3r2bu3m9cm3cm4cm7b3ucmcmcm3r2bum5cm7b2ub3cmc3m5c9mub6r15.
14.6mc3m6.ro3r2bu3m6cmc4m7cu5b2ubm6cu3rbom6c6boubu4c4mcmcm3c7mub6r15.
14.8m2cm5.ro3r2bu12m10cm5b3u4cm2co3rbm7cm5b2ub2mc2m2c2mc2mo7ro2mub6r15.
15.9m2c4.5r2bo3m8r3m9cm5bu8cuo3ru6c2mu3b2ubmcm3c5mcm8ru2mub6r15.
16.6mc4m3.5r2bo2mcr2b5rocm4cm5cm3um7cmc5rum4cmc3mu2bu2mcmc8mcurb2r3uo2mub6r15.
16.8m2c2m2.5r2bo3mo2u5o2mc8mcm5cm8cu3rbom4cmc2m2cmc16mc9mub6r15.
17.4mc3mc3m.5r2bu7m4c13m6cm5cmcmubrom6cmc2m4c8mo16mub6r15.
18.12m5r2bu6m5c13m2cmc2m10c3m5cm3cm4cmc6m3o15mub6r15.
19.11mo5rbu5mcm3cmc12m6cm19cm3c2mc8momo3mcmcmc7mrb5r16.
20.10mo5rbu3mcm3cm2c14m3cmc2m21cm2cmc15mc9m2b5r16.
21.9mo5r2b7m5c13m3c2m17cmcmcmc29mo2b5r16.
22.8mo5r2bo7mc16m6cm18cm2cm3c25mo2b5r16.
23.7mo5r2bo4mcmcm2c14m17cm4c3mcmcmc2mc15mc8mu2b5r16.
25.5mo5r2bu3m4c2m3c11m20cm3c2m6cmc12m2c3m2cmc3mub6r16.
26.4m2o5rbr3m3c2m2cmc10m3cm3cmou16coumc2mc13m2cm2c2m2c4m2b5r17.
28.m3o5r2bo2m4c3m3c9m8cmrum12cmobucmcm2cmc10m3cmcm3c3mo2b5r2o15.
30.2o5r2bo3m3c2mc2m3c5m3cm3c5m2ro10cmubu2m3cm4c9mcm2c2m3c3mub5r2o2m14.
32.6rbu3mc2mc2m3cm2cm8cm5c2muruo3mc2mouruoc4m4cmcmc14mc4m2b4r3o3m13.
32.6r2b4mc6m3cm2cm3cmcm6cm2cmu7rbuomc7mcmcmc5m3o11mo2b4r2o5m12.
33.5r2bu12m8cm13c3m3o2m2c11mcmc4m7o8mub5r2o5m12.
33.6r2b3mcmc3m2rumcm4cmcm3cm5cm11c9mc9m11o3mob6ro3mc3m11.
34.5r2bo3m2cmu2ro3m2cm2cmc2m4cm4cm4cm7c17m15o7ro3mc4m10.
34.6r2b4mo2ru6mcm3cm2c2m3cmcmcm9cm2c4m2c10m2o2m13o6r.2m3c3m10.
34.7rbo3mruo8mc3mc3mcm4cmcm2cmcm3cmcm6c2mc8mom3c2m10ou4r2.2m4c3m9.
35.6r2b15m2cm9cmc3m5cm3cmcm3cmc10mo5m2c3m7o4r3.m2c5m9.
35.7rbu9mc2mc2m2cm3cm5cmcm10c2m2cmc7mc3mo10m2c3m4o2r4.3mc5m8.
36.7rbo12m2cm12cm10cm2cmc7mcmc3mo13m2c2m5o3.9m8.
36.8ru5mcmcmcmcm2c2mcm2cmcmcm10cmc18mo16m2c3m3o5m2or2m8.
37.7rbu13mcm2c3mcm4c3m8cmc2mc12m2o20m2c2m6omo2m8.
38.7rbo10mc2mc5m3c2mcmcmc2m5c17mo25mc2mor2or3m7.
38.9r22m3cm2cm7cm2c3m3c8mo29mrmor3o7.
39.9r15mro5m2c4mcm3cm2c4m5c2mo4mo5m3c20m2omo3m3om4.
40.8ru13mor2mcm2cmcm3c2m6c3mcm4cmoru2mo6m6c17mromr2mc3m2o3.
40.9ru12mrumcmcm3cmcm4cm2c5mc2m2c3mur2mo6m9c13morm2o7mo3.
41.9ru10mor5mc3m5cmouom3c4mcm2c3mrumo6mc4m4cm3c9m2omr4m2om2o3.
42.9ru7mcmru7mc2mcm2cm2ru4c11muro6m2c7mcm6c4mom3ou4m5o3.
43.10ro6m2r4mc5mcm2c2m2ru16mro6m2c7mo3m4c7m2o5mom3o3.
44.9rbo5mru16m2ru16muo6mcmo9mo2m2c4mo2mc6m4o4.
45.9rbu12mc3mcmc3m2ru5mc11mo5m3c3mo3m4c2mc7mcm2c4mom2o4.
46.10ruo20m2ru2mc13mo6m2cm3c3mo3m4c4mo2m3c5mom2o4.
47.11ru19m2ru16mo6mcm2o2m3c3mo2mc4m2o2m3c4m4o5.
48.11rbu17m2ru15m2o5m4c2m2o2m2c7m3om3c6m4o5.
50.12ru15mrbu14m3o6m6c5m4c3m3omc8m4o5.
51.12rbuo27mouro8m12c4m3om4c5m4o6.
52.14ru6o13m2o2roub3ro11m6c6m3om4c6m4o6.
54.19r2o9mo10ruo16mc4m10c5m5o6.
56.20r6u2o11ruo4mo7momo3m11c7m4o7.
58.19r3o10rb4ro3m2o9m3om5cm6c6m5o7.
60.30rb4ro2mo2m2o6mom2o3mc2m7c5m6o7.
62.12rb7rb7rb4r3om2omom2om2om4o5mcm3c7m5o8.
64.2ou8rb14rbruo3.21om3c8m6o8.
64.4o7rb5rb9r3o7.16o2m3c7m7o8.
64.4o6r9b6rbu3o11.11o2mcmc8m6o9.
64.2omo3rbru3b5.4b2r2b2omo14.6o4m3c8m6o9.
64.o3mubuomo10.2ou2ru4m17.2o15m7o9.
64.10m10.o9m18.16m6o10.
64.10m10.o9m19.14m7o10.
64.m7c2m10.o2m6cm20.2m2o8m8o10.
64.m7c2m10.o2m6cm21.10m8o11.
64.m7c2m10.om7cm23.2mo5m.7o11.
64.m7c2m10.om7cm27.m8.u2o11.
64.m7c2m10.o2m6cm50.
64.m7c2m10.o2m6cm50.
64.m7c2m10.o2m6cm50.
64.m7c2m10.o2m6cm50.
64.m7c2m10.o2m6cm50.
64.2m6c2m10.o2m6cm50.
64.10m10.o9m50.
64.u8mu10.uo7mo50.
63.2ruo4mou2b9.bu2o3moubr49.
63.r4u6rb8.2b6r4ur48.
62.r8u3r2b6.2b4r7ur48.
61.br3uo5ur4b4.5b5uo3urb47.
61.b2ru2o3u4r4b3.4b3r3u2o2ur2b46.
61.2b6u4r5b3.5b4r5ur2b46.
61.2b9r6b3.6b8r3b46.
61.17b3.17b46.
60.18u3.17u46.
60.18b2.18b46.
61.16b4.16b47.
`;

const paper = { c: "#FFF6E8", m: "#E8C99B", o: "#E07A2F", r: "#8E1F2F", u: "#6B4A3A", b: "#2B160F" };

// On the move at once, never in a rush, and a long gentle stop
const glide = (q: number) => 1 - (1 - q ** 1.35) ** 2;

// Returns draw(seconds). Every bit follows one unbroken spiral, from beyond the edge of the screen to its own place in
// `box`, all home by `end`. One canvas, because thousands of moving elements would drop frames.
export function paperBits(canvas: HTMLCanvasElement, box: DOMRect, end: number) {
  const { random, hypot, atan2, cos, sin, PI } = Math;
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  const rows = shape
    .trim()
    .split("\n")
    .map((row) => row.replace(/(\d+)(\D)/g, (_, count, ink) => ink.repeat(+count)));
  const cell = box.width / rows[0].length;
  const [midX, midY] = [box.x + box.width / 2, box.y + box.height / 2];
  const edge = hypot(width, height) / 2;

  const cut = (step: number) =>
    Object.entries(paper).map(([ink, color]) => {
      const bits = [];
      for (let r = 0; r < rows.length; r += step) {
        for (let c = 0; c < rows[r].length; c += step) {
          if (rows[r][c] !== ink) continue;
          const [x, y] = [(c + step / 2) * cell - box.width / 2, (r + step / 2) * cell - box.height / 2];
          const wait = random() * 0.4;
          bits.push({
            radius: hypot(x, y),
            angle: atan2(y, x),
            far: edge * (0.75 + 0.6 * random()),
            sweep: 1.3 + 0.9 * random(),
            sway: random() * 2 * PI,
            grow: random() - 0.35,
            wait,
            length: (end - wait) * (0.86 + 0.14 * random()),
          });
        }
      }
      return { color, bits };
    });

  const pen = canvas.getContext("2d")!;
  const draw = (time: number, step: number, piles: ReturnType<typeof cut>) => {
    pen.clearRect(0, 0, width, height);
    for (const { color, bits } of piles) {
      pen.fillStyle = color;
      for (const bit of bits) {
        const left = 1 - glide(Math.min(1, Math.max(0, (time - bit.wait) / bit.length)));
        const angle = bit.angle - bit.sweep * left;
        const radius = bit.radius + bit.far * left;
        const drift = bit.sway + time * 1.2;
        const size = cell * step * (1.04 + bit.grow * left);
        pen.fillRect(
          midX + cos(angle) * radius + cos(drift) * 14 * left - size / 2,
          midY + sin(angle) * radius + sin(drift) * 14 * left - size / 2,
          size,
          size,
        );
      }
    }
  };
  const size = (scale: number) => {
    canvas.width = width * scale;
    canvas.height = height * scale;
    pen.scale(scale, scale);
  };

  // A quarter of the bits on phones, and on a computer that needs too much of a frame for all of them.
  if (width >= 640 && (navigator.hardwareConcurrency ?? 8) > 4) {
    const piles = cut(1);
    size(Math.min(devicePixelRatio, 2));
    draw(0, 1, piles); // the first time is slower than all that follow
    const from = performance.now();
    draw(0, 1, piles);
    if (performance.now() - from < 4) return (time: number) => draw(time, 1, piles);
  }
  const piles = cut(2);
  size(Math.min(devicePixelRatio, width < 640 ? 2 : 1.5));
  return (time: number) => draw(time, 2, piles);
}
