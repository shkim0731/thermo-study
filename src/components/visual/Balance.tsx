"use client";

import { useEffect, useState } from "react";
import { clamp, num } from "@/lib/plot";
import type { VisualView } from "@/lib/view";
import { DASH } from "./kit";
import { rich } from "./rich";

type Props = Extract<VisualView, { kind: "balance" }>;

/** 검사체적의 수지: 들어오는 양과 나가는 양을 바꾸면 안에 쌓인 양이 늘거나 줍니다. */
export default function Balance({ unit, max, inLabel, outLabel, rateLabel, storeLabel, up, steady, down }: Props) {
  const [qin, setIn] = useState(max / 2);
  const [qout, setOut] = useState(max / 2);
  const [level, setLevel] = useState(0.5);
  const rate = qin - qout;

  useEffect(() => {
    if (rate === 0) return;
    const id = setInterval(() => setLevel((v) => clamp(v + (rate / max) * 0.012, 0.04, 1)), 50);
    return () => clearInterval(id);
  }, [rate, max]);

  const top = 40;
  const h = 120;
  const y = top + h * (1 - level);
  const wIn = 1.5 + (qin / max) * 5;
  const wOut = 1.5 + (qout / max) * 5;
  const msg = rate > 0 ? up : rate < 0 ? down : steady;

  return (
    <div className="grid gap-3">
      <svg viewBox="0 0 420 190" className="w-full max-w-[520px] justify-self-center" role="img" aria-label={`${inLabel}, ${outLabel}, ${storeLabel}`}>
        {/* 검사체적 */}
        <rect x={150} y={y} width={120} height={top + h - y} className="fill-cool/35" />
        <rect x={150} y={top} width={120} height={h} rx={4} className="fill-none stroke-ink" strokeWidth={2} strokeDasharray={DASH.cv} />
        <text x={210} y={30} textAnchor="middle" className="fill-mute text-[11px]">
          {rich(storeLabel, 11)}
        </text>
        <text x={210} y={top + h / 2 + 4} textAnchor="middle" className="fill-ink text-[13px] font-bold">
          {rich(`${rateLabel} = ${rate > 0 ? "+" : ""}${num(rate, 3)}`, 13)}
        </text>
        {/* 들어옴 */}
        <path d="M20,60H150M20,84H150" className="fill-none stroke-ink" strokeWidth={2} />
        <line x1={28} x2={130} y1={72} y2={72} className="stroke-cool" strokeWidth={wIn} />
        <path d="M144,72l-14,-8v16Z" className="fill-cool" />
        <text x={84} y={50} textAnchor="middle" className="fill-cool text-[12px] font-bold">
          {rich(`${inLabel} = ${num(qin, 3)}`, 12)}
        </text>
        {/* 나감 */}
        <path d="M270,116H400M270,140H400" className="fill-none stroke-ink" strokeWidth={2} />
        <line x1={278} x2={380} y1={128} y2={128} className="stroke-cool" strokeWidth={wOut} />
        <path d="M394,128l-14,-8v16Z" className="fill-cool" />
        <text x={336} y={160} textAnchor="middle" className="fill-cool text-[12px] font-bold">
          {rich(`${outLabel} = ${num(qout, 3)}`, 12)}
        </text>
        <text x={210} y={182} textAnchor="middle" className="fill-mute text-[11px]">
          [{unit}]
        </text>
      </svg>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <svg viewBox="0 0 34 22" className="w-9 shrink-0" aria-hidden="true">
            <text x={2} y={17} className="fill-cool text-[14px] font-bold">
              {rich(inLabel, 14)}
            </text>
          </svg>
          <input type="range" min={0} max={100} value={(qin / max) * 100} aria-label={inLabel} onChange={(e) => setIn((+e.target.value / 100) * max)} className="min-w-0 flex-1 accent-cool" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <svg viewBox="0 0 34 22" className="w-9 shrink-0" aria-hidden="true">
            <text x={2} y={17} className="fill-cool text-[14px] font-bold">
              {rich(outLabel, 14)}
            </text>
          </svg>
          <input type="range" min={0} max={100} value={(qout / max) * 100} aria-label={outLabel} onChange={(e) => setOut((+e.target.value / 100) * max)} className="min-w-0 flex-1 accent-cool" />
        </label>
      </div>
      <p className="m-0 rounded-lg bg-soft px-3 py-2 text-[15px]">{msg}</p>
    </div>
  );
}
