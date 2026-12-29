import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// The only place plugins are registered: import gsap from here, never from "gsap".
gsap.registerPlugin(Flip, ScrollTrigger);

export { Flip, gsap, ScrollTrigger };
