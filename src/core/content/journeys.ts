import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marked, type Tokens } from "marked";
import type { ChapterLink, JourneyStep, Lang } from "../types";
import { getText, listChapters } from "./load";
import { ContentError } from "./parse";

// Đọc content/hanh-trinh.md — các hành trình xem chọn sẵn (chuỗi chương theo chủ đề). Định dạng ghi ở đầu file đó.

export type Journey = { id: string; title: string; intro: string; steps: ChapterLink[] };

const FILE = "content/hanh-trinh.md";
let cache: Journey[] | null = null;

/** Chương trong bản dịch `lang`: tên, năm theo bản dịch; chưa dịch xong thì không có. */
export function translatedLink(step: ChapterLink, lang: Lang): ChapterLink | null {
  if (lang === "vi") return step;
  const t = getText(step.slug, lang);
  return t?.status === "ready" ? { slug: step.slug, title: t.title, year: t.year } : null;
}

/**
 * Hành trình theo ngôn ngữ: danh sách chương lấy từ hanh-trinh.md, tên và giới thiệu từ hanh-trinh.<lang>.md (khớp theo id).
 * Bản dịch chỉ hiện hành trình mà mọi chương đều đã dịch.
 */
export function loadJourneys(lang: Lang = "vi"): Journey[] {
  const vi = loadVi();
  if (lang === "vi") return vi;
  const file = join(process.cwd(), `content/hanh-trinh.${lang}.md`);
  const names = new Map<string, { title: string; intro: string }>();
  if (existsSync(file)) {
    let cur: { title: string; intro: string } | null = null;
    for (const tok of marked.lexer(readFileSync(file, "utf8"))) {
      if (tok.type === "heading" && tok.depth === 2) cur = { title: tok.text.trim(), intro: "" };
      else if (cur && tok.type === "html") {
        const id = tok.raw.match(/id:\s*([a-z0-9-]+)/)?.[1];
        if (id) names.set(id, cur);
      } else if (cur && tok.type === "paragraph" && !cur.intro) cur.intro = tok.text.trim();
    }
  }
  return vi.flatMap((j) => {
    const name = names.get(j.id);
    const steps = j.steps.map((s) => translatedLink(s, lang));
    return name && steps.every(Boolean) ? [{ ...j, ...name, steps: steps as ChapterLink[] }] : [];
  });
}

function loadVi(): Journey[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const chapters = new Map(listChapters().map((c) => [c.slug, c]));
  const tokens = marked.lexer(readFileSync(join(process.cwd(), FILE), "utf8"));
  const out: Journey[] = [];
  let cur: Journey | null = null;
  for (const tok of tokens) {
    if (tok.type === "heading" && tok.depth === 2) out.push((cur = { id: "", title: tok.text.trim(), intro: "", steps: [] }));
    else if (!cur) continue;
    else if (tok.type === "html") cur.id = tok.raw.match(/id:\s*([a-z0-9-]+)/)?.[1] ?? cur.id;
    else if (tok.type === "paragraph" && !cur.intro) cur.intro = tok.text.trim();
    else if (tok.type === "list")
      for (const it of (tok as Tokens.List).items) {
        const slug = it.text.trim();
        const c = chapters.get(slug);
        if (!c) throw new ContentError(FILE, `hành trình "${cur.title}": không có chương "${slug}"`);
        if (c.status !== "ready") throw new ContentError(FILE, `hành trình "${cur.title}": chương "${slug}" chưa sẵn sàng (draft)`);
        cur.steps.push({ slug, title: c.title, year: c.year });
      }
  }
  const ids = new Set<string>();
  for (const j of out) {
    if (!j.id) throw new ContentError(FILE, `hành trình "${j.title}" thiếu <!-- id: … -->`);
    if (ids.has(j.id)) throw new ContentError(FILE, `trùng id hành trình "${j.id}"`);
    if (j.steps.length < 2) throw new ContentError(FILE, `hành trình "${j.title}" cần ít nhất 2 chương`);
    ids.add(j.id);
  }
  cache = out;
  return out;
}

export function journeysOf(slug: string, lang: Lang = "vi"): JourneyStep[] {
  return loadJourneys(lang).flatMap((j) => {
    const i = j.steps.findIndex((s) => s.slug === slug);
    return i < 0 ? [] : [{ id: j.id, title: j.title, index: i + 1, total: j.steps.length, next: j.steps[i + 1] }];
  });
}
