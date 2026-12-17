"use client";

import { useState } from "react";
import type { Chapter } from "@/content/types";

const W = 860;
const H = 470;
const PX = 70;
const PY = 30;

/** 키워드 맵: 노드나 버튼을 누르면 정의와 연결된 개념을 보여줍니다. desc는 수식 렌더링된 HTML입니다. */
export default function KeywordMap({ keywords, map }: Pick<Chapter, "keywords" | "map">) {
  const [sel, setSel] = useState(map.nodes[0].k);
  const kw = (id: string) => keywords.find((k) => k.id === id)!;

  const pos: Record<string, [number, number]> = {};
  for (const n of map.nodes) pos[n.k] = [PX + n.x * (W - 2 * PX), PY + n.y * (H - 2 * PY)];

  const near = new Set<string>();
  for (const [a, b] of map.edges) if (a === sel || b === sel) near.add(a).add(b);

  const links = map.edges
    .filter(([a, b]) => a === sel || b === sel)
    .map(([a, b, l]) => `${kw(a === sel ? b : a).term}${l ? ` (${l})` : ""}`);

  const k = kw(sel);

  return (
    <div className="kmap">
      <div className="mapbox">
        <svg viewBox={`0 0 ${W} ${H}`} aria-label="키워드 맵">
          {map.edges.map(([a, b, l]) => {
            const [x1, y1] = pos[a];
            const [x2, y2] = pos[b];
            const on = a === sel || b === sel;
            return (
              <g key={`${a}-${b}`} className={`edge${on ? " on" : ""}`}>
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
            const t = kw(n.k).term;
            const [x, y] = pos[n.k];
            const w = t.length * 17 + 30;
            const cls = n.k === sel ? " on" : near.has(n.k) ? " near" : "";
            return (
              <g
                key={n.k}
                className={`node${cls}`}
                tabIndex={0}
                role="button"
                aria-label={t}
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
                  {t}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="kside">
        <div className="def" aria-live="polite">
          <h4>{k.term}</h4>
          <p className="en">{k.en}</p>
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
