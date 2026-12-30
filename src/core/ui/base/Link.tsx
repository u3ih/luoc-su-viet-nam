"use client";

import NextLink from "next/link";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { irisClose } from "./iris";

type Props = ComponentProps<typeof NextLink> & { iris?: boolean };

/** Chỉ tải trước trang đích khi người xem rê chuột, chạm hay focus vào link: tải mọi link trong khung nhìn tốn ~250 KB mỗi trang. */
export default function Link({ iris = true, onClick, onPointerEnter, onFocus, href, rel, ...props }: Props) {
  const [intent, setIntent] = useState(false);
  const release = useRef<(() => void) | null>(null);
  useEffect(() => () => release.current?.(), []);

  if (typeof href === "string" && /^(https?:|mailto:|#)/.test(href)) {
    const { prefetch: _p, replace: _r, scroll: _s, ...rest } = props;
    const external = !href.startsWith("#");
    return (
      <a
        {...rest}
        href={href}
        onPointerEnter={onPointerEnter}
        onFocus={onFocus}
        onClick={onClick}
        target={external ? "_blank" : undefined}
        rel={external ? `noopener noreferrer${rel ? ` ${rel}` : ""}` : rel}
      />
    );
  }
  return (
    <NextLink
      prefetch={intent ? null : false}
      {...props}
      onPointerEnter={(e) => {
        setIntent(true);
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        setIntent(true);
        onFocus?.(e);
      }}
      href={href}
      rel={rel}
      onClick={(e) => {
        onClick?.(e);
        if (!iris || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        // cùng trang thì trang không gỡ, màn khép sẽ che tới hết hạn
        if (new URL(e.currentTarget.href).pathname === window.location.pathname) return;
        const kb = e.detail === 0;
        release.current?.();
        release.current = irisClose(kb ? window.innerWidth / 2 : e.clientX, kb ? window.innerHeight / 2 : e.clientY);
      }}
    />
  );
}
