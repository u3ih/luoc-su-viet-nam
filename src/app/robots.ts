import type { MetadataRoute } from "next";
import { site } from "@/site.config";

// Chặn bot gom dữ liệu huấn luyện AI và bot SEO: chúng quét cả nghìn trang, ăn hết hạn mức ISR Reads của Vercel.
// Không chặn bot tìm kiếm (Googlebot, Bingbot) và bot tra cứu cho người hỏi AI (OAI-SearchBot, ChatGPT-User,
// PerplexityBot, Claude-SearchBot…) vì chúng dẫn người đọc về trang.
// Bot nào có User-Agent riêng thì vercel.json chặn hẳn ở CDN — sửa danh sách ở cả hai nơi.
const BLOCKED = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "FacebookBot",
  "meta-externalagent",
  "meta-webindexer", // bot tìm kiếm của Meta AI, ngoại lệ: quét 13.000 lượt/12 giờ (30-12-2026)
  "ImagesiftBot",
  "SemrushBot",
  "MJ12bot",
  "DotBot",
  "DataForSeoBot",
  "BLEXBot",
  // chỉ là tên khai trong robots.txt, không phải User-Agent
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: BLOCKED, disallow: "/" },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
