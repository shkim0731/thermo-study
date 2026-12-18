"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, interp, invert, num, pathD, scale } from "@/lib/plot";
import type { Series, VisualView } from "@/lib/view";
import Axes from "./Axes";
import { CurDot, DASH } from "./kit";

type Props = Extract<VisualView, { kind: "phase" }>;

const NEAR = 0.012; // log10 P 차이가 이보다 작으면 경계선 위로 봅니다
const T_MIN = -40;
const T_MAX = 420;
const P_MIN = 0.01;
const P_MAX = 1e5;


const PHASE_STYLE: Record<string, string> = {
  고체: "bg-mute text-white",
  액체: "bg-cool text-white",
  "증기(기체)": "bg-hot text-white",
  "초임계 유체": "bg-k-equation text-white",
};

/** P-T 상평형도: 온도·압력을 바꾸거나 그림을 눌러 그 상태의 상을 찾습니다. */
export default function PhaseDiagram({ id, sat, sub, fusion, scenes }: Props) {
  const Tt = sat.T[0];
  const Pt = sat.P[0];
  const Tc = sat.T[sat.T.length - 1];
  const Pc = sat.P[sat.P.length - 1];
  const [T, setT] = useState(25);
  const [P, setP] = useState(101.3);
  const [scene, setScene] = useState<number | null>(null);
  const raf = useRef(0);

  // 장면 재생: 시작 상태에서 끝 상태로 (압력은 로그로) 4초 동안
  useEffect(() => {
    if (scene === null) return;
    const sc = scenes[scene];
    const t0 = performance.now();
    const tick = (now: number) => {
      const f = clamp((now - t0) / 4000, 0, 1);
      setT(sc.from[0] + (sc.to[0] - sc.from[0]) * f);
      setP(10 ** (Math.log10(sc.from[1]) + (Math.log10(sc.to[1]) - Math.log10(sc.from[1])) * f));
      if (f < 1) raf.current = requestAnimationFrame(tick);
      else setScene(null);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [scene, scenes]);

  const W = 560;
  const H = 360;
  const x = scale(T_MIN, T_MAX, 64, W - 16);
  const y = scale(P_MIN, P_MAX, H - 46, 14, true);
  const xy = (s: Series): [number, number][] => s.T.map((t, k) => [x(t), y(s.P[k])]);

  const vap = xy(sat);
  const subl = sub ? xy(sub) : [];
  // 융해선: 표가 없으면 삼중점에서 수직선
  const fus = fusion ? xy(fusion) : [[x(Tt), y(Pt)] as [number, number], [x(Tt), y(P_MAX)] as [number, number]];
  const fusTop = fus[fus.length - 1];
  const corner = (t: number, p: number): [number, number] => [x(t), y(p)];

  const solid = [corner(T_MIN, P_MAX), ...[...fus].reverse(), ...[...subl].reverse(), corner(T_MIN, P_MIN)];
  const liquid = [...fus, corner(Tc, P_MAX), corner(Tc, Pc), ...[...vap].reverse()];
  const vapor = [corner(T_MIN, P_MIN), ...subl, ...vap, corner(T_MAX, Pc), corner(T_MAX, P_MIN)];
  const superC = [corner(Tc, Pc), corner(Tc, P_MAX), corner(T_MAX, P_MAX), corner(T_MAX, Pc)];

  // 상 판정
  const lp = Math.log10(P);
  let phase: string;
  let line: string | undefined;
  if (T >= Tc && P >= Pc) phase = "초임계 유체";
  else if (P >= Pt) {
    const Tf = fusion ? interp(fusion.P, fusion.T, P) : Tt;
    const Ps = T < Tc ? interp(sat.T, sat.P, Math.max(T, Tt), true) : Infinity;
    if (Math.abs(T - Tf) < 0.6) line = "융해선: 고체와 액체가 함께 있음";
    else if (T > Tt && T < Tc && Math.abs(lp - Math.log10(Ps)) < NEAR) line = "증발선: 포화 상태 (액체 + 증기)";
    phase = T < Tf ? "고체" : P > Ps ? "액체" : "증기(기체)";
  } else {
    const Pb = T < Tt ? (sub ? interp(sub.T, sub.P, T, true) : Pt) : interp(sat.T, sat.P, T, true);
    if (Math.abs(lp - Math.log10(Pb)) < NEAR) line = T < Tt ? "승화선: 고체와 증기가 함께 있음" : "증발선: 포화 상태 (액체 + 증기)";
    phase = P > Pb ? (T < Tt ? "고체" : "액체") : "증기(기체)";
  }
  if (Math.abs(T - Tt) < 1 && Math.abs(lp - Math.log10(Pt)) < 0.05) line = "삼중점: 세 상이 함께 있음";
  const Psat = T > Tt && T < Tc ? interp(sat.T, sat.P, T, true) : undefined;

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    setScene(null);
    setT(clamp(invert(x, p.x), T_MIN, T_MAX));
    setP(clamp(invert(y, p.y), P_MIN, P_MAX));
  };

  return (
    <div className="grid gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[640px] cursor-crosshair touch-none justify-self-center" onPointerDown={pick} role="img" aria-label={`P-T 상평형도: ${phase}`}>
        <defs>
          <clipPath id={`clip-${id}`}>
            <rect x={x.r[0]} y={y.r[1]} width={x.r[1] - x.r[0]} height={y.r[0] - y.r[1]} />
          </clipPath>
        </defs>
        <g clipPath={`url(#clip-${id})`}>
          <path d={`${pathD(solid)}Z`} className="fill-mute/15" />
          <path d={`${pathD(liquid)}Z`} className="fill-cool/15" />
          <path d={`${pathD(vapor)}Z`} className="fill-hot/10" />
          <path d={`${pathD(superC)}Z`} className="fill-k-equation/10" />
        </g>
        <Axes x={x} y={y} xLabel="온도 T [°C]" yLabel="압력 P [kPa] (로그 눈금)" />
        <g clipPath={`url(#clip-${id})`}>
          <line x1={x(T_MIN)} x2={x(T_MAX)} y1={y(101.325)} y2={y(101.325)} className="stroke-mute" strokeDasharray={DASH.aux} />
          <path d={pathD(vap)} className="fill-none stroke-k-equation" strokeWidth={2} />
          {subl.length > 0 && <path d={pathD(subl)} className="fill-none stroke-k-equation" strokeWidth={2} />}
          <path d={pathD(fus)} className="fill-none stroke-k-equation" strokeWidth={2} />
          <path d={`M${x(Tc)},${y(Pc)}V${y(P_MAX)}M${x(Tc)},${y(Pc)}H${x(T_MAX)}`} className="stroke-mute" strokeDasharray={DASH.aux} />
        </g>
        <g className="text-[12px] font-bold">
          <text x={x(-30)} y={y(3000)} className="fill-mute">
            고체
          </text>
          <text x={x(120)} y={y(8000)} className="fill-cool">
            액체
          </text>
          <text x={x(250)} y={y(1)} className="fill-hot">
            증기
          </text>
          <text x={x(T_MAX) - 6} y={y(P_MAX) + 18} textAnchor="end" className="fill-k-equation">
            초임계
          </text>
        </g>
        <g className="text-[11px]">
          <text x={x(T_MAX) - 6} y={y(101.325) - 5} textAnchor="end" className="fill-mute">
            1기압
          </text>
          <text x={x(200)} y={y(1553.8) + 18} className="fill-k-equation" transform={`rotate(-27 ${x(200)} ${y(1553.8) + 18})`}>
            증발선
          </text>
          <text x={fusTop[0] + 12} y={fusTop[1] + 44} className="fill-k-equation">
            융해선
          </text>
          {sub && (
            <text x={x(-36)} y={y(0.03)} className="fill-k-equation">
              승화선
            </text>
          )}
        </g>
        <circle cx={x(Tt)} cy={y(Pt)} r={4} className="fill-k-equation" />
        <text x={x(Tt) + 7} y={y(Pt) + 15} className="fill-k-equation text-[11px] font-medium">
          삼중점 ({Tt} °C, {Pt} kPa)
        </text>
        <circle cx={x(Tc)} cy={y(Pc)} r={4} className="fill-k-equation" />
        <text x={x(Tc) - 7} y={y(Pc) - 8} textAnchor="end" className="fill-k-equation text-[11px] font-medium">
          임계점 ({Tc} °C, {num(Pc / 1000, 4)} MPa)
        </text>
        <CurDot x={x(T)} y={y(P)} />
      </svg>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm">
          <span className="w-12 font-medium">온도</span>
          <input
            type="range"
            min={T_MIN}
            max={T_MAX}
            step={0.5}
            value={T}
            onChange={(e) => {
              setScene(null);
              setT(+e.target.value);
            }}
            className="flex-1 accent-hot"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="w-12 font-medium">압력</span>
          <input
            type="range"
            min={Math.log10(P_MIN)}
            max={Math.log10(P_MAX)}
            step={0.005}
            value={Math.log10(P)}
            onChange={(e) => {
              setScene(null);
              setP(10 ** +e.target.value);
            }}
            className="flex-1 accent-hot"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {scenes.map((sc, k) => (
          <button key={k} type="button" onClick={() => setScene(k)} aria-pressed={scene === k} className="rounded-lg border border-line px-3 py-1.5 text-sm hover:border-hot aria-pressed:border-hot aria-pressed:text-hot">
            ▶ {sc.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-soft px-4 py-2.5 text-[15px]">
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${PHASE_STYLE[phase]}`}>{phase}</span>
        <span>
          T = <b>{num(T, 3)}</b> °C
        </span>
        <span>
          P = <b>{num(P, 3)}</b> kPa
        </span>
        {Psat !== undefined && (
          <span className="text-mute">
            이 온도의 포화압력 P<sub>sat</sub> = {num(Psat, 4)} kPa
          </span>
        )}
        {line && <span className="basis-full text-sm font-medium text-k-equation">{line}</span>}
      </div>
    </div>
  );
}
