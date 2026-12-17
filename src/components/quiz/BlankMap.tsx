"use client";

import MapDiagram from "@/components/MapDiagram";
import { BLANK_LABEL } from "@/lib/quiz/instance";
import type { BlankItem } from "@/lib/quiz/types";
import { KIND_STYLE, mapCard } from "@/lib/ui";

const STATE = {
  empty: "border-dashed border-hot",
  filled: "border-cool bg-cool/15",
  ok: "border-ok bg-ok/15",
  bad: "border-bad bg-bad/12",
};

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
  const notes = Object.fromEntries(item.map.nodes.map((n) => [n.k, n.note]));
  return (
    <MapDiagram
      nodes={item.map.nodes}
      edges={item.map.edges}
      label="빈칸이 있는 키워드 맵"
      card={(id) => {
        const t = item.terms[id];
        const h = hidden.indexOf(id);
        if (h < 0) {
          const ks = KIND_STYLE[t.kind];
          return (
            <div className={`${mapCard} ${ks.border} ${ks.dashed ? "border-dashed" : ""}`}>
              <span className="block text-[15px] leading-tight font-bold text-ink">{t.term}</span>
              {notes[id] && <span className="mt-0.5 block text-[12.5px] leading-snug text-mute" dangerouslySetInnerHTML={{ __html: notes[id]! }} />}
            </div>
          );
        }
        const state = parts ? (parts[h] ? "ok" : "bad") : filled[id] ? "filled" : "empty";
        return (
          <div className={`${mapCard} ${STATE[state]}`}>
            <span className="block text-[15px] leading-tight font-bold text-hot">{BLANK_LABEL[h]}</span>
            <span className="mt-0.5 block text-[15px] leading-tight font-medium text-ink">{parts ? t.term : (filled[id] ?? "")}</span>
          </div>
        );
      }}
    />
  );
}
