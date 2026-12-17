"use client";

import { useState } from "react";
import type { DerivationView } from "@/lib/view";

const btn = "min-h-10 rounded-[10px] px-4 py-2 text-sm font-medium disabled:cursor-default disabled:opacity-40";

/**
 * 관련식 유도: 출발식 → 가정 → 정리 → 결과식 단계 카드 (설계서 4절 5번).
 * 처음에는 첫 단계만 보이고, 한 단계씩 펼치거나 한꺼번에 볼 수 있습니다.
 */
export default function Derivation({ d }: { d: DerivationView }) {
  const [shown, setShown] = useState(1);
  const total = d.steps.length;
  const last = total - 1;

  return (
    <div className="rounded-2xl border border-line px-[18px] py-4">
      <h4 className="mb-3" dangerouslySetInnerHTML={{ __html: d.title }} />
      <ol className="m-0 grid list-none gap-2 p-0">
        {d.steps.slice(0, shown).map((s, i) => (
          <li
            key={i}
            className={`grid gap-1 rounded-xl border-l-4 px-4 py-3 ${i === last ? "border-hot bg-hot/8" : "border-accent-line bg-soft"}`}
          >
            <span className={`text-[13px] font-bold ${i === last ? "text-hot" : "text-cool"}`}>
              {i + 1}. {s.label}
            </span>
            {s.text && <p className="m-0" dangerouslySetInnerHTML={{ __html: s.text }} />}
            {s.tex && <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: s.tex }} />}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {shown < total ? (
          <>
            <button className={`${btn} bg-deep text-white`} onClick={() => setShown(shown + 1)}>
              다음 단계 ({shown + 1}/{total})
            </button>
            <button className={`${btn} border border-line text-mute`} onClick={() => setShown(total)}>
              모두 보기
            </button>
          </>
        ) : (
          <button className={`${btn} border border-line text-mute`} onClick={() => setShown(1)} disabled={total === 1}>
            처음부터
          </button>
        )}
      </div>
    </div>
  );
}
