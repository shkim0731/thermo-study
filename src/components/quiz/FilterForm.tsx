"use client";

import { useState } from "react";
import { N_CHOICES, pool, type Filter } from "@/lib/quiz/select";
import { Q_TYPES, TYPE_LABEL, type Bank } from "@/lib/quiz/types";
import { btnPrimary } from "@/lib/ui";

const box = "flex flex-wrap gap-x-4 gap-y-2";
const check = "flex min-h-9 items-center gap-1.5";
const legend = "mb-1.5 font-bold";

/** 출제 조건 고르기: 챕터·유형 (+ 선택형은 문항 수·난이도) */
export default function FilterForm({
  bank,
  initial,
  full,
  submitLabel,
  onSubmit,
}: {
  bank: Bank;
  initial: Filter;
  /** true면 문항 수·난이도도 고릅니다(선택형) */
  full: boolean;
  submitLabel: string;
  onSubmit: (f: Filter) => void;
}) {
  const [f, setF] = useState<Filter>(initial);
  const toggle = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((v) => v !== x) : [...xs, x]);
  const count = pool(bank, f).length;
  const typeCount = (t: (typeof Q_TYPES)[number]) => pool(bank, { ...f, type: [t] }).length;

  return (
    <form
      className="grid gap-4 rounded-2xl border border-line p-[18px]"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(f);
      }}
    >
      <fieldset className="m-0 border-0 p-0">
        <legend className={legend}>챕터</legend>
        <div className={box}>
          {bank.chapters.map((c) => (
            <label key={c.no} className={check}>
              <input type="checkbox" checked={f.ch.includes(c.no)} onChange={() => setF({ ...f, ch: toggle(f.ch, c.no) })} />
              {c.no}장 {c.title}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 border-0 p-0">
        <legend className={legend}>유형</legend>
        <div className={box}>
          {Q_TYPES.map((t) => (
            <label key={t} className={check}>
              <input type="checkbox" checked={f.type.includes(t)} onChange={() => setF({ ...f, type: toggle(f.type, t) })} />
              {TYPE_LABEL[t]} <span className="text-sm text-mute">({typeCount(t)})</span>
            </label>
          ))}
        </div>
      </fieldset>
      {full && (
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <label className="grid gap-1.5">
            <span className="font-bold">문항 수</span>
            <select value={f.n} onChange={(e) => setF({ ...f, n: Number(e.target.value) })} className="min-h-10 w-28 rounded-[10px] border border-line bg-page px-3 text-ink">
              {N_CHOICES.map((n) => (
                <option key={n} value={n}>
                  {n}문항
                </option>
              ))}
            </select>
          </label>
          <fieldset className="m-0 border-0 p-0">
            <legend className={legend}>난이도 (선택하지 않으면 전체)</legend>
            <div className={box}>
              {(
                [
                  [1, "기초"],
                  [2, "표준"],
                  [3, "심화"],
                ] as const
              ).map(([d, label]) => (
                <label key={d} className={check}>
                  <input type="checkbox" checked={f.d.includes(d)} onChange={() => setF({ ...f, d: toggle(f.d, d) })} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={btnPrimary} disabled={count === 0}>
          {submitLabel}
        </button>
        <span className="text-sm text-mute" aria-live="polite">
          조건에 맞는 문항 {count}개{full && count > 0 && count < f.n ? ` (요청한 ${f.n}개보다 적어 있는 만큼 냅니다)` : ""}
        </span>
      </div>
    </form>
  );
}
