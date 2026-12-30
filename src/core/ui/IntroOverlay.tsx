"use client";

import { useEffect, useRef, useState } from "react";
import { DongSonDrum, Kicker, Link } from "@/core/ui";
import type { Lang } from "../types";
import { gsap, useGSAP } from "./gsap";
import { uiText } from "./i18n";
import css from "./IntroOverlay.module.scss";

/** Dựng cảnh quá lâu (mạng chậm, máy yếu) thì mời đọc bản chữ. */
const PATIENCE = 5000;

type Props = { ready: boolean; label: string; title: string; textUrl: string; onDone: () => void; lang: Lang };

/**
 * Màn mở đầu: trống đồng xoay chậm trong lúc dựng cảnh, rồi "mở màn" bằng
 * vòng tròn loang ra từ tâm trống. Gọi onDone khi màn đã mở.
 */
export default function IntroOverlay({ ready, label, title, textUrl, onDone, lang }: Props) {
  const t = uiText(lang);
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setSlow(true), PATIENCE);
    return () => clearTimeout(timer);
  }, [ready]);

  useGSAP(
    () => {
      gsap.from(".intro__drum", { scale: 0.6, opacity: 0, duration: 1.6, ease: "expo.out" });
      gsap.from(".intro__text > *", { y: 16, opacity: 0, stagger: 0.12, delay: 0.3 });
    },
    { scope: ref },
  );

  useGSAP(
    () => {
      if (!ready) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tl = gsap.timeline({
        delay: 0.4,
        onComplete: () => {
          setGone(true);
          onDone();
        },
      });
      if (reduced) tl.to(ref.current, { opacity: 0, duration: 0.4 });
      else
        tl.to(".intro__text", { opacity: 0, y: -10, duration: 0.5 })
          .to(".intro__drum", { scale: 2.6, opacity: 0, duration: 1.6, ease: "power2.in" }, "<")
          .fromTo(ref.current, { clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)", duration: 1.3, ease: "power3.inOut" }, "-=0.9");
    },
    { scope: ref, dependencies: [ready] },
  );

  if (gone) return null;
  return (
    <div ref={ref} className="intro" role="status" aria-live="polite">
      <DongSonDrum className="intro__drum" />
      <div className="intro__text">
        <Kicker>{label}</Kicker>
        <p className="intro__title">{title}</p>
        <p className="intro__hint">{ready ? t.open : t.building}</p>
        {slow && !ready && (
          <Link className={css.read} href={textUrl}>
            {t.slowRead} →
          </Link>
        )}
      </div>
    </div>
  );
}
