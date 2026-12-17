"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clamp, interp, lerp, num, pathD, scale } from "@/lib/plot";
import type { Series, VisualView } from "@/lib/view";
import Axes from "./Axes";

type Props = Extract<VisualView, { kind: "piston" }>;
type Phase = { phase: string; x?: number; sat: boolean };

const TOL = 0.006; // 포화압력과 같다고 볼 상대 오차
const SEG_MS = 2600; // 재생할 때 구간 하나에 걸리는 시간

const html = (s: string) => ({ __html: s });

/** 포화표에서 온도 T의 포화압력·포화액/포화증기 비체적 (지수적으로 변하는 값은 로그 보간) */
function satAt(tb: Series, T: number) {
  return { P: interp(tb.T, tb.P, T, true), vf: interp(tb.T, tb.vf, T), vg: interp(tb.T, tb.vg, T, true) };
}

/** 압력·온도·비체적으로 상을 정합니다. */
function classify(tb: Series, Tc: number, P: number, T: number, v: number): Phase {
  if (T >= Tc) return { phase: "과열증기", sat: false };
  const s = satAt(tb, T);
  if (P > s.P * (1 + TOL)) return { phase: "압축액", sat: false };
  if (P < s.P * (1 - TOL)) return { phase: "과열증기", sat: false };
  const x = clamp((v - s.vf) / (s.vg - s.vf), 0, 1);
  if (x < 0.003) return { phase: "포화액", x: 0, sat: true };
  if (x > 0.997) return { phase: "포화증기", x: 1, sat: true };
  return { phase: "포화 혼합물", x, sat: true };
}

const PHASE_STYLE: Record<string, string> = {
  압축액: "bg-cool text-white",
  포화액: "bg-cool text-white",
  "포화 혼합물": "bg-k-equation text-white",
  포화증기: "bg-hot text-white",
  과열증기: "bg-hot text-white",
};

/** 피스톤-실린더 과정: 슬라이더로 상태를 옮기면 피스톤 그림과 T-v(또는 P-v) 선도가 함께 움직입니다. */
export default function PistonProcess({ id, diagram, stops, table: tb, states }: Props) {
  const N = states.length;
  const Tc = tb.T[tb.T.length - 1];
  const Pc = tb.P[tb.P.length - 1];
  const [s, setS] = useState(0); // 0 … N-1 (상태 번호 사이의 실수)
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);

  const ends = useMemo(() => states.map((st) => classify(tb, Tc, st.P, st.T, st.v)), [states, tb, Tc]);
  /** 두 끝이 모두 포화 상태이고 온도가 바뀌는 구간은 포화선을 따라 압력도 바뀝니다. */
  const satSeg = useMemo(() => states.slice(1).map((b, i) => ends[i].sat && ends[i + 1].sat && b.T !== states[i].T), [states, ends]);

  const at = (sv: number) => {
    const i = Math.min(Math.floor(sv), N - 2);
    const f = sv - i;
    const a = states[i];
    const b = states[i + 1];
    const v = Math.exp(lerp(Math.log(a.v), Math.log(b.v), f));
    const T = lerp(a.T, b.T, f);
    const P = satSeg[i] ? satAt(tb, T).P : lerp(a.P, b.P, f);
    return { i, P, T, v, ...classify(tb, Tc, P, T, v) };
  };
  const cur = at(s);

  // 재생: 현재 위치에서 끝까지 일정한 속도로
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setS((x) => {
        const nx = Math.min(N - 1, x + dt / SEG_MS);
        if (nx >= N - 1) setPlaying(false);
        return nx;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, N]);

  const play = () => {
    if (s >= N - 1 - 1e-6) setS(0);
    setPlaying((p) => !p);
  };

  // ── 선도 ──
  const W = 440;
  const H = 320;
  const vs = states.map((st) => st.v);
  const vx = scale(Math.min(...vs, 0.001) * 0.8, Math.max(...vs) * 4, 62, W - 14, true);
  const isTv = diagram === "Tv";
  const Ts = states.map((st) => st.T);
  const Ps = states.map((st) => st.P);
  const yS = isTv
    ? scale(Math.min(0, Math.min(...Ts) - 10), Math.max(Tc + 30, Math.max(...Ts) + 30), H - 46, 14)
    : scale(Math.min(...Ps) / 3, Math.max(Pc * 1.5, Math.max(...Ps) * 3), H - 46, 14, true);
  const yOf = (P: number, T: number) => yS(isTv ? T : P);

  const left = tb.T.map((T, k) => [vx(tb.vf[k]), yOf(tb.P[k], T)] as [number, number]);
  const right = tb.T.map((T, k) => [vx(tb.vg[k]), yOf(tb.P[k], T)] as [number, number]).reverse();
  const dome = pathD([...left, ...right]);

  const samples: [number, number][] = [];
  for (let k = 0; k <= (N - 1) * 60; k++) {
    const st = at(k / 60);
    samples.push([vx(st.v), yOf(st.P, st.T)]);
  }
  const doneIdx = Math.round(s * 60);
  const clip = `clip-${id}`;
  // 영역 이름 위치: 포화표 중간쯤 온도
  const mid = Math.floor(tb.T.length * 0.45);
  const midY = yOf(tb.P[mid], tb.T[mid]);

  // ── 피스톤 그림 ──
  const base = 286; // 실린더 바닥
  const hMin = 30;
  const hMax = 196;
  const vLo = Math.min(...vs);
  const vHi = Math.max(...vs, stops ?? 0);
  const hOf = (v: number) => (vHi === vLo ? hMax : lerp(hMin, hMax, (Math.log(v) - Math.log(vLo)) / (Math.log(vHi) - Math.log(vLo))));
  const gasH = hOf(cur.v);
  const liqH =
    cur.phase === "압축액" || cur.phase === "포화액"
      ? gasH
      : cur.x !== undefined
        ? Math.min(gasH, (1 - cur.x) * hOf(Math.max(satAt(tb, cur.T).vf, vLo)))
        : 0;
  const pistonY = base - gasH - 14;
  const atStops = stops !== undefined && cur.v >= stops * (1 - 1e-3);
  const stopY = stops !== undefined ? base - hOf(stops) - 14 - 7 : 0;
  const note = states[Math.min(cur.i + 1, N - 1)].note;

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-start justify-center gap-3">
        <svg viewBox="0 0 190 340" className="w-[170px] flex-none" role="img" aria-label={`피스톤-실린더: ${cur.phase}`}>
          {/* 실린더 */}
          <path d={`M40,40V${base}H150V40`} className="fill-none stroke-ink" strokeWidth={3} />
          <rect x={42} y={base - gasH} width={106} height={gasH - liqH} className="fill-cool/15" />
          <rect x={42} y={base - liqH} width={106} height={liqH} className="fill-cool/55" />
          {cur.x !== undefined && cur.x > 0 && cur.x < 1 && (
            <g className="fill-white/80">
              {[60, 84, 108, 130].map((cx, k) => (
                <circle key={cx} cx={cx} cy={base - liqH * (0.35 + 0.15 * (k % 2))} r={2.5} />
              ))}
            </g>
          )}
          {/* 멈춤쇠 */}
          {stops !== undefined && (
            <g className="fill-ink">
              <rect x={42} y={stopY} width={12} height={7} />
              <rect x={136} y={stopY} width={12} height={7} />
            </g>
          )}
          {/* 피스톤과 추 */}
          <rect x={42} y={pistonY} width={106} height={14} rx={2} className="fill-mute" />
          <rect x={72} y={pistonY - 16} width={46} height={16} rx={2} className="fill-deep" />
          <text x={95} y={pistonY - 5} textAnchor="middle" className="fill-white text-[10px]">
            추
          </text>
          {/* 열 */}
          <g className="fill-hot">
            <path d={`M95,${base + 34}l-9,-14h5v-10h8v10h5z`} />
            <text x={112} y={base + 30} className="text-[13px] font-bold">
              Q
            </text>
          </g>
          {atStops && (
            <text x={95} y={24} textAnchor="middle" className="fill-hot text-[11px] font-bold">
              멈춤쇠에 닿음
            </text>
          )}
          <text x={95} y={base + 50} textAnchor="middle" className="fill-mute text-[10px]">
            높이는 로그 눈금
          </text>
        </svg>

        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-0 max-w-[520px] flex-[1_1_300px]" role="img" aria-label={`${isTv ? "T-v" : "P-v"} 선도`}>
          <defs>
            <clipPath id={clip}>
              <rect x={vx.r[0]} y={yS.r[1]} width={vx.r[1] - vx.r[0]} height={yS.r[0] - yS.r[1]} />
            </clipPath>
          </defs>
          <Axes x={vx} y={yS} xLabel="비체적 v [m³/kg] (로그 눈금)" yLabel={isTv ? "온도 T [°C]" : "압력 P [kPa] (로그)"} />
          <g clipPath={`url(#${clip})`}>
            <path d={dome} className="fill-k-equation/10 stroke-k-equation" strokeWidth={1.6} />
            <path d={pathD(samples)} className="fill-none stroke-hot/40" strokeWidth={2} strokeDasharray="5 4" />
            <path d={pathD(samples.slice(0, doneIdx + 1))} className="fill-none stroke-hot" strokeWidth={3} />
          </g>
          <circle cx={vx(tb.vf[tb.vf.length - 1])} cy={yOf(Pc, Tc)} r={3.5} className="fill-k-equation" />
          <text x={vx(tb.vf[tb.vf.length - 1]) + 7} y={yOf(Pc, Tc) - 4} className="fill-k-equation text-[11px]">
            임계점
          </text>
          <g className="text-[11px] font-medium">
            <text x={vx.r[0] + 6} y={midY - 30} className="fill-cool">
              압축액
            </text>
            <text x={vx(Math.sqrt(tb.vf[mid] * tb.vg[mid]))} y={midY + 22} textAnchor="middle" className="fill-k-equation">
              포화 혼합물
            </text>
            <text x={vx.r[1] - 6} y={yS.r[1] + 18} textAnchor="end" className="fill-hot">
              과열증기
            </text>
          </g>
          {states.map((st, k) => {
            // 이웃 상태점과 겹치지 않게 번갈아 왼쪽·오른쪽에 (왼쪽 축에 너무 가까우면 오른쪽)
            const sx = vx(st.v);
            const toLeft = k % 2 === 1 && sx - 16 > vx.r[0];
            return (
              <g key={k}>
                <circle cx={sx} cy={yOf(st.P, st.T)} r={4} className="fill-page stroke-ink" strokeWidth={1.5} />
                <text x={sx + (toLeft ? -8 : 7)} y={yOf(st.P, st.T) + (toLeft ? 4 : k % 2 ? 15 : -7)} textAnchor={toLeft ? "end" : "start"} className="fill-ink text-[11px] font-bold">
                  {st.label}
                </text>
              </g>
            );
          })}
          <circle cx={vx(cur.v)} cy={yOf(cur.P, cur.T)} r={6.5} className="fill-hot stroke-page" strokeWidth={2} />
        </svg>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={play} className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:border-hot">
          {playing ? "❚❚ 멈춤" : "▶ 가열 재생"}
        </button>
        <input
          type="range"
          min={0}
          max={(N - 1) * 100}
          value={Math.round(s * 100)}
          onChange={(e) => {
            setPlaying(false);
            setS(+e.target.value / 100);
          }}
          aria-label="과정 진행"
          className="min-w-[160px] flex-1 accent-hot"
        />
        <span className="flex gap-1">
          {states.map((st, k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setPlaying(false);
                setS(k);
              }}
              aria-pressed={Math.abs(s - k) < 1e-6}
              className="rounded-full border border-line px-2.5 py-0.5 text-sm aria-pressed:border-hot aria-pressed:text-hot"
            >
              {st.label}
            </button>
          ))}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-soft px-4 py-2.5 text-[15px]">
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${PHASE_STYLE[cur.phase] ?? "bg-mute text-white"}`}>{cur.phase}</span>
        <span>
          P = <b>{num(cur.P)}</b> kPa
        </span>
        <span>
          T = <b>{num(cur.T, 4)}</b> °C
        </span>
        <span>
          v = <b>{num(cur.v)}</b> m³/kg
        </span>
        {cur.x !== undefined && (
          <span>
            건도 x = <b>{num(cur.x, 3)}</b>
          </span>
        )}
        {note && <span className="basis-full text-sm text-mute" dangerouslySetInnerHTML={html(note)} />}
      </div>
    </div>
  );
}
