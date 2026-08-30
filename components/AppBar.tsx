"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  backHref?: string;
  right?: ReactNode;
};

export default function AppBar({ title, backHref, right }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-base/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[52px] max-w-[640px] items-center gap-2 px-gutter">
        <div className="flex min-w-[64px] justify-start">
          {backHref ? (
            <Link
              href={backHref}
              className="pressable -ml-2 flex h-9 items-center rounded-ctl px-2 text-[17px] text-amber"
            >
              <span aria-hidden className="mr-0.5 text-[20px] leading-none">
                ‹
              </span>
              뒤로
            </Link>
          ) : null}
        </div>
        <h1 className="flex-1 truncate text-center text-[17px] font-semibold">{title}</h1>
        <div className="flex min-w-[64px] justify-end">{right}</div>
      </div>
    </header>
  );
}
