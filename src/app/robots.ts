import type { MetadataRoute } from "next";
import { site } from "@/site.config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      // Bot tìm kiếm của Meta AI quét 13.000 lượt/12 giờ (30-12-2026). Vẫn cho đọc mọi chương để được dẫn link, chỉ xin
      // quét chậm lại và bỏ trang trùng nội dung. Meta không cam kết theo Crawl-delay.
      { userAgent: "meta-webindexer", allow: "/", disallow: ["/chuong/*/ban-chu", "/en/chapter/*/text", "/*?"], crawlDelay: 10 },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
