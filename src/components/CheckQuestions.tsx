"use client";

import { useEffect, useState } from "react";
import type { QuestionView } from "@/lib/view";

type Value = boolean | number;
type Saved = { ans: Record<string, Value>; done: Record<string, boolean> };

const MARK = "①②③④";
const html = (s: string) => ({ __html: s });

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
    <div className="qs">
      {questions.map((q) => {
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
        const cls = (v: Value) => {
          if (done) return v === q.answer ? "right" : sel === v ? "wrong" : "";
          return sel === v ? "sel" : "";
        };
        const answerLabel = q.type === "ox" ? (q.answer ? "O" : "X") : MARK[q.answer];

        return (
          <div key={q.id} className="q">
            <span className="tag">{q.type === "ox" ? "O/X" : "4지선다"}</span>
            <div className="stem" dangerouslySetInnerHTML={html(q.q)} />
            <div className={`opts ${q.type}`}>
              {opts.map(([v, label]) => (
                <button
                  key={String(v)}
                  className={cls(v)}
                  disabled={done}
                  aria-pressed={sel === v}
                  onClick={() => update({ ...st, ans: { ...st.ans, [q.id]: v } })}
                  dangerouslySetInnerHTML={html(label)}
                />
              ))}
            </div>
            <div className="qa">
              {done ? (
                <button
                  className="re"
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
                <button disabled={sel === undefined} onClick={() => update({ ...st, done: { ...st.done, [q.id]: true } })}>
                  정답 확인
                </button>
              )}
            </div>
            {done && (
              <div className="ex" aria-live="polite">
                <b className={ok ? "r" : "w"}>{ok ? "정답입니다." : "오답입니다."}</b> 정답: {answerLabel}
                <div dangerouslySetInnerHTML={html(q.explain)} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
