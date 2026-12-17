"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { initialResponse, instantiate, isAnswered, type Instance, type Response } from "@/lib/quiz/instance";
import { newSeed, rng } from "@/lib/quiz/rng";
import { parseFilter, pickRandom, pool } from "@/lib/quiz/select";
import type { Bank } from "@/lib/quiz/types";
import { btnGhost, btnPrimary, notice } from "@/lib/ui";
import FilterForm from "./FilterForm";
import QuestionCard from "./QuestionCard";

/**
 * 랜덤형: 조건에 맞는 문항 중 하나씩. 같은 세션(탭)에서 이미 푼 문항은 빼고(sessionStorage),
 * 유형을 먼저 균등하게 고른 뒤 그 유형에서 뽑습니다. 답을 내면 정답·해설을 보고 다음 문제로 갑니다.
 */
export default function RandomRunner({ bank }: { bank: Bank }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const filter = useMemo(() => parseFilter(new URLSearchParams(sp.toString()), bank), [sp, bank]);
  const items = useMemo(() => pool(bank, filter), [bank, filter]);
  const key = `seen:${bank.module}`;

  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [inst, setInst] = useState<Instance | null | undefined>(undefined);
  const [res, setRes] = useState<Response>();
  const [revealed, setRevealed] = useState(false);
  const [editing, setEditing] = useState(false);
  /** 뽑은 횟수: 같은 문항이 다시 나와도 카드를 새로 그리도록 */
  const [drawn, setDrawn] = useState(0);

  const draw = useCallback(
    (s: Set<string>, skip?: string) => {
      const r = rng(newSeed());
      const left = skip ? items.filter((it) => it.id !== skip) : items;
      const it = pickRandom(left, s, r) ?? (skip ? pickRandom(items, s, r) : undefined);
      const next = it ? instantiate(it, r) : null;
      setInst(next);
      setRes(next ? initialResponse(next) : undefined);
      setRevealed(false);
      setDrawn((n) => n + 1);
    },
    [items],
  );

  // 처음·조건이 바뀔 때: 저장된 '푼 문항'을 읽고 한 문제 뽑기 (무작위라 서버 렌더와 맞추려고 마운트 뒤에)
  useEffect(() => {
    let s = new Set<string>();
    try {
      s = new Set(JSON.parse(sessionStorage.getItem(key) ?? "[]"));
    } catch {}
    setSeen(s);
    draw(s);
  }, [key, draw]);

  const saveSeen = (s: Set<string>) => {
    setSeen(s);
    try {
      sessionStorage.setItem(key, JSON.stringify([...s]));
    } catch {}
  };

  const left = items.filter((it) => !seen.has(it.id)).length;

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-mute">
        <span>
          {filter.ch.join(", ")}장 · 조건에 맞는 문항 {items.length}개 중 이 세션에서 안 푼 문항 {left}개
        </span>
        <button className="font-medium text-cool underline" onClick={() => setEditing(!editing)} aria-expanded={editing}>
          {editing ? "닫기" : "출제 조건 바꾸기"}
        </button>
      </div>
      {editing && (
        <FilterForm
          bank={bank}
          initial={filter}
          full={false}
          submitLabel="이 조건으로 풀기"
          onSubmit={(f) => {
            setEditing(false);
            router.replace(`${path}?ch=${f.ch.join(",")}&type=${f.type.join(",")}`, { scroll: false });
          }}
        />
      )}

      {inst === undefined && <p className="text-mute">문항을 고르는 중…</p>}

      {inst === null && (
        <div className={notice}>
          {items.length === 0 ? (
            "조건에 맞는 문항이 없습니다. 출제 조건을 바꿔 보세요."
          ) : (
            <>
              조건에 맞는 문항 {items.length}개를 이 세션에서 모두 풀었습니다.{" "}
              <button
                className="font-medium text-cool underline"
                onClick={() => {
                  const s = new Set([...seen].filter((id) => !items.some((it) => it.id === id)));
                  saveSeen(s);
                  draw(s);
                }}
              >
                처음부터 다시
              </button>
            </>
          )}
        </div>
      )}

      {inst && (
        <>
          <QuestionCard key={drawn} inst={inst} res={res} onRes={setRes} revealed={revealed} />
          <div className="flex flex-wrap gap-2.5">
            {revealed ? (
              <button className={btnPrimary} onClick={() => draw(seen)} autoFocus>
                다음 문제
              </button>
            ) : (
              <>
                <button
                  className={btnPrimary}
                  disabled={!isAnswered(inst, res)}
                  onClick={() => {
                    setRevealed(true);
                    saveSeen(new Set(seen).add(inst.item.id));
                  }}
                >
                  정답 확인
                </button>
                <button className={btnGhost} onClick={() => draw(seen, inst.item.id)}>
                  다른 문제
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
