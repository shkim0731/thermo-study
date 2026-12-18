"use client";

import { useState } from "react";
import { btnGhost, optBase, OPT_STATE } from "@/lib/ui";

export type PredictView = { q: string; options: string[]; answer: number; explain: string };

const html = (s: string) => ({ __html: s });

/**
 * 예측 → 조작 → 확인. 그림을 만지기 전에 먼저 결과를 예상하게 하고,
 * 그림으로 직접 확인한 다음 풀이를 엽니다. 점수는 세지 않습니다.
 */
export default function PredictGate({ predict, children }: { predict: PredictView; children: React.ReactNode }) {
  const [pick, setPick] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const [shown, setShown] = useState(false);
  const open = pick !== null || skipped;

  return (
    <>
      <div className="rounded-xl border border-line bg-soft/70 p-3.5">
        <p className="m-0 text-sm font-bold text-hot">먼저 예측해 보세요</p>
        <p className="mt-1 mb-2.5 font-medium" dangerouslySetInnerHTML={html(predict.q)} />
        <div className="grid gap-2 sm:grid-cols-2">
          {predict.options.map((o, i) => {
            const state = shown ? (i === predict.answer ? OPT_STATE.right : i === pick ? OPT_STATE.wrong : OPT_STATE.idle) : i === pick ? OPT_STATE.sel : OPT_STATE.idle;
            return (
              <button key={i} type="button" className={`${optBase} ${state}`} aria-pressed={i === pick} disabled={shown} onClick={() => setPick(i)}>
                <span dangerouslySetInnerHTML={html(o)} />
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm" aria-live="polite">
          {!open && (
            <button type="button" className="text-mute underline" onClick={() => setSkipped(true)}>
              예측하지 않고 그림 보기
            </button>
          )}
          {open && !shown && (
            <>
              <span className="text-mute">아래 그림을 직접 움직여 확인한 뒤 열어 보세요.</span>
              <button type="button" className={btnGhost} onClick={() => setShown(true)}>
                확인 결과 보기
              </button>
            </>
          )}
        </div>
        {shown && <p className="mt-2.5 mb-0 rounded-[10px] bg-page px-3.5 py-3" dangerouslySetInnerHTML={html(predict.explain)} />}
      </div>
      <div className={open ? "grid gap-3" : "pointer-events-none grid gap-3 opacity-35 blur-[3px] select-none"} aria-hidden={!open} inert={!open}>
        {children}
      </div>
    </>
  );
}
