"use client";

import { useRef } from "react";
import { Button, DongSonDrum, Icon, Kicker, Seal } from "@/core/ui";
import type { Beat, ChapterText, Lang } from "../types";
import { gsap, SplitText, useGSAP } from "./gsap";
import css from "./Hero.module.scss";
import { uiText } from "./i18n";

type Props = {
  lang: Lang;
  chapter: ChapterText;
  beat: Beat;
  sectionRef: (el: HTMLElement | null) => void;
  play: boolean;
  loading: boolean;
  onStart: () => void;
  /** Lần trước xem dở: tên phân cảnh và hàm nhảy tới đó. */
  resume?: { label: string; go: () => void };
};

/** Phân cảnh mở đầu chương: tiêu đề lớn, năm, con dấu, mặt trống đồng xoay chậm phía sau. */
export default function Hero({ lang, chapter, beat, sectionRef, play, loading, onStart, resume }: Props) {
  const t = uiText(lang);
  const ref = useRef<HTMLElement | null>(null);
  const drum = chapter.heroDrum !== false;

  useGSAP(
    () => {
      if (!play) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".hero__title-text", { type: "words", mask: "words", wordsClass: "sw" });
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(".hero .kicker", { y: 12, opacity: 0, duration: 0.8 })
          .from(split.words, { yPercent: 100, duration: 1.2, stagger: 0.06 }, 0.1)
          .from(".hero__year", { opacity: 0, duration: 1.2 }, 0.5)
          .from(".hero .seal", { scale: 1.15, opacity: 0, duration: 0.8 }, 0.8)
          .from(".hero__lead, .hero__scroll", { y: 16, opacity: 0, stagger: 0.12, duration: 1 }, 0.9);
        if (drum) gsap.from(".hero__drum", { opacity: 0, scale: 0.8, duration: 2.4, ease: "expo.out" });
      });
      // trống mờ dần và trôi lên khi cuộn qua
      if (drum) gsap.to(".hero__drum", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: ref, dependencies: [play, drum] },
  );

  return (
    <section
      ref={(el) => {
        ref.current = el;
        sectionRef(el);
      }}
      className="beat beat--hero hero"
      data-beat={beat.id}
    >
      {drum && <DongSonDrum className="hero__drum" />}
      <div className="hero__content" style={{ visibility: play ? "visible" : "hidden" }}>
        <Kicker>{beat.kicker}</Kicker>
        <h1 className="hero__title">
          <span className="hero__title-text">{chapter.title}</span>
          <span className="hero__year">{chapter.year}</span>
          <Seal lines={chapter.seal ?? [chapter.title.split(" ")[0], chapter.year]} />
        </h1>
        <p className="hero__lead">{chapter.lead}</p>
        <div className={css.actions}>
          <button type="button" className="hero__scroll" onClick={onStart} disabled={loading}>
            {loading ? t.building : t.start}
            <span className="hero__line" />
            {!loading && <span className="hero__keys">{t.startKeys}</span>}
          </button>
          {resume && !loading && (
            <Button variant="quiet" onClick={resume.go}>
              <Icon name="play" size={12} /> {t.resumeAt(resume.label)}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
