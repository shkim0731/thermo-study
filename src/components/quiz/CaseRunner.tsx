"use client";

import { useEffect, useState } from "react";
import { parseNumber, withinTol } from "@/lib/quiz/instance";
import { newSeed, randInt, rng, shuffle } from "@/lib/quiz/rng";
import type { CaseView, CaseVariant } from "@/lib/quiz/types";
import { fillVars, formatNum } from "@/lib/quiz/vars";
import { btnGhost, btnPrimary, feedback, OPT_STATE, optBase, qCard } from "@/lib/ui";

const MARK = "①②③④";
const html = (s: string) => ({ __html: s });

type StepState = { res?: string | number; revealed: boolean; order: number[] };

/**
 * 복합형: 단계별로 답을 확인하고 다음 단계로 갑니다. 다음 단계 문장의 {key}에는 앞 단계의 정답 값이 들어갑니다.
 * 매개변수가 있으면 열 때마다 다른 수치로 냅니다.
 */
export default function CaseRunner({ cs }: { cs: CaseView }) {
  const [variant, setVariant] = useState<CaseVariant | null>(null);
  const [states, setStates] = useState<StepState[]>([]);

  const start = () => {
    const r = rng(newSeed());
    setVariant(cs.variants[randInt(r, cs.variants.length)]);
    setStates(cs.steps.map((s) => ({ revealed: false, order: s.type === "mc" ? shuffle(r, [0, 1, 2, 3]) : [] })));
  };
  useEffect(start, [cs]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!variant) return <p className="text-mute">문제를 준비하는 중…</p>;

  const current = states.findIndex((s) => !s.revealed);
  const shown = current < 0 ? cs.steps.length : current + 1;
  const set = (i: number, patch: Partial<StepState>) => setStates(states.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const values = variant.values;

  return (
    <div className="grid grid-cols-1 gap-4">
      {cs.intro && <div className="prose rounded-2xl bg-soft px-5 py-4" dangerouslySetInnerHTML={html(fillVars(cs.intro, values))} />}
      {cs.steps.slice(0, shown).map((s, i) => {
        const st = states[i];
        const ok =
          s.type === "calc"
            ? typeof st.res === "string" && withinTol(parseNumber(st.res), variant.answers[s.key], s.tol)
            : typeof st.res === "number" && st.order[st.res] === s.answer;
        const ready = s.type === "calc" ? typeof st.res === "string" && !Number.isNaN(parseNumber(st.res)) : st.res !== undefined;
        const answerText = s.type === "calc" ? `${formatNum(variant.answers[s.key])} ${s.unit}` : MARK[st.order.indexOf(s.answer)];
        return (
          <article key={s.key} className={qCard} aria-label={`${i + 1}단계`}>
            <p className="m-0 text-[13px] font-bold text-cool">
              {i + 1}단계 / {cs.steps.length}
            </p>
            <div className="prose mt-1.5 mb-3 font-medium [&>p]:m-0" dangerouslySetInnerHTML={html(fillVars(s.q, values))} />
            {s.type === "calc" ? (
              <label className="flex flex-wrap items-center gap-2">
                <span className="sr-only">답</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={typeof st.res === "string" ? st.res : ""}
                  onChange={(e) => set(i, { res: e.target.value })}
                  disabled={st.revealed}
                  placeholder="숫자 입력"
                  className={`w-44 rounded-[10px] border-[1.5px] bg-page px-3.5 py-2.5 text-ink ${st.revealed ? (ok ? "border-ok" : "border-bad") : "border-line"}`}
                />
                {s.unit && <span className="font-medium">{s.unit}</span>}
                <span className="text-sm text-mute">허용오차 ±{Math.round(s.tol * 100)}%</span>
              </label>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2">
                {st.order.map((orig, d) => {
                  const cls = st.revealed
                    ? orig === s.answer
                      ? OPT_STATE.right
                      : st.res === d
                        ? OPT_STATE.wrong
                        : OPT_STATE.idle
                    : st.res === d
                      ? OPT_STATE.sel
                      : OPT_STATE.idle;
                  return (
                    <button key={orig} className={`${optBase} ${cls}`} disabled={st.revealed} aria-pressed={st.res === d} onClick={() => set(i, { res: d })}>
                      {MARK[d]} <span dangerouslySetInnerHTML={html(s.options[orig])} />
                    </button>
                  );
                })}
              </div>
            )}
            {st.revealed ? (
              <div className={feedback} aria-live="polite">
                <b className={ok ? "text-ok" : "text-bad"}>{ok ? "정답입니다." : "오답입니다."}</b> 정답: {answerText}
                <div className="prose mt-1.5" dangerouslySetInnerHTML={html(fillVars(s.explain, { ...values, answer: s.type === "calc" ? formatNum(variant.answers[s.key]) : "" }))} />
                {i < cs.steps.length - 1 && <p className="mt-2 mb-0 text-sm text-mute">다음 단계에서는 이 단계의 정답 값을 이어서 씁니다.</p>}
              </div>
            ) : (
              <div className="mt-3">
                <button className={btnPrimary} disabled={!ready} onClick={() => set(i, { revealed: true })}>
                  정답 확인
                </button>
              </div>
            )}
          </article>
        );
      })}
      {current < 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-medium">모든 단계를 마쳤습니다.</span>
          {cs.variants.length > 1 && (
            <button className={btnGhost} onClick={() => (start(), scrollTo({ top: 0 }))}>
              다른 수치로 다시
            </button>
          )}
        </div>
      )}
    </div>
  );
}
