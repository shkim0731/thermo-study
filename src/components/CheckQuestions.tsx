"use client";

import { useEffect, useState } from "react";
import { btnGhost, btnPrimary, feedback, OPT_STATE, optBase, qCard } from "@/lib/ui";
import type { QuestionView } from "@/lib/view";

type Value = boolean | number;
type Saved = { ans: Record<string, Value>; done: Record<string, boolean> };

const MARK = "①②③④";
const html = (s: string) => ({ __html: s });

const optState = OPT_STATE;

/**
 * 학습 페이지 확인문제. 문항별 정답·해설만 보여 주고 점수·정답률은 집계하지 않습니다(설계서 1·5절).
 * 1단계에서는 고른 답과 확인 여부만 브라우저(localStorage)에 문항 id별로 저장합니다.
 */
export default function CheckQuestions({ questions, storageKey }: { questions: QuestionView[]; storageKey: string }) {
  const key = `check:${storageKey}`;
  const [st, setSt] = useState<Saved>({ ans: {}, done: {} });

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(key) ?? "null");
      if (d) setSt({ ans: d.ans ?? {}, done: d.done ?? {} });
    } catch {}
  }, [key]);

  const update = (next: Saved) => {
    setSt(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  return (
    <div className="grid gap-3.5">
      {questions.map((q, i) => {
        const sel = st.ans[q.id];
        const done = !!st.done[q.id];
        const ok = sel === q.answer;
        const opts: [Value, string][] =
          q.type === "ox"
            ? [
                [true, "O"],
                [false, "X"],
              ]
            : q.options.map((o, n) => [n, `${MARK[n]} ${o}`]);
        const state = (v: Value) => {
          if (done) return v === q.answer ? "right" : sel === v ? "wrong" : "idle";
          return sel === v ? "sel" : "idle";
        };
        const answerLabel = q.type === "ox" ? (q.answer ? "O" : "X") : MARK[q.answer];

        return (
          // id 규칙은 view.ts의 questionAnchor와 같습니다(키워드 패널 '관련 문제' 링크 대상).
          <div
            key={q.id}
            id={`q-${q.id}`}
            className={`${qCard} scroll-mt-20 target:border-hot target:ring-2 target:ring-hot/30`}
          >
            <span className="mr-2 inline-block text-[13px] font-bold text-cool">{q.type === "ox" ? "O/X" : "4지선다"}</span>
            <div className="mt-1.5 mb-3 font-medium">
              <span className="font-bold text-hot">Q{i + 1}. </span>
              <span dangerouslySetInnerHTML={html(q.q)} />
            </div>
            <div className={q.type === "ox" ? "flex flex-wrap gap-2" : "grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2"}>
              {opts.map(([v, label]) => (
                <button
                  key={String(v)}
                  className={`${optBase} ${optState[state(v)]} ${q.type === "ox" ? "w-[72px] text-center text-[22px] font-bold" : ""}`}
                  disabled={done}
                  aria-pressed={sel === v}
                  onClick={() => update({ ...st, ans: { ...st.ans, [q.id]: v } })}
                  dangerouslySetInnerHTML={html(label)}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {done ? (
                <button
                  className={btnGhost}
                  onClick={() => {
                    const ans = { ...st.ans };
                    const d = { ...st.done };
                    delete ans[q.id];
                    delete d[q.id];
                    update({ ans, done: d });
                  }}
                >
                  다시 풀기
                </button>
              ) : (
                <button
                  className={btnPrimary}
                  disabled={sel === undefined}
                  onClick={() => update({ ...st, done: { ...st.done, [q.id]: true } })}
                >
                  정답 확인
                </button>
              )}
            </div>
            {done && (
              <div className={feedback} aria-live="polite">
                <b className={ok ? "text-ok" : "text-bad"}>{ok ? "정답입니다." : "오답입니다."}</b> 정답: {answerLabel}
                <div className="prose mt-1.5" dangerouslySetInnerHTML={html(q.explain)} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
