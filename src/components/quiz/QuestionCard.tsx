"use client";

import { BLANK_LABEL, grade, type Instance, type Response } from "@/lib/quiz/instance";
import { TYPE_LABEL } from "@/lib/quiz/types";
import { fillVars, formatNum } from "@/lib/quiz/vars";
import { feedback, OPT_STATE, optBase, qCard } from "@/lib/ui";
import BlankMap from "./BlankMap";

const MARK = "①②③④⑤";
const DIFF = { 1: "기초", 2: "표준", 3: "심화" } as const;
const html = (s: string) => ({ __html: s });

type Props = {
  inst: Instance;
  /** 문항 번호(선택형에서 Q1, Q2 …) */
  no?: number;
  res: Response;
  onRes: (r: Response) => void;
  /** 채점 결과와 해설 표시 */
  revealed: boolean;
};

/** 테스트 문항 카드: 유형별 입력 + (채점 후) 정답 여부·정답·해설. 점수는 집계하지 않습니다. */
export default function QuestionCard({ inst, no, res, onRes, revealed }: Props) {
  const it = inst.item;
  const g = revealed ? grade(inst, res) : undefined;
  const values = inst.variant ? { ...inst.variant.values, answer: formatNum(inst.variant.answer) } : {};

  return (
    <article className={qCard} aria-label={no ? `문항 ${no}` : "문항"}>
      <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
        <b className="text-cool">{TYPE_LABEL[it.type]}</b>
        <span className="text-mute">{it.chapters.join("·")}장</span>
        <span className="text-mute">{DIFF[it.difficulty]}</span>
      </p>
      <div className="mt-1.5 mb-3 flex gap-1.5 font-medium">
        {no !== undefined && <span className="font-bold text-hot">Q{no}.</span>}
        <div className="prose min-w-0 flex-1 [&>p]:m-0" dangerouslySetInnerHTML={html(fillVars(it.q, inst.variant?.values ?? {}))} />
      </div>

      <Body inst={inst} res={res} onRes={onRes} revealed={revealed} parts={g?.parts} />

      {g && (
        <div className={feedback} aria-live="polite">
          <b className={g.ok ? "text-ok" : "text-bad"}>{g.ok ? "정답입니다." : "오답입니다."}</b> <Answer inst={inst} />
          {it.explain && <div className="prose mt-1.5" dangerouslySetInnerHTML={html(fillVars(it.explain, values))} />}
          <p className="mt-2 mb-0 text-xs text-mute">출처: {it.source}</p>
        </div>
      )}
    </article>
  );
}

function optClass(revealed: boolean, isSel: boolean, isRight: boolean) {
  if (revealed) return isRight ? OPT_STATE.right : isSel ? OPT_STATE.wrong : OPT_STATE.idle;
  return isSel ? OPT_STATE.sel : OPT_STATE.idle;
}

function Body({ inst, res, onRes, revealed, parts }: Omit<Props, "no"> & { parts?: boolean[] }) {
  const it = inst.item;

  if (it.type === "ox")
    return (
      <div className="flex flex-wrap gap-2">
        {([true, false] as const).map((v) => (
          <button
            key={String(v)}
            className={`${optBase} ${optClass(revealed, res === v, v === it.answer)} w-[72px] text-center text-[22px] font-bold`}
            disabled={revealed}
            aria-pressed={res === v}
            onClick={() => onRes(v)}
          >
            {v ? "O" : "X"}
          </button>
        ))}
      </div>
    );

  if (it.type === "mc" || (it.type === "derive" && it.mode !== "order")) {
    const opts = it.type === "mc" ? it.options : it.choices!;
    const right = it.type === "mc" ? it.answer : 0;
    return (
      <>
        {it.type === "derive" && <Steps inst={inst} />}
        <div className={`grid gap-2 ${it.type === "mc" ? "grid-cols-[repeat(auto-fit,minmax(200px,1fr))]" : "mt-3"}`}>
          {inst.order!.map((orig, d) => (
            <button
              key={orig}
              className={`${optBase} ${optClass(revealed, res === d, orig === right)} flex items-center gap-2 overflow-x-auto`}
              disabled={revealed}
              aria-pressed={res === d}
              onClick={() => onRes(d)}
            >
              <span className="flex-none">{MARK[d]}</span>
              <span className="min-w-0 [&_.katex-display]:my-0" dangerouslySetInnerHTML={html(opts[orig])} />
            </button>
          ))}
        </div>
      </>
    );
  }

  if (it.type === "calc")
    return (
      <label className="flex flex-wrap items-center gap-2">
        <span className="sr-only">답</span>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={typeof res === "string" ? res : ""}
          onChange={(e) => onRes(e.target.value)}
          disabled={revealed}
          placeholder="숫자 입력"
          className={`w-44 rounded-[10px] border-[1.5px] bg-page px-3.5 py-2.5 text-ink ${revealed ? (grade(inst, res).ok ? "border-ok" : "border-bad") : "border-line"}`}
        />
        {it.unit && <span className="font-medium">{it.unit}</span>}
        <span className="text-sm text-mute">허용오차 ±{Math.round(it.tol * 100)}%</span>
      </label>
    );

  if (it.type === "derive") {
    const order = (res as number[]) ?? inst.order!;
    const move = (p: number, d: -1 | 1) => {
      const o = [...order];
      [o[p], o[p + d]] = [o[p + d], o[p]];
      onRes(o);
    };
    return (
      <>
        <p className="mt-0 mb-2 text-sm text-mute">
          <span dangerouslySetInnerHTML={html(it.title)} /> — 화살표로 단계를 올바른 순서로 옮기세요.
        </p>
        <ol className="m-0 grid list-none gap-2 p-0">
          {order.map((s, p) => {
            const st = it.steps[s];
            const mark = parts ? (parts[p] ? "border-ok bg-ok/10" : "border-bad bg-bad/10") : "border-accent-line bg-soft";
            return (
              <li key={s} className={`flex items-start gap-2 rounded-xl border-l-4 px-3 py-2.5 ${mark}`}>
                <span className="w-6 flex-none pt-0.5 text-center font-bold text-mute">{p + 1}</span>
                <div className="min-w-0 flex-1 overflow-x-auto">
                  {revealed && (
                    <p className={`m-0 text-[13px] font-bold ${parts?.[p] ? "text-ok" : "text-bad"}`}>
                      {parts?.[p] ? "" : `→ ${s + 1}번째 자리 · `}
                      {st.label}
                    </p>
                  )}
                  {st.text && <p className="m-0" dangerouslySetInnerHTML={html(st.text)} />}
                  {st.tex && <div className="[&_.katex-display]:my-1" dangerouslySetInnerHTML={html(st.tex)} />}
                </div>
                {!revealed && (
                  <span className="flex flex-none flex-col gap-1">
                    <button className="size-9 rounded-lg border border-line disabled:opacity-30" disabled={p === 0} onClick={() => move(p, -1)} aria-label={`${p + 1}번 단계를 위로`}>
                      ↑
                    </button>
                    <button className="size-9 rounded-lg border border-line disabled:opacity-30" disabled={p === order.length - 1} onClick={() => move(p, 1)} aria-label={`${p + 1}번 단계를 아래로`}>
                      ↓
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </>
    );
  }

  // blank
  const filled = (res ?? {}) as Record<string, string>;
  return (
    <>
      <BlankMap item={it} hidden={inst.hidden!} filled={filled} parts={parts} />
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {inst.hidden!.map((k, i) => (
          <label key={k} className="flex items-center gap-2">
            <b className="text-hot">{BLANK_LABEL[i]}</b>
            <select
              value={filled[k] ?? ""}
              disabled={revealed}
              onChange={(e) => onRes({ ...filled, [k]: e.target.value })}
              className="min-h-10 rounded-[10px] border border-line bg-page px-3 text-ink"
            >
              <option value="">고르세요</option>
              {inst.bank!.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p className="mt-2 mb-0 text-sm text-mute">단어 은행: {inst.bank!.join(" · ")}</p>
    </>
  );
}

/** fill·assume: 유도 단계를 보여 주되 가린 단계는 '?'로 */
function Steps({ inst }: { inst: Instance }) {
  const it = inst.item;
  if (it.type !== "derive") return null;
  return (
    <>
      <p className="mt-0 mb-2 text-sm text-mute" dangerouslySetInnerHTML={html(it.title)} />
      <ol className="m-0 grid list-none gap-1.5 p-0">
        {it.steps.map((s, i) => (
          <li key={i} className={`rounded-xl border-l-4 px-3 py-2 ${i === it.hidden ? "border-hot bg-hot/8" : "border-accent-line bg-soft"}`}>
            <span className="text-[13px] font-bold text-cool">
              {i + 1}. {s.label}
            </span>
            {i === it.hidden ? (
              <p className="m-0 py-1 text-center text-lg font-bold text-hot">?</p>
            ) : (
              <div className="overflow-x-auto">
                {s.text && <p className="m-0" dangerouslySetInnerHTML={html(s.text)} />}
                {s.tex && <div className="[&_.katex-display]:my-1" dangerouslySetInnerHTML={html(s.tex)} />}
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

function Answer({ inst }: { inst: Instance }) {
  const it = inst.item;
  switch (it.type) {
    case "ox":
      return <>정답: {it.answer ? "O" : "X"}</>;
    case "mc":
      return <>정답: {MARK[inst.order!.indexOf(it.answer)]}</>;
    case "calc":
      return (
        <>
          정답: {formatNum(inst.variant!.answer)} {it.unit}
        </>
      );
    case "derive":
      if (it.mode === "order")
        return <>각 단계의 올바른 자리를 단계 위에 표시했습니다 ({it.steps.map((s) => s.label).join(" → ")}).</>;
      return <>정답: {MARK[inst.order!.indexOf(0)]}</>;
    case "blank":
      return (
        <ul className="mt-1.5 mb-0 list-none p-0">
          {inst.hidden!.map((k, i) => (
            <li key={k}>
              <b className="text-hot">{BLANK_LABEL[i]}</b> {it.terms[k].term} — <span dangerouslySetInnerHTML={html(it.terms[k].desc)} />
            </li>
          ))}
        </ul>
      );
  }
}
