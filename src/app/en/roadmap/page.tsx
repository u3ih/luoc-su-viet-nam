import type { Metadata } from "next";
import { listTranslated } from "@/core/content/load";
import { loadRoadmap } from "@/core/content/roadmap";
import { Link, SectionHead } from "@/core/ui";
import { ReadSummary } from "@/core/ui/ReadProgress";
import TopBar from "@/core/ui/TopBar";
import { site } from "@/site.config";
import RoadmapExplorer from "../../lo-trinh/RoadmapExplorer";
import css from "../../lo-trinh/page.module.scss";

const description = "A 3D map of Vietnam and a timeline of historical events, from prehistory and Văn Lang – Âu Lạc to the present. Events with a chapter open straight away.";

export const metadata: Metadata = {
  title: { absolute: "Map & roadmap of Vietnamese history · A Brief History of Vietnam" },
  description,
  alternates: { canonical: "/en/roadmap", languages: { vi: "/lo-trinh", en: "/en/roadmap" } },
  openGraph: { type: "website", locale: "en_US", url: "/en/roadmap", title: "Historical map of Vietnam", description, images: [{ url: "/og/lo-trinh.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: "Historical map of Vietnam", description, images: ["/og/lo-trinh.jpg"] },
};

export default function EnglishRoadmapPage() {
  const eras = loadRoadmap("en");
  const ready = new Set(listTranslated("en").map((c) => c.slug));
  // sự kiện có chương nhưng chương chưa dịch thì coi như chưa có chương ở bản tiếng Anh
  const shown = eras.map((era) => ({ ...era, events: era.events.map((ev) => ({ ...ev, slug: ev.slug && ready.has(ev.slug) ? ev.slug : undefined })) }));
  const total = shown.reduce((n, e) => n + e.events.length, 0);

  return (
    <div className={css.page} lang="en">
      <TopBar scrolls onRoadmap lang="en" />
      <header className={css.head}>
        <SectionHead
          level={1}
          kicker="Roadmap"
          title="Historical map"
          lead={`${total} events from prehistory to the present, in time order and pinned on the map. Tap a marker to see it; events that have a chapter open straight away.`}
        />
        <ReadSummary slugs={[...ready]} lang="en" />
      </header>

      <RoadmapExplorer
        eras={shown}
        lang="en"
        footer={
          <p className={css.foot}>
            Event texts are AI-assisted translations of{" "}
            <Link href={`${site.repo}/blob/${site.branch}/content/lo-trinh.md`}>content/lo-trinh.md</Link>, not yet reviewed; the Vietnamese version is
            authoritative. Place names and addresses are given in Vietnamese. Map data: Natural Earth (public domain, Vietnam point of view) and province and
            commune boundaries after 1 July 2025 from © OpenStreetMap contributors (ODbL). The &ldquo;today&rdquo; address is worked out automatically from
            approximate coordinates and may point to a neighboring commune.
          </p>
        }
      />
    </div>
  );
}
