"use client";

import { useEffect, useMemo, useState } from "react";
import type { KeywordMap as MapData } from "@/lib/content/schema";
import { MAP_H, MAP_PX, MAP_PY, MAP_W, mapLayout, nodeWidth } from "@/lib/mapLayout";
import { hint, KIND_LABEL, KIND_STYLE, kindBadge } from "@/lib/ui";
import type { KeywordView } from "@/lib/view";

const W = MAP_W;
const H = MAP_H;
const PX = MAP_PX;
const PY = MAP_PY;
const layout = mapLayout;

const chip =
  "min-h-10 rounded-full border border-line bg-page px-3.5 py-2 text-sm text-ink aria-pressed:border-hot aria-pressed:bg-hot aria-pressed:text-white";

/**
 * 키워드 맵: 노드나 버튼을 누르면 정의·대표 수식·연결 관계·관련 섹션·관련 문제를 보여 줍니다.
 * scope="module"이면 모듈 맵으로 보고 키워드가 나온 챕터 링크를 함께 보여 줍니다.
 */
export default function KeywordMap({ keywords, map, scope = "chapter" }: { keywords: KeywordView[]; map: MapData; scope?: "chapter" | "module" }) {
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
  const kinds = [...new Set(map.nodes.map((n) => kw(n.k).kind))];

  return (
    <div className="grid gap-4">
      <div className="overflow-x-auto rounded-2xl bg-soft p-2">
        <svg viewBox={`0 0 ${W} ${H}`} aria-label="키워드 맵" className="block w-full min-w-[560px]">
          {map.edges.map(([a, b, l, cond]) => {
            const [x1, y1] = pos[a];
            const [x2, y2] = pos[b];
            const on = a === sel || b === sel;
            return (
              <g key={`${a}-${b}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={`${on ? "stroke-hot stroke-[2.2]" : "stroke-mute/45 stroke-[1.5]"} ${cond ? "[stroke-dasharray:6_5]" : ""}`}
                />
                {l && (
                  <text
                    x={(x1 + x2) / 2}
                    y={(y1 + y2) / 2 - 6}
                    textAnchor="middle"
                    className={`text-[13px] ${on ? "fill-hot font-bold" : "fill-mute"}`}
                  >
                    {l}
                  </text>
                )}
              </g>
            );
          })}
          {map.nodes.map((n) => {
            const kd = kw(n.k);
            const [x, y] = pos[n.k];
            const w = nodeWidth(kd.term);
            const on = n.k === sel;
            const ks = KIND_STYLE[kd.kind];
            const rect = on
              ? "fill-hot stroke-hot stroke-2"
              : `fill-page ${ks.stroke} ${near.has(n.k) ? "stroke-3" : "stroke-2"} ${ks.dashed ? "[stroke-dasharray:4_3]" : ""}`;
            return (
              <g
                key={n.k}
                className="group cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${kd.term} (${KIND_LABEL[kd.kind]})`}
                aria-pressed={on}
                onClick={() => setSel(n.k)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSel(n.k);
                  }
                }}
              >
                <rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} className={`${rect} group-focus-visible:stroke-hot group-focus-visible:stroke-3`} />
                <text x={x} y={y + 6} textAnchor="middle" className={`text-base font-medium ${on ? "fill-white" : "fill-ink"}`}>
                  {kd.term}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ul className="-mt-1 m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-[13px] text-mute" aria-label="노드 종류">
        {kinds.map((kd) => (
          <li key={kd} className="flex items-center gap-1.5">
            <span
              className={`inline-block h-2.5 w-3.5 rounded-[5px] border-2 border-current ${KIND_STYLE[kd].text} ${KIND_STYLE[kd].dashed ? "border-dashed" : ""}`}
            />
            {KIND_LABEL[kd]}
          </li>
        ))}
        {map.edges.some((e) => e[3]) && (
          <li className="flex items-center gap-1.5">
            <span className="inline-block w-3.5 border-t-2 border-dashed border-mute" />
            조건 관계
          </li>
        )}
      </ul>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-line p-[18px]" aria-live="polite">
          <p className={`${kindBadge(k.kind)} mb-1.5`}>{KIND_LABEL[k.kind]}</p>
          <h4 className="m-0 text-[22px]">{k.term}</h4>
          <p className="mb-2.5 text-sm text-mute">{k.en}</p>
          {k.eq && <p className="mt-1 mb-2" dangerouslySetInnerHTML={{ __html: k.eq }} />}
          <p className="m-0" dangerouslySetInnerHTML={{ __html: k.desc }} />
          {k.image && (
            // 정적 export에서도 그대로 쓰도록 next/image 대신 img를 씁니다.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.image} alt={`${k.term} 도식`} className="mt-3 max-h-56 w-full rounded-xl bg-white object-contain p-2" />
          )}
          <dl className="mt-3 grid gap-1.5 text-sm">
            {links.length > 0 && <Row label="연결">{links.join(" · ")}</Row>}
            {scope === "module" && (
              <Row label="챕터">
                <a href={k.chapter.href}>{k.chapter.label}</a>
              </Row>
            )}
            {k.sections.length > 0 && (
              <Row label="관련 섹션">
                <LinkList items={k.sections} />
              </Row>
            )}
            {k.questions.length > 0 && (
              <Row label="관련 문제">
                <LinkList items={k.questions} />
              </Row>
            )}
          </dl>
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            {map.nodes.map(({ k: id }) => kw(id)).map((x) => (
              <button key={x.id} className={chip} aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>
                {x.term}
              </button>
            ))}
          </div>
          <p className={`${hint} mt-2.5`}>맵의 키워드나 버튼을 누르면 정의와 연결된 개념이 표시됩니다.</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5em_1fr] gap-2">
      <dt className="font-bold text-mute">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

function LinkList({ items }: { items: { href: string; label: string }[] }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {items.map((x) => (
        <a key={x.href} href={x.href}>
          {x.label}
        </a>
      ))}
    </span>
  );
}
