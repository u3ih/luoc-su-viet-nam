"use client";

import { gsap } from "./gsap";

/** Hiệu ứng vào khung của một phân cảnh. Gọi trong useGSAP để tự dọn. */
export function revealBeat(section: HTMLElement) {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const trigger = { trigger: section, start: "top 62%", end: "bottom 30%", toggleActions: "play none none reverse" } as const;
    const tl = gsap.timeline({ scrollTrigger: trigger, defaults: { ease: "power3.out" } });

    const card = section.querySelector<HTMLElement>(".beat__card");
    const kicker = section.querySelector(".kicker");
    const band = section.querySelector(".band");
    const title = section.querySelector(".beat__title");
    const bodies = section.querySelectorAll(".beat__body");
    const extras = section.querySelectorAll(".beat__extra");

    if (card) tl.from(card, { y: 24, opacity: 0, duration: 1.1 }, 0);
    if (kicker) tl.from(kicker, { opacity: 0, duration: 0.8 }, 0.1);
    if (title) tl.from(title, { y: 14, opacity: 0, duration: 1 }, 0.15);
    if (band) tl.from(band, { scaleX: 0, transformOrigin: "left center", duration: 1.2, ease: "expo.inOut" }, 0.2);
    if (bodies.length) tl.from(bodies, { y: 12, opacity: 0, duration: 1, stagger: 0.12 }, 0.3);
    if (extras.length) tl.from(extras, { y: 12, opacity: 0, duration: 1, stagger: 0.12 }, 0.5);
  });
  return mm;
}
