"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CARD_H, CARD_W, type GridEdge, type GridNode, mapLayout } from "@/lib/mapLayout";

const TIP = { down: "l-4.5,-8h9Z", up: "l-4.5,8h9Z", right: "l-8,-4.5v9Z", left: "l8,-4.5v9Z" };

/**
 * 계층형 맵의 틀: 격자에 놓인 상자(HTML)와 그 사이를 잇는 꺾은선(SVG).
 * 상자 안의 내용은 card가 그립니다. 좁은 화면에서는 줄여 보이고, 그래도 넘치면 가로로 밉니다.
 */
export default function MapDiagram({
  nodes,
  edges,
  sel,
  label,
  card,
}: {
  nodes: readonly GridNode[];
  edges: readonly GridEdge[];
  /** 강조할 노드: 이 노드에 닿는 선을 진하게 그립니다 */
  sel?: string;
  label: string;
  card: (k: string) => ReactNode;
}) {
  const { W, H, box, paths } = useMemo(() => mapLayout(nodes, edges), [nodes, edges]);
  const outer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => setZoom(Math.min(1, Math.max(0.58, (el.clientWidth - 18) / W)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W]);

  // 강조한 선이 위에 오도록 나중에 그립니다.
  const ordered = [...paths].sort((p, q) => +(p.a === sel || p.b === sel) - +(q.a === sel || q.b === sel));

  return (
    <div ref={outer} className="overflow-x-auto rounded-2xl bg-soft p-2">
      <div className="relative mx-auto" style={{ width: W, height: H, zoom }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="absolute inset-0" role="img" aria-label={label}>
          {ordered.map((p) => {
            const on = p.a === sel || p.b === sel;
            return (
              <g key={`${p.a}-${p.b}`}>
                <path
                  d={p.d}
                  strokeLinejoin="round"
                  className={`fill-none ${on ? "stroke-hot stroke-[2.2]" : "stroke-mute/70 stroke-[1.5]"} ${p.cond ? "[stroke-dasharray:6_5]" : ""}`}
                />
                <path d={`M${p.tip.x},${p.tip.y}${TIP[p.tip.dir]}`} className={on ? "fill-hot" : "fill-mute"} />
              </g>
            );
          })}
          {ordered.map(
            (p) =>
              p.label && (
                <text
                  key={`${p.a}-${p.b}`}
                  x={p.text.x}
                  y={p.text.y}
                  textAnchor={p.text.anchor}
                  className={`stroke-soft stroke-[4px] text-[11.5px] [paint-order:stroke] ${p.a === sel || p.b === sel ? "fill-hot font-bold" : "fill-mute"}`}
                >
                  {p.label}
                </text>
              ),
          )}
        </svg>
        {nodes.map((n) => (
          <div key={n.k} className="absolute" style={{ left: box[n.k].x, top: box[n.k].y, width: CARD_W, height: CARD_H }}>
            {card(n.k)}
          </div>
        ))}
      </div>
    </div>
  );
}
