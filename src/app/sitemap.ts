import type { MetadataRoute } from "next";
import { listChapters, listTranslated } from "@/core/content/load";
import { ogImage } from "@/core/content/seo";
import { site } from "@/site.config";

export const dynamic = "force-static";

// /sitemap.xml — nộp lên Google Search Console. Không ghi lastModified: Vercel tải lại repo mỗi lần build nên ngày
// của file luôn là "vừa sửa", khiến bot quét lại mọi trang.
export default function sitemap(): MetadataRoute.Sitemap {
  const chapters = listChapters().filter((c) => c.status === "ready");
  const en = new Set(listTranslated("en").map((c) => c.slug));
  const pair = (vi: string, enPath: string) => ({ alternates: { languages: { vi: `${site.url}${vi}`, en: `${site.url}${enPath}` } } });
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/lo-trinh`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/phuong-phap`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/en`, changeFrequency: "weekly", priority: 0.7, ...pair("/", "/en") },
    { url: `${site.url}/en/roadmap`, changeFrequency: "weekly", priority: 0.6, ...pair("/lo-trinh", "/en/roadmap") },
    ...chapters.map((c) => ({
      url: `${site.url}/chuong/${c.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [`${site.url}${ogImage(c.slug)}`],
      ...(en.has(c.slug) && pair(`/chuong/${c.slug}`, `/en/chapter/${c.slug}`)),
    })),
    ...chapters
      .filter((c) => en.has(c.slug))
      .map((c) => ({
        url: `${site.url}/en/chapter/${c.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        images: [`${site.url}${ogImage(c.slug)}`],
        ...pair(`/chuong/${c.slug}`, `/en/chapter/${c.slug}`),
      })),
  ];
}
