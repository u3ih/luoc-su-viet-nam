// Dựng ảnh chia sẻ (Open Graph) của mỗi chương thành file tĩnh public/anh/<slug>.png — chạy tự động trước build.
// Phải là file tĩnh, không phải route: route dựng sẵn nằm trong ISR cache của Vercel, bot quét ảnh tốn ISR Reads.
//
//   pnpm og              # dựng ảnh còn thiếu hoặc đã cũ
//   pnpm og co-loa       # dựng lại vài chương

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/og.js";
import { createElement } from "react";
import { parseStory } from "../src/core/content/parse.ts";
import { site } from "../src/site.config.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONTENT = join(ROOT, "content");
const OUT = join(ROOT, "public", "anh");

// Satori không đọc biến CSS nên màu chép từ token trong globals.css: then, canh-gian, vang, vang-nhat, giay, giay-mo, son.
const C = { then: "#120b08", canhGian: "#4a2414", vang: "#d4a24c", vangNhat: "#e8c47e", giay: "#f1e6d2", giayMo: "#c9b9a0", son: "#b8322a" };

const font = (f) => readFileSync(join(ROOT, "src/app/fonts/og", f));
const fonts = [
  { name: "Be Vietnam Pro", data: font("BeVietnamPro-Regular.ttf"), weight: 400, style: "normal" },
  { name: "Be Vietnam Pro", data: font("BeVietnamPro-SemiBold.ttf"), weight: 600, style: "normal" },
  { name: "LSVN Display", data: font("lsvn-display-800.ttf"), weight: 800, style: "normal" },
];

const box = (style, ...children) => createElement("div", { style: { display: "flex", ...style } }, ...children);

function card(c) {
  const seal = c.seal ?? [c.title.split(" ")[0], c.year];
  return box(
    { width: "100%", height: "100%", background: `radial-gradient(circle at 78% 30%, ${C.canhGian}, ${C.then} 62%)`, color: C.giay, padding: "64px 72px", fontFamily: "Be Vietnam Pro" },
    box(
      { flexDirection: "column", flex: 1, justifyContent: "space-between" },
      box(
        { flexDirection: "column" },
        box({ fontSize: 24, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", color: C.vang }, `${c.era} · ${c.year}`),
        box({ marginTop: 22, fontFamily: "LSVN Display", fontSize: c.title.length > 22 ? 76 : 104, lineHeight: 1.02, color: C.vangNhat, maxWidth: 880 }, c.title),
        box({ marginTop: 28, fontSize: 30, lineHeight: 1.4, color: C.giayMo, maxWidth: 860 }, c.teaser),
      ),
      box({ alignItems: "center", gap: 18 }, box({ width: 56, height: 2, background: C.vang }), box({ fontSize: 26, fontWeight: 600, letterSpacing: 2 }, site.name)),
    ),
    box(
      { flexDirection: "column", alignItems: "center", justifyContent: "center", alignSelf: "flex-start", marginTop: 8, padding: "14px 16px", border: `4px solid ${C.son}`, color: C.son, fontFamily: "LSVN Display", fontSize: 34, lineHeight: 1.1 },
      ...seal.map((s) => box({}, s)),
    ),
  );
}

const all = readdirSync(CONTENT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("."))
  .map((d) => d.name);
const only = process.argv.slice(2);
const unknown = only.filter((s) => !all.includes(s));
if (unknown.length) {
  console.error(`✗ không có chương: ${unknown.join(", ")}`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (!all.includes(f.replace(/\.png$/, ""))) rmSync(join(OUT, f));

const self = statSync(fileURLToPath(import.meta.url)).mtimeMs;
let made = 0;
for (const slug of only.length ? only : all) {
  const story = join(CONTENT, slug, "story.md");
  const out = join(OUT, `${slug}.png`);
  if (!only.length && existsSync(out) && statSync(out).mtimeMs > Math.max(self, statSync(story).mtimeMs)) continue;
  const text = parseStory(readFileSync(story, "utf8"), `content/${slug}/story.md`, "vi");
  const image = new ImageResponse(card(text), { width: 1200, height: 630, fonts });
  writeFileSync(out, Buffer.from(await image.arrayBuffer()));
  made++;
}
console.log(`✓ ảnh chia sẻ: dựng ${made}, giữ ${(only.length || all.length) - made}`);
