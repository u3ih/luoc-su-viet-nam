"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/core/ui";
import type { Lang } from "../types";
import { href, uiText } from "./i18n";

type Props = { slug: string; id: string; title: string; lang: Lang; className?: string };

/** Chia sẻ link mở đúng phân cảnh: màn cảm ứng dùng bảng chia sẻ của máy, máy tính thì chép link. */
export default function ShareScene({ slug, id, title, lang, className }: Props) {
  const t = uiText(lang);
  const [result, setResult] = useState<"ok" | "fail" | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2500);
    return () => clearTimeout(timer);
  }, [result]);

  const share = async () => {
    const url = `${window.location.origin}${href.chapter(slug, lang)}#${id}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if ((err as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setResult("ok");
    } catch {
      setResult("fail");
    }
  };

  return (
    <button type="button" className={className} onClick={share} title={t.shareTitle}>
      <Icon name={result === "ok" ? "check" : "share"} size={12} />
      <span role="status">{result === "ok" ? t.shared : result === "fail" ? t.shareFail : t.share}</span>
    </button>
  );
}
