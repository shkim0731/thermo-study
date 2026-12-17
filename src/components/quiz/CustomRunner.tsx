"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { initialResponse, instantiate, isAnswered, type Response } from "@/lib/quiz/instance";
import { newSeed, rng } from "@/lib/quiz/rng";
import { filterQuery, parseFilter, pickSet, pool, type Filter } from "@/lib/quiz/select";
import { TYPE_LABEL, type Bank } from "@/lib/quiz/types";
import { btnGhost, btnPrimary, notice } from "@/lib/ui";
import FilterForm from "./FilterForm";
import QuestionCard from "./QuestionCard";

/**
 * 선택형: 조건(챕터·유형·문항 수·난이도)과 seed가 주소에 담깁니다. 같은 주소 = 같은 문항 세트이므로
 * 링크 하나로 세트를 나눠 줄 수 있습니다. 다 푼 뒤 제출하면 문항별 정답 여부와 해설만 보여 줍니다(점수 없음).
 */
export default function CustomRunner({ bank }: { bank: Bank }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const filter = useMemo(() => parseFilter(new URLSearchParams(sp.toString()), bank), [sp, bank]);
  const go = (f: Filter) => router.push(`${path}?${filterQuery(f)}`);

  if (!filter.seed)
    return <FilterForm bank={bank} initial={filter} full submitLabel="문항 세트 만들기" onSubmit={(f) => go({ ...f, seed: newSeed() })} />;

  return <SetView key={sp.toString()} bank={bank} filter={filter} onChange={() => go({ ...filter, seed: undefined })} onNew={() => go({ ...filter, seed: newSeed() })} />;
}

function SetView({ bank, filter, onChange, onNew }: { bank: Bank; filter: Filter; onChange: () => void; onNew: () => void }) {
  const r = rng(filter.seed!);
  const [set] = useState(() => {
    const items = pickSet(pool(bank, filter), filter.n, r);
    return items.map((it) => instantiate(it, r));
  });
  const [res, setRes] = useState<Response[]>(() => set.map(initialResponse));
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const unanswered = set.filter((inst, i) => !isAnswered(inst, res[i])).length;

  const types = filter.type.map((t) => TYPE_LABEL[t]).join("·");
  const diff = filter.d.length ? ` · 난이도 ${filter.d.map((d) => ["", "기초", "표준", "심화"][d]).join("·")}` : "";

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
        <span>
          {filter.ch.join(", ")}장 · {types}
          {diff} · {set.length}문항
        </span>
        <button
          className="font-medium text-cool underline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              setCopied(true);
            } catch {}
          }}
        >
          {copied ? "링크를 복사했습니다" : "이 세트 링크 복사"}
        </button>
        <button className="font-medium text-cool underline" onClick={onChange}>
          조건 바꾸기
        </button>
      </div>
      {set.length < filter.n && <p className={notice}>해당 조건 문항 {set.length}개만 있어 {set.length}문항을 냅니다.</p>}
      {set.length === 0 ? (
        <p className={notice}>조건에 맞는 문항이 없습니다.</p>
      ) : (
        <>
          {set.map((inst, i) => (
            <QuestionCard
              key={i}
              no={i + 1}
              inst={inst}
              res={res[i]}
              onRes={(v) => setRes(res.map((x, j) => (j === i ? v : x)))}
              revealed={submitted}
            />
          ))}
          <div className="flex flex-wrap items-center gap-2.5">
            {submitted ? (
              <>
                <button
                  className={btnPrimary}
                  onClick={() => {
                    setRes(set.map(initialResponse));
                    setSubmitted(false);
                    scrollTo({ top: 0 });
                  }}
                >
                  같은 세트 다시 풀기
                </button>
                <button className={btnGhost} onClick={onNew}>
                  새 세트
                </button>
              </>
            ) : (
              <>
                <button
                  className={btnPrimary}
                  onClick={() => {
                    setSubmitted(true);
                    scrollTo({ top: 0 });
                  }}
                >
                  제출하고 해설 보기
                </button>
                {unanswered > 0 && <span className="text-sm text-mute">답하지 않은 문항 {unanswered}개 (오답으로 표시됩니다)</span>}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
