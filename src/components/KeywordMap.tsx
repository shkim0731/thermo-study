"use client";

import { useEffect, useMemo, useState } from "react";
import type { KeywordMap as MapData } from "@/lib/content/schema";
import type { KeywordView } from "@/lib/view";

const W = 860;
const H = 470;
const PX = 70;
const PY = 30;

export const KIND_LABEL = { concept: "개념", law: "법칙", equation: "식", condition: "조건", application: "응용" } as const;

/** 좌표가 없는 노드는 원 둘레에 자동 배치합니다. 작성자가 다듬어 붙여 넣을 수 있게 콘솔에 좌표를 출력합니다. */
function layout(map: MapData) {
  const missing = map.nodes.filter((n) => n.x === undefined);
  const pos: Record<string, [number, number]> = {};
  map.nodes.forEach((n) => {
    let x = n.x;
    let y = n.y;
    if (x === undefined || y === undefined) {
      const i = missing.indexOf(n);
      const a = (2 * Math.PI * i) / missing.length - Math.PI / 2;
      x = +(0.5 + 0.42 * Math.cos(a)).toFixed(2);
      y = +(0.5 + 0.42 * Math.sin(a)).toFixed(2);
    }
    pos[n.k] = [PX + x * (W - 2 * PX), PY + y * (H - 2 * PY)];
  });
  return { pos, missing };
}

/** 키워드 맵: 노드나 버튼을 누르면 정의·대표 수식·연결 관계를 보여 줍니다. desc·eq는 렌더링된 HTML입니다. */
export default function KeywordMap({ keywords, map }: { keywords: KeywordView[]; map: MapData }) {
  const [sel, setSel] = useState(map.nodes[0].k);
  const kw = (id: string) => keywords.find((k) => k.id === id)!;
  const { pos, missing } = useMemo(() => layout(map), [map]);

  useEffect(() => {
    if (missing.length)
      console.info(
        "[키워드 맵] 좌표가 없어 자동 배치한 노드:\n" +
          missing
            .map((n) => {
              const [x, y] = pos[n.k];
              return `- { k: ${n.k}, x: ${((x - PX) / (W - 2 * PX)).toFixed(2)}, y: ${((y - PY) / (H - 2 * PY)).toFixed(2)} }`;
            })
            .join("\n"),
      );
  }, [missing, pos]);

  const near = new Set<string>();
  for (const [a, b] of map.edges) if (a === sel || b === sel) near.add(a).add(b);

  const links = map.edges
    .filter(([a, b]) => a === sel || b === sel)
    .map(([a, b, l, c]) => `${kw(a === sel ? b : a).term}${l ? ` (${l}${c ? ", 조건" : ""})` : ""}`);

  const k = kw(sel);
  const kinds = [...new Set(keywords.map((x) => x.kind))];

  return (
    <div className="kmap">
      <div className="mapbox">
        <svg viewBox={`0 0 ${W} ${H}`} aria-label="키워드 맵">
          {map.edges.map(([a, b, l, cond]) => {
            const [x1, y1] = pos[a];
            const [x2, y2] = pos[b];
            const on = a === sel || b === sel;
            return (
              <g key={`${a}-${b}`} className={`edge${on ? " on" : ""}${cond ? " cond" : ""}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
                {l && (
                  <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle">
                    {l}
                  </text>
                )}
              </g>
            );
          })}
          {map.nodes.map((n) => {
            const kd = kw(n.k);
            const [x, y] = pos[n.k];
            const w = kd.term.length * 17 + 30;
            const cls = n.k === sel ? " on" : near.has(n.k) ? " near" : "";
            return (
              <g
                key={n.k}
                className={`node k-${kd.kind}${cls}`}
                tabIndex={0}
                role="button"
                aria-label={`${kd.term} (${KIND_LABEL[kd.kind]})`}
                aria-pressed={n.k === sel}
                onClick={() => setSel(n.k)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSel(n.k);
                  }
                }}
              >
                <rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} />
                <text x={x} y={y + 6} textAnchor="middle">
                  {kd.term}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="legend" aria-label="노드 종류">
        {kinds.map((kd) => (
          <li key={kd} className={`k-${kd}`}>
            {KIND_LABEL[kd]}
          </li>
        ))}
        {map.edges.some((e) => e[3]) && <li className="cond">조건 관계</li>}
      </ul>
      <div className="kside">
        <div className="def" aria-live="polite">
          <p className={`kind k-${k.kind}`}>{KIND_LABEL[k.kind]}</p>
          <h4>{k.term}</h4>
          <p className="en">{k.en}</p>
          {k.eq && <p className="keq" dangerouslySetInnerHTML={{ __html: k.eq }} />}
          <p dangerouslySetInnerHTML={{ __html: k.desc }} />
          {links.length > 0 && <p className="hint">연결: {links.join(" · ")}</p>}
        </div>
        <div>
          <div className="gl">
            {keywords.map((x) => (
              <button key={x.id} className={x.id === sel ? "on" : ""} onClick={() => setSel(x.id)}>
                {x.term}
              </button>
            ))}
          </div>
          <p className="hint">맵의 키워드나 버튼을 누르면 정의와 연결된 개념이 표시됩니다.</p>
        </div>
      </div>
    </div>
  );
}
