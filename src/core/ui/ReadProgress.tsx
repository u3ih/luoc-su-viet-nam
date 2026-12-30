"use client";

import { Button, Icon } from "@/core/ui";
import { clearProgress, ratio } from "../story/progress";
import type { Lang } from "../types";
import { href, RESUME_HASH, uiText } from "./i18n";
import { useProgress } from "./hooks/useProgress";
import css from "./ReadProgress.module.scss";

/** Nhãn tiến độ của một chương: "Đã xem" / "Đang xem · 40%" kèm vạch tiến độ. Chưa xem thì không hiện gì. */
export function ReadBadge({ slug, className, lang = "vi" }: { slug: string; className?: string; lang?: Lang }) {
  const t = uiText(lang);
  const p = useProgress()[slug];
  if (!p) return null;
  const pct = Math.round(ratio(p) * 100);
  return (
    <span className={`${css.badge} ${p.done ? css.done : ""} ${className ?? ""}`} style={{ "--p": `${pct}%` } as React.CSSProperties}>
      {p.done ? t.readDone : t.reading(pct)}
    </span>
  );
}

/** Tổng kết: đã xem hết bao nhiêu chương trên tổng số. */
export function ReadSummary({ slugs, lang = "vi" }: { slugs: string[]; lang?: Lang }) {
  const t = uiText(lang);
  const all = useProgress();
  const done = slugs.filter((s) => all[s]?.done).length;
  const started = slugs.filter((s) => all[s] && !all[s].done).length;
  if (!done && !started) return null;
  return (
    <p className={css.summary}>
      <span className={css.bar} style={{ "--p": `${Math.round((done / Math.max(1, slugs.length)) * 100)}%` } as React.CSSProperties} aria-hidden="true" />
      {t.readSummary(done, slugs.length, started)}{" "}
      <button type="button" className={css.reset} onClick={clearProgress}>
        {t.readReset}
      </button>
    </p>
  );
}

/**
 * Nút chính ở đầu trang chủ. Chưa xem gì: "Bắt đầu từ" chương đầu tiên. Đã xem: mở lại chương xem gần nhất nếu còn dở,
 * xem hết rồi thì chương kế tiếp chưa xem. Server và lần hydrate đầu luôn hiện nút "Bắt đầu".
 */
export function ContinueButton({ chapters, className, lang = "vi" }: { chapters: { slug: string; title: string }[]; className?: string; lang?: Lang }) {
  const t = uiText(lang);
  const all = useProgress();
  const recent = chapters
    .map((c, i) => ({ ...c, i, p: all[c.slug] }))
    .filter((c) => c.p)
    .sort((a, b) => b.p!.at - a.p!.at)[0];
  let target = chapters[0];
  let label = t.startFrom;
  let hash = "";
  if (recent && !recent.p!.done) {
    target = recent;
    label = t.resume;
    hash = RESUME_HASH;
  } else if (recent) {
    const next = [...chapters.slice(recent.i + 1), ...chapters.slice(0, recent.i)].find((c) => !all[c.slug]?.done);
    if (next) {
      target = next;
      label = t.nextChapter;
    }
  }
  if (!target) return null;
  return (
    <Button variant="primary" className={className} href={`${href.chapter(target.slug, lang)}${hash}`}>
      <Icon name="play" size={12} /> {label}: {target.title}
    </Button>
  );
}
