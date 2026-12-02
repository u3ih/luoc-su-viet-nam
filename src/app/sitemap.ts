import { statSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { listChapters, listTranslated } from "@/core/content/load";
import { ogImage } from "@/core/content/seo";
import { site } from "@/site.config";

// /sitemap.xml — nộp lên Google Search Console. Ngày sửa lấy theo file nội dung lúc build.
const modified = (file: string) => {
  try {
    return statSync(join(process.cwd(), "content", file)).mtime;
  } catch {
    return new Date();
  }
};

export default function sitemap(): MetadataRoute.Sitemap {
  const chapters = listChapters().filter((c) => c.status === "ready");
  const en = new Set(listTranslated("en").map((c) => c.slug));
  const pair = (vi: string, enPath: string) => ({ alternates: { languages: { vi: `${site.url}${vi}`, en: `${site.url}${enPath}` } } });
  return [
    { url: site.url, lastModified: modified("lo-trinh.md"), changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/lo-trinh`, lastModified: modified("lo-trinh.md"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/phuong-phap`, lastModified: modified("phuong-phap.md"), changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/en`, lastModified: modified("lo-trinh.md"), changeFrequency: "weekly", priority: 0.7, ...pair("/", "/en") },
    { url: `${site.url}/en/roadmap`, lastModified: modified("lo-trinh.en.md"), changeFrequency: "weekly", priority: 0.6, ...pair("/lo-trinh", "/en/roadmap") },
    ...chapters.map((c) => ({
      url: `${site.url}/chuong/${c.slug}`,
      lastModified: modified(`${c.dir}/story.md`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [`${site.url}${ogImage(c.slug)}`],
      ...(en.has(c.slug) && pair(`/chuong/${c.slug}`, `/en/chapter/${c.slug}`)),
    })),
    ...chapters
      .filter((c) => en.has(c.slug))
      .map((c) => ({
        url: `${site.url}/en/chapter/${c.slug}`,
        lastModified: modified(`${c.dir}/story.en.md`),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        images: [`${site.url}${ogImage(c.slug)}`],
        ...pair(`/chuong/${c.slug}`, `/en/chapter/${c.slug}`),
      })),
  ];
}
