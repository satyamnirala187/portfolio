import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// The only place plugins are registered: import gsap from here, never from "gsap".
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
