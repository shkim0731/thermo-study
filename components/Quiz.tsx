"use client";

import { useEffect, useState } from "react";
import type { Question } from "@/content/types";

type Value = boolean | number;
type Saved = { ans: Record<number, Value>; done: Record<number, boolean> };

const MARK = "①②③④";
const html = (s: string) => ({ __html: s });

/** 개념 확인문제. 선택과 채점 결과는 브라우저(localStorage)에 챕터별로 저장됩니다. */
export default function Quiz({ questions, storageKey }: { questions: Question[]; storageKey: string }) {
  const key = `quiz:${storageKey}`;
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

  const checked = questions.filter((_, j) => st.done[j]).length;
  const correct = questions.filter((q, j) => st.done[j] && st.ans[j] === q.answer).length;

  return (
    <>
      <p className="score">
        {checked > 0 ? (
          <>
            확인한 문제 {checked} / {questions.length} · 정답 {correct}
            <button className="link" onClick={() => update({ ans: {}, done: {} })}>
              모두 다시 풀기
            </button>
          </>
        ) : (
          <>총 {questions.length}문제 · 답을 고른 뒤 정답 확인을 누르세요.</>
        )}
      </p>
      <div className="qs">
        {questions.map((q, j) => {
          const sel = st.ans[j];
          const done = !!st.done[j];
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
            <div key={j} className="q">
              <span className="tag">{q.type === "ox" ? "O/X" : "4지선다"}</span>
              <div className="stem" dangerouslySetInnerHTML={html(q.q)} />
              <div className={`opts ${q.type}`}>
                {opts.map(([v, label]) => (
                  <button
                    key={String(v)}
                    className={cls(v)}
                    disabled={done}
                    aria-pressed={sel === v}
                    onClick={() => update({ ...st, ans: { ...st.ans, [j]: v } })}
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
                      delete ans[j];
                      delete d[j];
                      update({ ans, done: d });
                    }}
                  >
                    다시 풀기
                  </button>
                ) : (
                  <button disabled={sel === undefined} onClick={() => update({ ...st, done: { ...st.done, [j]: true } })}>
                    정답 확인
                  </button>
                )}
              </div>
              {done && (
                <div className="ex" aria-live="polite">
                  <b className={ok ? "r" : "w"}>{ok ? "정답입니다." : "오답입니다."}</b> 정답: {answerLabel}
                  <br />
                  <span dangerouslySetInnerHTML={html(q.explain)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
