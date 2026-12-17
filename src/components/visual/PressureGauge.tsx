"use client";

import { useState } from "react";
import { num, scale, ticks } from "@/lib/plot";
import type { VisualView } from "@/lib/view";

type Props = Extract<VisualView, { kind: "pressure" }>;

const G = 9.81;

/** 절대압력·게이지압력·대기압의 관계와 U자관 액주계의 높이차 */
export default function PressureGauge({ patm, fluid, rho, range }: Props) {
  const [P, setP] = useState(Math.round(Math.min(range[1], patm * 1.8)));
  const gauge = P - patm;
  const dh = (gauge * 1000) / (rho * G); // m

  // 왼쪽: 압력 눈금 막대
  const y = scale(0, range[1], 268, 26);
  const yt = ticks(y, 5);
  // 오른쪽: 액주계 (가장 큰 높이차가 110px)
  const dhMax = Math.max(Math.abs(range[0] - patm), Math.abs(range[1] - patm)) * 1000 / (rho * G);
  const k = 110 / dhMax;
  const mid = 212;
  const yL = mid + (dh * k) / 2; // 탱크 쪽 액면 (압력이 높으면 내려감)
  const yR = mid - (dh * k) / 2; // 대기 쪽 액면
  const bottom = 300;
  const up = gauge >= 0;

  return (
    <div className="grid gap-3">
      <svg viewBox="0 0 560 320" className="w-full max-w-[620px] justify-self-center" role="img" aria-label="압력 관계와 액주계">
        {/* 눈금 막대 */}
        <g className="text-[11px]">
          {yt.map((t) => (
            <g key={t}>
              <line x1={70} x2={76} y1={y(t)} y2={y(t)} className="stroke-mute" />
              <text x={64} y={y(t) + 4} textAnchor="end" className="fill-mute">
                {t}
              </text>
            </g>
          ))}
          <line x1={76} x2={76} y1={y(0)} y2={y(range[1])} className="stroke-mute" />
          <text x={22} y={147} transform="rotate(-90 22 147)" textAnchor="middle" className="fill-ink text-[12px] font-medium">
            압력 [kPa]
          </text>
        </g>
        <line x1={76} x2={250} y1={y(0)} y2={y(0)} className="stroke-ink" strokeWidth={2} />
        <text x={250} y={y(0) + 15} textAnchor="end" className="fill-ink text-[11px]">
          완전 진공 (P = 0)
        </text>
        <line x1={76} x2={250} y1={y(patm)} y2={y(patm)} className="stroke-cool" strokeWidth={2} strokeDasharray="6 4" />
        <text x={250} y={y(patm) - 6} textAnchor="end" className="fill-cool text-[11px] font-medium">
          대기압 {patm} kPa
        </text>
        {/* 절대압력 화살표: 0에서 P까지 */}
        <line x1={110} x2={110} y1={y(0)} y2={y(P) + 7} className="stroke-ink" strokeWidth={3} />
        <path d={`M104,${y(P) + 8}L110,${y(P)}L116,${y(P) + 8}Z`} className="fill-ink" />
        <text x={102} y={(y(0) + y(P)) / 2} textAnchor="end" className="fill-ink text-[11px] font-bold" transform={`rotate(-90 102 ${(y(0) + y(P)) / 2})`}>
          절대압력
        </text>
        {/* 게이지압력(또는 진공압) 화살표: 대기압에서 P까지 */}
        {Math.abs(gauge) > range[1] * 0.01 && (
          <g className={up ? "fill-hot stroke-hot" : "fill-k-equation stroke-k-equation"}>
            <line x1={170} x2={170} y1={y(patm)} y2={y(P) + (up ? 7 : -7)} strokeWidth={3} />
            <path d={up ? `M164,${y(P) + 8}L170,${y(P)}L176,${y(P) + 8}Z` : `M164,${y(P) - 8}L170,${y(P)}L176,${y(P) - 8}Z`} stroke="none" />
            <text x={178} y={(y(patm) + y(P)) / 2 + 4} className="text-[11px] font-bold" stroke="none">
              {up ? "게이지압력" : "진공압"}
            </text>
          </g>
        )}
        <line x1={84} x2={250} y1={y(P)} y2={y(P)} className="stroke-hot" strokeWidth={1} />
        <circle cx={110} cy={y(P)} r={4} className="fill-hot" />

        {/* 탱크와 U자관 액주계 */}
        <rect x={300} y={110} width={90} height={110} rx={10} className="fill-cool/15 stroke-ink" strokeWidth={2} />
        <text x={345} y={160} textAnchor="middle" className="fill-ink text-[12px] font-medium">
          탱크
        </text>
        <text x={345} y={178} textAnchor="middle" className="fill-ink text-[12px]">
          P = {num(P)} kPa
        </text>
        <line x1={390} x2={450} y1={140} y2={140} className="stroke-ink" strokeWidth={2} />
        <line x1={390} x2={440} y1={150} y2={150} className="stroke-ink" strokeWidth={2} />
        <path d={`M440,150V${bottom}a24,24 0 0 0 48,0V40`} className="fill-none stroke-ink" strokeWidth={2} />
        <path d={`M450,140V${bottom}a14,14 0 0 0 28,0V40`} className="fill-none stroke-ink" strokeWidth={2} />
        {/* 액체 기둥 */}
        <path d={`M441,${yL}H449V${bottom}a15,15 0 0 0 30,0V${yR}H487V${bottom}a23,23 0 0 1 -46,0Z`} className="fill-k-equation/50" />
        <line x1={430} x2={500} y1={yL} y2={yL} className="stroke-mute" strokeDasharray="3 3" />
        <line x1={430} x2={520} y1={yR} y2={yR} className="stroke-mute" strokeDasharray="3 3" />
        {Math.abs(dh * k) > 6 && (
          <g className="fill-k-equation stroke-k-equation">
            <line x1={512} x2={512} y1={Math.min(yL, yR) + 4} y2={Math.max(yL, yR) - 4} strokeWidth={1.5} />
            <text x={518} y={mid + 4} className="text-[12px] font-bold" stroke="none">
              Δh
            </text>
          </g>
        )}
        <text x={464} y={30} textAnchor="middle" className="fill-mute text-[11px]">
          대기로 열림
        </text>
        <text x={464} y={318} textAnchor="middle" className="fill-mute text-[11px]">
          {fluid}
        </text>
      </svg>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium" htmlFor="p-abs">
          탱크 절대압력
        </label>
        <input id="p-abs" type="range" min={range[0]} max={range[1]} step={1} value={P} onChange={(e) => setP(+e.target.value)} className="min-w-[160px] flex-1 accent-hot" />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-xl bg-soft px-4 py-2.5 text-[15px]">
        <span>
          P<sub>abs</sub> = <b>{num(P)}</b> kPa
        </span>
        <span>
          {up ? (
            <>
              P<sub>gauge</sub> = P<sub>abs</sub> − P<sub>atm</sub> = <b>{num(gauge)}</b> kPa
            </>
          ) : (
            <>
              진공압 = P<sub>atm</sub> − P<sub>abs</sub> = <b>{num(-gauge)}</b> kPa
            </>
          )}
        </span>
        <span>
          높이차 Δh = |P − P<sub>atm</sub>| / ρg = <b>{num(Math.abs(dh) * 100, 3)}</b> cm ({fluid}, ρ = {rho} kg/m³)
        </span>
      </div>
    </div>
  );
}
