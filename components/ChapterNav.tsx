"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

type ChapterLink = { id: string; no: number; title: string; en: string };

/** 과목 레이아웃에서 챕터 이동: 히어로의 카드(cards) 또는 상단 고정 탭(tabs). */
export default function ChapterNav({
  subject,
  chapters,
  variant,
}: {
  subject: string;
  chapters: ChapterLink[];
  variant: "cards" | "tabs";
}) {
  const current = useSelectedLayoutSegment();

  if (variant === "cards") {
    return (
      <div className="chs">
        {chapters.map((c) => (
          <Link
            key={c.id}
            href={`/${subject}/${c.id}#content`}
            className={current === c.id ? "on" : ""}
            aria-current={current === c.id ? "page" : undefined}
          >
            <b>{c.no}</b>
            <span>
              {c.title}
              <small>{c.en}</small>
            </span>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <nav className="tabs band" aria-label="챕터">
      <div className="wrap">
        {chapters.map((c) => (
          <Link
            key={c.id}
            href={`/${subject}/${c.id}#content`}
            className={current === c.id ? "on" : ""}
            aria-current={current === c.id ? "page" : undefined}
          >
            {c.no}장 {c.title}
          </Link>
        ))}
        {current && <a href="#quiz">확인문제</a>}
      </div>
    </nav>
  );
}
