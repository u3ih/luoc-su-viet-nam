"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fold } from "@/core/content/era-id";
import { Icon, Link, SearchField } from "@/core/ui";
import type { Lang, SearchIndex } from "../types";
import { useProgress } from "./hooks/useProgress";
import { href, RESUME_HASH, uiText } from "./i18n";
import { ReadBadge } from "./ReadProgress";
import css from "./SearchDialog.module.scss";

const LIMIT = 20;
const RECENT = 4;

type Row = SearchIndex["chapters"][number] & { f: { title: string; year: string; persons: { name: string; key: string }[]; province: string; rest: string } };

const cache: Partial<Record<Lang, Promise<Row[]>>> = {};
function loadRows(lang: Lang) {
  return (cache[lang] ??= fetch(href.searchIndex(lang))
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<SearchIndex>;
    })
    .then(({ persons, chapters }) => {
      const people = persons.map((names) => ({ name: names[0], key: fold(names.join(" | ")) }));
      return chapters.map((c) => ({
        ...c,
        f: { title: fold(c.title), year: fold(c.year), persons: c.persons.map((i) => people[i]), province: fold(c.province ?? ""), rest: fold(`${c.era} ${c.teaser}`) },
      }));
    })
    .catch((err) => {
      delete cache[lang];
      throw err;
    }));
}

/** Khớp ở đầu một từ: gõ "an" ra "An Dương Vương", không ra "Thanh Hoá". */
const at = (text: string, q: string) => text.startsWith(q) || text.includes(` ${q}`) || text.includes(`(${q}`);

/** Điểm khớp (0 = không khớp) và nhân vật đã khớp để ghi chú dưới tên chương. */
function match({ f }: Row, q: string, words: string[]): { score: number; person?: string } {
  if (f.title.startsWith(q)) return { score: 6 };
  if (at(f.title, q)) return { score: 5 };
  if (f.year.includes(q)) return { score: 4 };
  const person = f.persons.find((p) => at(p.key, q));
  // tên có trong tên chương hay lời giới thiệu thì là nhân vật chính, xếp trước chương chỉ nhắc tới
  if (person) return { score: person.key.split(" | ").some((n) => at(f.title, n) || at(f.rest, n)) ? 3.5 : 3, person: person.name };
  if (at(f.province, q)) return { score: 2 };
  const all = `${f.title} ${f.year} ${f.persons.map((p) => p.key).join(" ")} ${f.province} ${f.rest}`;
  return { score: words.every((w) => at(all, w)) ? 1 : 0 };
}

type Props = { lang: Lang; onClose: () => void; onGo: (href: string) => void };

/** Hộp tìm nhanh mọi chương theo tên, năm, nhân vật, tỉnh thành. Chưa gõ gì thì hiện các chương đang xem dở. */
export default function SearchDialog({ lang, onClose, onGo }: Props) {
  const t = uiText(lang);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const progress = useProgress();

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    let alive = true;
    loadRows(lang).then(
      (r) => alive && setRows(r),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
      el?.close();
    };
  }, [lang]);

  const q = fold(query.trim().replace(/\s+/g, " "));
  const found = useMemo(() => {
    if (!rows || !q) return [];
    const words = q.split(" ");
    return rows
      .map((row) => ({ row, ...match(row, q, words) }))
      .filter((r) => r.score)
      .sort((a, b) => b.score - a.score);
  }, [rows, q]);
  const recent = useMemo(
    () =>
      (rows ?? [])
        .filter((r) => progress[r.slug] && !progress[r.slug].done)
        .sort((a, b) => progress[b.slug].at - progress[a.slug].at)
        .slice(0, RECENT)
        .map((row) => ({ row, person: undefined })),
    [rows, progress],
  );
  const items = q ? found.slice(0, LIMIT) : recent;
  const to = (slug: string) => `${href.chapter(slug, lang)}${progress[slug] && !progress[slug].done ? RESUME_HASH : ""}`;

  const move = (i: number) => {
    setCursor(i);
    list.current?.children[i]?.scrollIntoView({ block: "nearest" });
  };

  const status = failed ? t.findFail : !rows ? t.loading : !q ? (recent.length ? t.findRecent : t.findIdle) : found.length ? t.findCount(found.length, items.length) : t.findNone;

  return (
    <dialog
      ref={dialog}
      className={css.dialog}
      aria-label={t.findAll}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        // phím mũi tên, cách… không lọt xuống trang chương phía sau
        e.stopPropagation();
        if (e.nativeEvent.isComposing) return;
        // ô type="search" nuốt Esc lần đầu để xoá chữ
        if (e.key === "Escape") {
          e.preventDefault();
          return onClose();
        }
        if (!items.length) return;
        if (e.key === "ArrowDown") move((cursor + 1) % items.length);
        else if (e.key === "ArrowUp") move((cursor - 1 + items.length) % items.length);
        else if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") onGo(to(items[cursor].row.slug));
        else return;
        e.preventDefault();
      }}
    >
      <div className={css.panel}>
        <div className={css.head}>
          <SearchField
            className={css.field}
            label={t.findAll}
            placeholder={t.findPh}
            value={query}
            onChange={(v) => {
              setQuery(v);
              setCursor(0);
              list.current?.scrollTo(0, 0);
            }}
            inputProps={{
              role: "combobox",
              "aria-expanded": items.length > 0,
              "aria-controls": `${id}-list`,
              "aria-activedescendant": items.length ? `${id}-${cursor}` : undefined,
              autoComplete: "off",
              enterKeyHint: "go",
            }}
          />
          <button type="button" className={css.close} onClick={onClose} aria-label={t.close}>
            <Icon name="close" size={16} />
          </button>
        </div>
        <p className={css.status} role="status">
          {status}
        </p>
        <div className={css.list} id={`${id}-list`} role="listbox" aria-label={t.chapters} ref={list} hidden={!items.length}>
          {items.map(({ row, person }, i) => (
            <Link
              key={row.slug}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === cursor}
              tabIndex={-1}
              className={css.item}
              href={to(row.slug)}
              iris={false}
              onPointerMove={() => i !== cursor && setCursor(i)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onGo(to(row.slug));
              }}
            >
              <span className={css.year}>{row.year}</span>
              <span className={css.title}>{row.title}</span>
              <span className={css.meta}>{[person, row.province ?? row.era].filter(Boolean).join(" · ")}</span>
              <ReadBadge slug={row.slug} lang={lang} className={css.badge} />
            </Link>
          ))}
        </div>
      </div>
    </dialog>
  );
}
