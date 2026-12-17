"use client";

import Link from "next/link";
import { useState } from "react";
import { hint, KIND_LABEL, kindBadge } from "@/lib/ui";
import type { KeywordView } from "@/lib/view";

/** 용어집: 한글·영문 용어 검색 */
export default function Glossary({ items }: { items: KeywordView[] }) {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const shown = s ? items.filter((k) => k.term.toLowerCase().includes(s) || k.en.toLowerCase().includes(s)) : items;
  return (
    <>
      <label className="mt-5 grid max-w-[420px] gap-1.5 font-medium">
        <span>용어 찾기</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="예: 엔탈피, enthalpy"
          className="rounded-[10px] border border-line bg-page px-3.5 py-2.5 text-ink"
        />
      </label>
      <p className={`${hint} mt-2.5`} aria-live="polite">
        {shown.length}개 용어
      </p>
      <dl className="mt-3 grid gap-2.5">
        {shown.map((k) => (
          <div key={k.id} className="border-b border-line pb-2.5">
            <dt className="text-lg font-bold">
              {k.term} <span className="text-sm font-normal text-mute">{k.en}</span>{" "}
              <span className={`${kindBadge(k.kind)} ml-1.5 align-[2px]`}>{KIND_LABEL[k.kind]}</span>
            </dt>
            <dd className="mt-1">
              {k.eq && <span className="block" dangerouslySetInnerHTML={{ __html: k.eq }} />}
              <ul className="m-0 list-disc pl-5">
                {k.desc.map((d, i) => (
                  <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
                ))}
              </ul>
              <Link href={`${k.chapter.href}#map`}>{k.chapter.no}장</Link>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
