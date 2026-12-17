"use client";

import { useState } from "react";
import { num, scale } from "@/lib/plot";
import type { VisualView } from "@/lib/view";

type Props = Extract<VisualView, { kind: "steady-flow" }>;
type Device = Props["devices"][number];

const html = (s: string) => ({ __html: s });

/** 장치 모양: 가운데(150, 80) 기준 */
function Body({ shape }: { shape: Device["shape"] }) {
  const cls = "fill-cool/15 stroke-ink";
  switch (shape) {
    case "nozzle":
      return <path d="M70,40L230,62V98L70,120Z" className={cls} strokeWidth={2} />;
    case "diffuser":
      return <path d="M70,62L230,40V120L70,98Z" className={cls} strokeWidth={2} />;
    case "turbine":
      return (
        <g>
          <path d="M80,62L220,30V130L80,98Z" className={cls} strokeWidth={2} />
          {[110, 140, 170, 200].map((x, k) => (
            <line key={x} x1={x} x2={x} y1={62 - k * 8} y2={98 + k * 8} className="stroke-mute" strokeWidth={2} />
          ))}
        </g>
      );
    case "compressor":
      return (
        <g>
          <path d="M80,30L220,62V98L80,130Z" className={cls} strokeWidth={2} />
          {[100, 130, 160, 190].map((x, k) => (
            <line key={x} x1={x} x2={x} y1={38 + k * 7} y2={122 - k * 7} className="stroke-mute" strokeWidth={2} />
          ))}
        </g>
      );
    case "pump":
      return (
        <g>
          <path d="M70,66H112M70,94H112M188,66H230M188,94H230" className="stroke-ink" strokeWidth={2} />
          <circle cx={150} cy={80} r={40} className={cls} strokeWidth={2} />
          <path d="M150,80m-24,0a24,24 0 1 1 24,24" className="fill-none stroke-mute" strokeWidth={2} />
        </g>
      );
    case "valve":
      return (
        <g>
          <rect x={70} y={62} width={160} height={36} className={cls} strokeWidth={2} />
          <path d="M138,62H162L150,77ZM138,98H162L150,83Z" className="fill-ink" />
        </g>
      );
    case "hex":
      return (
        <g>
          <rect x={80} y={42} width={140} height={76} rx={8} className="fill-hot/10 stroke-ink" strokeWidth={2} />
          <path d="M70,80H95l8,-20l14,40l14,-40l14,40l14,-40l14,40l14,-40l8,20H230" className="fill-none stroke-cool" strokeWidth={2.5} />
        </g>
      );
  }
}

/** 정상유동 장치: 고른 장치의 그림과 단위 질량당 에너지 수지 막대 */
export default function SteadyFlow({ devices }: Props) {
  const [sel, setSel] = useState(0);
  const d = devices[sel];
  const bars = [
    { label: "q", sub: "열", v: d.q, cls: "fill-hot" },
    { label: "−w", sub: "받은 일", v: -d.w, cls: "fill-k-equation" },
    { label: "Δh", sub: "엔탈피", v: d.dh, cls: "fill-cool" },
    { label: "Δke", sub: "운동E", v: d.dke, cls: "fill-k-application" },
  ];
  // 세로축: 0을 포함해 값이 있는 쪽만 (모두 0이면 ±1)
  const lo = Math.min(0, ...bars.map((b) => b.v));
  const hi = Math.max(0, ...bars.map((b) => b.v));
  const pad = Math.max(1, hi - lo) * 0.18;
  const y = scale(lo === 0 && hi === 0 ? -1 : lo - (lo < 0 ? pad : 0), hi === 0 && lo === 0 ? 1 : hi + (hi > 0 ? pad : 0), 192, 36);
  const xs = [52, 112, 212, 272];
  const allZero = bars.every((b) => b.v === 0);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="장치">
        {devices.map((dv, k) => (
          <button
            key={dv.name}
            type="button"
            role="tab"
            aria-selected={k === sel}
            onClick={() => setSel(k)}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-hot aria-selected:border-hot aria-selected:bg-hot/10 aria-selected:text-hot"
          >
            {dv.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-start justify-center gap-4">
        <svg viewBox="0 0 300 180" className="w-full max-w-[340px] flex-[1_1_260px]" role="img" aria-label={`${d.name} 그림`}>
          <Body shape={d.shape} />
          {/* 흐름: 입구 i → 출구 e */}
          <g className="fill-cool stroke-cool">
            <line x1={14} x2={62} y1={80} y2={80} strokeWidth={3} />
            <path d="M70,80l-10,-6v12z" stroke="none" />
            <line x1={232} x2={280} y1={80} y2={80} strokeWidth={3} />
            <path d="M290,80l-10,-6v12z" stroke="none" />
          </g>
          <text x={22} y={70} className="fill-cool text-[13px] font-bold">
            i
          </text>
          <text x={276} y={70} textAnchor="end" className="fill-cool text-[13px] font-bold">
            e
          </text>
          {/* 열 */}
          {d.q !== 0 && (
            <g className="fill-hot stroke-hot">
              <line x1={150} x2={150} y1={d.q > 0 ? 176 : 138} y2={d.q > 0 ? 146 : 168} strokeWidth={3} />
              <path d={d.q > 0 ? "M150,138l-6,10h12z" : "M150,176l-6,-10h12z"} stroke="none" />
              <text x={160} y={166} className="text-[12px] font-bold" stroke="none">
                q {d.q > 0 ? "들어옴" : "나감"}
              </text>
            </g>
          )}
          {/* 일 */}
          {d.w !== 0 && (
            <g className="fill-k-equation stroke-k-equation">
              <line x1={150} x2={150} y1={d.w > 0 ? 26 : 4} y2={d.w > 0 ? 10 : 20} strokeWidth={3} />
              <path d={d.w > 0 ? "M150,2l-6,10h12z" : "M150,28l-6,-10h12z"} stroke="none" />
              <text x={160} y={18} className="text-[12px] font-bold" stroke="none">
                w {d.w > 0 ? "나감 (축일 생산)" : "들어옴 (축일 소비)"}
              </text>
            </g>
          )}
        </svg>

        <svg viewBox="0 0 330 240" className="w-full max-w-[360px] flex-[1_1_280px]" role="img" aria-label="에너지 수지 막대">
          <text x={82} y={16} textAnchor="middle" className="fill-ink text-[12px] font-bold">
            q − w = {num(d.q - d.w, 4)}
          </text>
          <text x={242} y={16} textAnchor="middle" className="fill-ink text-[12px] font-bold">
            Δh + Δke = {num(d.dh + d.dke, 4)}
          </text>
          <text x={162} y={y(0) + 6} textAnchor="middle" className="fill-mute text-[22px] font-bold">
            =
          </text>
          <line x1={20} x2={310} y1={y(0)} y2={y(0)} className="stroke-mute" />
          {bars.map((b, k) => {
            const top = Math.min(y(0), y(b.v));
            const h = Math.abs(y(b.v) - y(0));
            return (
              <g key={b.label}>
                <rect x={xs[k] - 20} y={top} width={40} height={Math.max(h, 1.5)} rx={3} className={b.v === 0 ? "fill-mute/40" : b.cls} />
                <text x={xs[k]} y={b.v >= 0 ? top - 5 : top + h + 14} textAnchor="middle" className="fill-ink text-[11px]">
                  {num(b.v, 4)}
                </text>
                <text x={xs[k]} y={226} textAnchor="middle" className="fill-ink text-[13px] font-bold">
                  {b.label}
                </text>
                <text x={xs[k]} y={238} textAnchor="middle" className="fill-mute text-[9px]">
                  {b.sub}
                </text>
              </g>
            );
          })}
          {allZero && (
            <text x={165} y={y(0) - 30} textAnchor="middle" className="fill-hot text-[13px] font-bold">
              모든 항이 0 → hᵢ = hₑ
            </text>
          )}
          <text x={322} y={y(0) - 4} textAnchor="end" className="fill-mute text-[9px]">
            kJ/kg
          </text>
        </svg>
      </div>

      <div className="grid gap-1 rounded-xl bg-soft px-4 py-3 text-[15px]">
        <p className="m-0">
          <b>가정</b> <span dangerouslySetInnerHTML={html(d.assume)} />
        </p>
        <div className="overflow-x-auto [&_.katex-display]:my-1" dangerouslySetInnerHTML={html(d.eq)} />
        {d.note && <p className="m-0 text-sm text-mute" dangerouslySetInnerHTML={html(d.note)} />}
      </div>
    </div>
  );
}
