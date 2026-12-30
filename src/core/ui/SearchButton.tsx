"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Chip, useNavigate } from "@/core/ui";
import type { Lang } from "../types";
import { uiText } from "./i18n";

const load = () => import("./SearchDialog");
const SearchDialog = dynamic(load, { ssr: false });

/** Nút tìm trên thanh trên + phím tắt `/`, Ctrl/⌘ K. Hộp tìm và chỉ mục chỉ tải khi cần. */
export default function SearchButton({ lang }: { lang: Lang }) {
  const t = uiText(lang);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable]");
      const slash = e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      const k = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
      if (!slash && !k) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Chip icon="search" ghost onClick={() => setOpen(true)} onPointerEnter={() => void load()} aria-pressed={undefined} aria-haspopup="dialog" title={t.findTitle}>
        {t.find}
      </Chip>
      {open && (
        <SearchDialog
          lang={lang}
          onClose={() => setOpen(false)}
          onGo={(to) => {
            setOpen(false);
            if (new URL(to, window.location.href).pathname !== window.location.pathname) navigate(to);
          }}
        />
      )}
    </>
  );
}
