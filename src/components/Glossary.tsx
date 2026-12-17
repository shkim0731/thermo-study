"use client";

import Link from "next/link";
import { useState } from "react";
import type { KeywordView } from "@/lib/view";
import { KIND_LABEL } from "./KeywordMap";

type Item = KeywordView & { chapter: number; chapterSlug: string };

/** 용어집: 한글·영문 용어 검색 */
export default function Glossary({ module, items }: { module: string; items: Item[] }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const shown = s ? items.filter((k) => k.term.toLowerCase().includes(s) || k.en.toLowerCase().includes(s)) : items;
  return (
    <>
      <label className="search">
        <span>용어 찾기</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 엔탈피, enthalpy" />
      </label>
      <p className="hint" aria-live="polite">
        {shown.length}개 용어
      </p>
      <dl className="gloss">
        {shown.map((k) => (
          <div key={k.id}>
            <dt>
              {k.term} <span className="en">{k.en}</span> <span className={`kind k-${k.kind}`}>{KIND_LABEL[k.kind]}</span>
            </dt>
            <dd>
              {k.eq && <span className="keq" dangerouslySetInnerHTML={{ __html: k.eq }} />}
              <span dangerouslySetInnerHTML={{ __html: k.desc }} />{" "}
              <Link href={`/${module}/${k.chapterSlug}#map`}>{k.chapter}장</Link>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
