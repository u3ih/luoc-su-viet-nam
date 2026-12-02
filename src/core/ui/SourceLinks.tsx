import { Link } from "@/core/ui";
import type { Lang } from "../types";
import { uiText } from "./i18n";

/** Link nguồn đọc đầy đủ của một sự kiện; hiện tên miền cho người xem biết sẽ sang trang nào. */
export default function SourceLinks({ urls, className, lang = "vi" }: { urls: string[]; className?: string; lang?: Lang }) {
  if (!urls.length) return null;
  return (
    <p className={className}>
      <span>{uiText(lang).sourcesLabel}</span>
      {urls.map((u, i) => (
        <span key={u}>
          {i > 0 && " · "}
          <Link href={u}>
            {new URL(u).hostname.replace(/^www\./, "")}
          </Link>
        </span>
      ))}
    </p>
  );
}
