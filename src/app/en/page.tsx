import type { Metadata } from "next";
import { groupChaptersByEra } from "@/core/content/eras";
import { loadJourneys } from "@/core/content/journeys";
import { listTranslated } from "@/core/content/load";
import { loadRoadmap } from "@/core/content/roadmap";
import { Button, DongSonBand, Icon, Kicker, Link, SectionHead } from "@/core/ui";
import { ContinueButton, ReadSummary } from "@/core/ui/ReadProgress";
import SmoothScroll from "@/core/ui/SmoothScroll";
import TopBar from "@/core/ui/TopBar";
import { href } from "@/core/ui/i18n";
import { site } from "@/site.config";
import ChapterBrowser from "../ChapterBrowser";
import HomeDrum from "../HomeDrum";
import Journeys from "../Journeys";
import css from "../page.module.scss";

export const metadata: Metadata = {
  title: { absolute: "A Brief History of Vietnam — interactive 3D stories" },
  description: "Vietnamese history told through interactive 3D scenes, from prehistory to the present. A community, open-source project.",
  alternates: { canonical: "/en", languages: { vi: "/", en: "/en" } },
  openGraph: { locale: "en_US", url: "/en", title: "A Brief History of Vietnam", images: ["/og/lsvn.jpg"] },
};

export default function EnglishHome() {
  const chapters = listTranslated("en");
  const events = loadRoadmap("en").flatMap((e) => e.events);
  const eras = groupChaptersByEra(chapters, "en").map((g) => ({
    id: g.id,
    title: g.title,
    intro: g.intro,
    events: g.events,
    cards: g.chapters.map((c) => ({ slug: c.slug, title: c.title, year: c.year, era: c.era, teaser: c.teaser, seal: c.seal ?? [c.title.split(" ")[0], c.year], textUrl: href.text(c.slug, "en") })),
  }));
  const journeys = loadJourneys("en");
  return (
    <div className={css.home} lang="en">
      <SmoothScroll />
      <TopBar scrolls lang="en" />
      <header className={css.hero}>
        <HomeDrum />
        <div className={css.heroText}>
          <Kicker>Community project&nbsp;· Open source</Kicker>
          <h1 className={css.title}>
            A Brief History
            <br />
            of Vietnam
          </h1>
          <p className={css.lead}>
            Learn Vietnamese history through interactive 3D stories. Each chapter is a battle, a decision or a turning point, told with images, sound and your own hands.
          </p>
          <div className={css.cta}>
            <ContinueButton chapters={chapters.map((c) => ({ slug: c.slug, title: c.title }))} lang="en" />
            <Button href={href.roadmap("en")}>
              <Icon name="map" /> Map & roadmap
            </Button>
          </div>
          <p className={css.stats}>
            <span>
              <b>{chapters.length}</b> chapters
            </span>
            <span>
              <b>{events.length}</b> sourced events
            </span>
            <Link href="/" hrefLang="vi" lang="vi">
              Tiếng Việt
            </Link>
          </p>
        </div>
        <Link className={css.down} href={journeys.length ? "#journeys" : "#chapters"}>
          <span>Explore</span>
          <Icon name="down" size={16} />
        </Link>
      </header>

      {journeys.length > 0 && (
        <section className={css.section} id="journeys">
          <div className={css.inner}>
            <SectionHead kicker="Where to start" title="Suggested journeys" lead="Chapters linked by a theme: finish one and the next one follows." />
            <Journeys journeys={journeys} lang="en" />
          </div>
        </section>
      )}

      <section className={css.section} id="chapters">
        <div className={css.inner}>
          <SectionHead
            kicker="Library"
            title="Chapters"
            lead="Grouped by period, from prehistory to the present. Watch each chapter as a 3D scene or read the text version."
            action={
              <Button variant="quiet" href={href.roadmap("en")}>
                See them on the map <Icon name="arrow" size={14} />
              </Button>
            }
          />
          <p className={css.footNote}>
            Translations are AI-assisted and have not yet been reviewed; the Vietnamese text is authoritative. If something reads wrong, please{" "}
            <Link href={`${site.repo}/issues/new?template=bao-sai-su-lieu.yml`}>tell us on GitHub</Link>.
          </p>
          <ReadSummary slugs={chapters.map((c) => c.slug)} lang="en" />
          <ChapterBrowser eras={eras} lang="en" />
        </div>
      </section>

      <footer className={css.footer}>
        <div className={css.inner}>
          <DongSonBand className={css.footBand} />
          <div className={css.footGrid}>
            <div>
              <p className={css.footBrand}>A Brief History of Vietnam</p>
              <p className={css.footNote}>Learn history through interactive 3D stories. An open, non-profit project written by its community.</p>
            </div>
            <nav className={css.footNav} aria-label="Footer links">
              <Link href={href.roadmap("en")}>Map & roadmap</Link>
              <Link href={site.repo}>GitHub</Link>
              <Link href="/" hrefLang="vi" lang="vi">
                Tiếng Việt
              </Link>
            </nav>
          </div>
          <p className={css.license}>
            Code <Link href={`${site.repo}/blob/${site.branch}/LICENSE`}>{site.license.code.name}</Link> · Content{" "}
            <Link href={site.license.content.url} rel="license">
              {site.license.content.name}
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
