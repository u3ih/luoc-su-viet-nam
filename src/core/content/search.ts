import "server-only";
import type { Lang, SearchIndex } from "../types";
import { listChapters, listTranslated } from "./load";
import { searchFacts } from "./related";

/** Chỉ mục tìm nhanh, dựng thành file JSON tĩnh lúc build (/tim-kiem.json, /en/search.json); trình duyệt chỉ tải khi mở ô tìm. */
export function searchIndex(lang: Lang): SearchIndex {
  const facts = searchFacts();
  const chapters = lang === "vi" ? listChapters().filter((c) => c.status === "ready") : listTranslated(lang);
  return {
    persons: facts.persons,
    chapters: chapters.map((c) => ({ slug: c.slug, title: c.title, year: c.year, era: c.era, teaser: c.teaser, ...facts.of(c.slug) })),
  };
}
