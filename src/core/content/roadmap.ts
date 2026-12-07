import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marked, type Tokens } from "marked";
import { registry } from "@content/registry.generated";
import type { Lang } from "../types";
import { slugify } from "./era-id";
import { ContentError } from "./parse";

// Đọc content/lo-trinh.md — danh sách sự kiện lịch sử theo thời gian, làm "bản đồ" cho các chương sẽ viết.
//
//   ## Tên thời kỳ
//   Một đoạn giới thiệu ngắn (không bắt buộc).
//   - **938** · Chiến thắng Bạch Đằng — Mô tả một câu. <!-- sort: 938 | chuong: bach-dang-938 -->
//
// `sort` (bắt buộc): năm để xếp thứ tự, âm = TCN. `chuong` (tuỳ chọn): slug chương đã viết về sự kiện này.
// `truyen-thuyet` (tuỳ chọn, không cần giá trị): đánh dấu đây là truyền thuyết.
// `noi`, `toa-do` (tuỳ chọn): địa danh và "vĩ độ, kinh độ" để cắm mốc trên bản đồ.
// `ten-xua` (tuỳ chọn): tên gọi xưa. `truoc-2025` (tuỳ chọn): địa chỉ trước sắp xếp hành chính 01/7/2025.
// `nguon` (BẮT BUỘC): các đường link nguồn đọc đầy đủ, cách nhau bằng dấu cách (chỉ nhận http/https).
// `nay` (tự sinh bởi scripts/geo-dia-chi.py từ toạ độ): địa chỉ hiện nay — đừng sửa tay, chạy lại script.

export type RoadmapEvent = {
  year: string;
  title: string;
  text: string;
  sortYear: number;
  slug?: string;
  legend: boolean;
  /** Địa danh gắn với sự kiện. */
  place?: string;
  /** Tên gọi xưa trong sử sách (Phong Khê, Tống Bình…). */
  ancient?: string;
  /** Địa chỉ hành chính trước sắp xếp 01/7/2025 (cấp huyện, xã cũ). */
  before2025?: string;
  /** Địa chỉ hành chính hiện nay (xã/phường, tỉnh/thành) — sinh tự động từ ranh giới OpenStreetMap. */
  now?: string;
  /** [vĩ độ, kinh độ] để cắm mốc trên bản đồ. */
  latLon?: [number, number];
  /** Link nguồn để người xem đọc bản đầy đủ. */
  sources: string[];
  /** `sort`, thêm `#n` nếu nhiều sự kiện trùng năm — khoá ghép bản dịch lo-trinh.<lang>.md. */
  key: string;
};
export type RoadmapEra = { id: string; title: string; intro: string; events: RoadmapEvent[] };

const FILE = "content/lo-trinh.md";

const plain = (md: string) =>
  md
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/\s+/g, " ")
    .trim();

const EVENT = /^\*\*(.+?)\*\*\s*·\s*(.+?)(?:\s+—\s+([\s\S]+))?$/;

function parseEvent(raw: string): Omit<RoadmapEvent, "key"> {
  const meta: Record<string, string> = {};
  const comment = raw.match(/<!--([\s\S]*?)-->/)?.[1] ?? "";
  for (const part of comment.split("|")) {
    const [k, ...v] = part.split(":");
    if (k.trim()) meta[k.trim()] = v.join(":").trim();
  }
  const line = raw.replace(/^\s*[-*]\s+/, "").replace(/<!--[\s\S]*?-->/, "").trim();
  const m = line.match(EVENT);
  if (!m) throw new ContentError(FILE, `dòng sự kiện sai định dạng: "${line.slice(0, 80)}" (cần "- **Năm** · Tên sự kiện — Mô tả")`);
  const sortYear = Number(meta.sort);
  if (!Number.isFinite(sortYear)) throw new ContentError(FILE, `sự kiện "${m[2]}" thiếu <!-- sort: năm -->`);
  const slug = meta.chuong || undefined;
  if (slug && !registry[slug]) throw new ContentError(FILE, `sự kiện "${m[2]}" trỏ tới chương "${slug}" không tồn tại`);
  let latLon: [number, number] | undefined;
  if (meta["toa-do"]) {
    const [lat, lon] = meta["toa-do"].split(",").map(Number);
    if (!(lat > 0 && lat < 30 && lon > 95 && lon < 120)) throw new ContentError(FILE, `sự kiện "${m[2]}": toa-do "${meta["toa-do"]}" sai (cần "vĩ độ, kinh độ")`);
    latLon = [lat, lon];
  }
  const sources = (meta.nguon ?? "").split(/\s+/).filter(Boolean);
  if (!sources.length) throw new ContentError(FILE, `sự kiện "${m[2]}" thiếu nguon: (mỗi sự kiện phải có 1–3 link nguồn, xem quy tắc trong AGENTS.md)`);
  for (const u of sources) if (!/^https?:\/\/\S+$/.test(u)) throw new ContentError(FILE, `sự kiện "${m[2]}": nguon "${u}" không phải link http(s)`);
  return { sources, year: plain(m[1]), title: plain(m[2]), text: plain(m[3] ?? ""), sortYear, slug, legend: "truyen-thuyet" in meta, place: meta.noi || undefined, latLon, ancient: meta["ten-xua"] || undefined, before2025: meta["truoc-2025"] || undefined, now: meta.nay || undefined };
}

const cache = new Map<Lang, RoadmapEra[]>();

function loadVi(): RoadmapEra[] {
  const tokens = marked.lexer(readFileSync(join(process.cwd(), FILE), "utf8"));
  const eras: RoadmapEra[] = [];
  const seen = new Map<number, number>();
  let era: RoadmapEra | null = null;
  for (const tok of tokens) {
    if (tok.type === "heading" && tok.depth === 2) {
      const title = plain(tok.text);
      eras.push((era = { id: slugify(title), title, intro: "", events: [] }));
    } else if (era && tok.type === "paragraph" && !era.events.length) era.intro = plain(tok.text);
    else if (era && tok.type === "list")
      for (const it of (tok as Tokens.List).items) {
        const ev = parseEvent(it.raw);
        const n = (seen.get(ev.sortYear) ?? 0) + 1;
        seen.set(ev.sortYear, n);
        era.events.push({ ...ev, key: n > 1 ? `${ev.sortYear}#${n}` : String(ev.sortYear) });
      }
  }
  // trong mỗi thời kỳ, sự kiện xếp theo thời gian — người viết chèn vào chỗ nào cũng được
  for (const e of eras) e.events.sort((a, b) => a.sortYear - b.sortYear);
  return eras;
}

/**
 * Bản dịch content/lo-trinh.<lang>.md chỉ chứa chữ: thời kỳ khớp theo `<!-- id: … -->`, sự kiện theo `<!-- sort: … | n: … -->`.
 * Toạ độ, địa danh, nguồn, chương lấy từ bản tiếng Việt; chỗ nào chưa dịch thì giữ chữ tiếng Việt.
 */
function translate(vi: RoadmapEra[], lang: Exclude<Lang, "vi">): RoadmapEra[] {
  const file = join(process.cwd(), "content", `lo-trinh.${lang}.md`);
  if (!existsSync(file)) return vi;
  const eras = new Map<string, { title: string; intro: string }>();
  const events = new Map<string, { year: string; title: string; text: string }>();
  let era: { title: string; intro: string } | null = null;
  for (const tok of marked.lexer(readFileSync(file, "utf8"))) {
    if (tok.type === "heading" && tok.depth === 2) era = { title: plain(tok.text), intro: "" };
    else if (era && tok.type === "html") {
      const id = tok.raw.match(/id:\s*([a-z0-9-]+)/)?.[1];
      if (id) eras.set(id, era);
    } else if (era && tok.type === "paragraph" && !era.intro) era.intro = plain(tok.text);
    else if (tok.type === "list")
      for (const it of (tok as Tokens.List).items) {
        const meta = it.raw.match(/<!--\s*sort:\s*([-0-9.]+)(?:\s*\|\s*n:\s*(\d+))?\s*-->/);
        const m = it.raw.replace(/^\s*[-*]\s+/, "").replace(/<!--[\s\S]*?-->/, "").trim().match(EVENT);
        if (!meta || !m) throw new ContentError(`content/lo-trinh.${lang}.md`, `dòng sai định dạng: "${it.raw.slice(0, 80)}"`);
        const key = meta[2] && meta[2] !== "1" ? `${Number(meta[1])}#${meta[2]}` : String(Number(meta[1]));
        events.set(key, { year: plain(m[1]), title: plain(m[2]), text: plain(m[3] ?? "") });
      }
  }
  return vi.map((e) => ({ ...e, ...eras.get(e.id), id: e.id, events: e.events.map((ev) => ({ ...ev, ...events.get(ev.key) })) }));
}

export function loadRoadmap(lang: Lang = "vi"): RoadmapEra[] {
  const hit = cache.get(lang);
  if (hit && process.env.NODE_ENV === "production") return hit;
  const vi = lang === "vi" ? loadVi() : loadRoadmap("vi");
  const out = lang === "vi" ? vi : translate(vi, lang);
  cache.set(lang, out);
  return out;
}

/** Sự kiện chỉ dẫn nguồn Wikipedia — cần bổ sung nguồn chính thống (AGENTS.md mục 4.8). */
export const wikiOnly = (ev: RoadmapEvent) => ev.sources.every((u) => /(^|\.)wikipedia\.org\//.test(new URL(u).hostname + "/"));
