"use client";

import { BLANK_LABEL } from "@/lib/quiz/instance";
import type { BlankItem } from "@/lib/quiz/types";
import { MAP_H, MAP_W, mapLayout, nodeWidth } from "@/lib/mapLayout";
import { KIND_STYLE } from "@/lib/ui";

/**
 * 빈칸 맵: 가린 노드는 (가)·(나)… 로 표시합니다. 채점 후에는 맞으면 초록, 틀리면 빨강 테두리로 정답 용어를 보여 줍니다.
 */
export default function BlankMap({
  item,
  hidden,
  filled,
  parts,
}: {
  item: BlankItem;
  hidden: string[];
  /** 노드 id → 고른 용어 */
  filled: Record<string, string>;
  /** 채점 결과(가린 노드 순서) */
  parts?: boolean[];
}) {
  const { pos } = mapLayout(item.map);
  return (
    <div className="overflow-x-auto rounded-2xl bg-soft p-2">
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} aria-label="빈칸이 있는 키워드 맵" className="block w-full min-w-[560px]">
        {item.map.edges.map(([a, b, l, cond]) => {
          const [x1, y1] = pos[a];
          const [x2, y2] = pos[b];
          return (
            <g key={`${a}-${b}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className={`stroke-mute/45 stroke-[1.5] ${cond ? "[stroke-dasharray:6_5]" : ""}`} />
              {l && (
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle" className="fill-mute text-[13px]">
                  {l}
                </text>
              )}
            </g>
          );
        })}
        {item.map.nodes.map((n) => {
          const t = item.terms[n.k];
          const [x, y] = pos[n.k];
          const h = hidden.indexOf(n.k);
          if (h < 0) {
            const w = nodeWidth(t.term);
            const ks = KIND_STYLE[t.kind];
            return (
              <g key={n.k}>
                <rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} className={`fill-page stroke-2 ${ks.stroke} ${ks.dashed ? "[stroke-dasharray:4_3]" : ""}`} />
                <text x={x} y={y + 6} textAnchor="middle" className="fill-ink text-base font-medium">
                  {t.term}
                </text>
              </g>
            );
          }
          const state = parts ? (parts[h] ? "ok" : "bad") : filled[n.k] ? "filled" : "empty";
          const label = parts ? t.term : (filled[n.k] ?? "");
          const w = Math.max(nodeWidth(label) + 40, 110);
          const rect = {
            empty: "fill-page stroke-hot stroke-2 [stroke-dasharray:5_4]",
            filled: "fill-cool/15 stroke-cool stroke-2",
            ok: "fill-ok/15 stroke-ok stroke-[2.5]",
            bad: "fill-bad/12 stroke-bad stroke-[2.5]",
          }[state];
          return (
            <g key={n.k}>
              <rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} className={rect} />
              <text x={x - w / 2 + 14} y={y + 6} className="fill-hot text-[15px] font-bold">
                {BLANK_LABEL[h]}
              </text>
              <text x={x + 14} y={y + 6} textAnchor="middle" className="fill-ink text-base font-medium">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
