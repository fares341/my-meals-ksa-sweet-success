import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export const prefersMotion = () =>
  typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches;

export const scrollToId = (id: string) => {
  const target = document.getElementById(id);
  // Checkout and result pages share the header but not the sections.
  if (!target) window.location.assign(`/#${id}`);
  else target.scrollIntoView({ behavior: prefersMotion() ? "smooth" : "auto", block: "start" });
};

/**
 * Lifts every [data-rise] element inside the returned ref into place once, as it
 * scrolls into view. Without JavaScript, or with reduced motion, content just shows.
 */
export function useRise<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils
          .toArray<HTMLElement>("[data-rise]", ref.current)
          .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
        if (!items.length) return;
        gsap.set(items, { y: 36, opacity: 0 });
        ScrollTrigger.batch(items, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }),
        });
      });
    },
    { scope: ref },
  );
  return ref;
}

export { gsap, ScrollTrigger, useGSAP };
