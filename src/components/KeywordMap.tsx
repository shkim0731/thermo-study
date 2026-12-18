"use client";

import { useState } from "react";
import { hint, KIND_LABEL, KIND_STYLE, kindBadge, mapCard } from "@/lib/ui";
import type { KeywordView, MapView } from "@/lib/view";
import MapDiagram from "./MapDiagram";

const chip =
  "min-h-10 rounded-full border border-line bg-page px-3.5 py-2 text-sm text-ink aria-pressed:border-hot aria-pressed:bg-hot aria-pressed:text-white";

/**
 * 키워드 맵(계층형 마인드맵): 위에서 아래로 상위 개념 → 하위 개념·응용 순으로 놓습니다.
 * 상자나 버튼을 누르면 요점·대표 수식·위아래 연결·관련 섹션·관련 문제를 보여 줍니다.
 * scope="module"이면 모듈 맵으로 보고 키워드가 나온 챕터 링크를 함께 보여 줍니다.
 */
export default function KeywordMap({ keywords, map, scope = "chapter" }: { keywords: KeywordView[]; map: MapView; scope?: "chapter" | "module" }) {
  const [sel, setSel] = useState(map.nodes[0].k);
  const kw = (id: string) => keywords.find((k) => k.id === id)!;
  const notes = Object.fromEntries(map.nodes.map((n) => [n.k, n.note]));

  const link = (id: string, l: string, cond: boolean) => `${kw(id).term}${l ? ` (${l}${cond ? ", 조건" : ""})` : ""}`;
  const parents = map.edges.filter((e) => e[1] === sel).map(([a, , l, c]) => link(a, l, !!c));
  const children = map.edges.filter((e) => e[0] === sel).map(([, b, l, c]) => link(b, l, !!c));

  const k = kw(sel);
  const kinds = [...new Set(map.nodes.map((n) => kw(n.k).kind))];

  return (
    <div className="grid gap-4">
      <MapDiagram
        nodes={map.nodes}
        edges={map.edges}
        sel={sel}
        label="키워드 맵"
        card={(id) => {
          const kd = kw(id);
          const ks = KIND_STYLE[kd.kind];
          return (
            <button
              type="button"
              aria-pressed={id === sel}
              aria-label={`${kd.term} (${KIND_LABEL[kd.kind]})`}
              onClick={() => setSel(id)}
              className={`${mapCard} cursor-pointer ${ks.border} ${ks.dashed ? "border-dashed" : ""} aria-pressed:border-solid aria-pressed:border-hot aria-pressed:bg-hot/10 aria-pressed:shadow-[0_0_0_2px_var(--color-hot)]`}
            >
              <span className="block text-[15px] leading-tight font-bold text-ink">{kd.term}</span>
              {notes[id] && <span className="mt-0.5 block text-[12.5px] leading-snug text-mute" dangerouslySetInnerHTML={{ __html: notes[id]! }} />}
            </button>
          );
        }}
      />

      <ul className="-mt-1 m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-[13px] text-mute" aria-label="노드 종류">
        <li>위 → 아래: 상위 개념에서 하위 개념·응용으로</li>
        {kinds.map((kd) => (
          <li key={kd} className="flex items-center gap-1.5">
            <span
              className={`inline-block h-2.5 w-3.5 rounded-[4px] border-2 border-current ${KIND_STYLE[kd].text} ${KIND_STYLE[kd].dashed ? "border-dashed" : ""}`}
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
          {k.role && (
            <p className="mt-0 mb-2.5 border-l-[3px] border-hot pl-2.5 text-[15px]">
              <span className="block text-xs font-bold text-hot">큰 그림에서의 역할</span>
              <span dangerouslySetInnerHTML={{ __html: k.role }} />
            </p>
          )}
          {k.eq && <p className="mt-1 mb-2" dangerouslySetInnerHTML={{ __html: k.eq }} />}
          <ul className="m-0 grid list-disc gap-1 pl-5">
            {k.desc.map((d, i) => (
              <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
            ))}
          </ul>
          {k.image && (
            // 정적 export에서도 그대로 쓰도록 next/image 대신 img를 씁니다.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.image} alt={`${k.term} 도식`} className="mt-3 max-h-56 w-full rounded-xl bg-white object-contain p-2" />
          )}
          <dl className="mt-3 grid gap-1.5 text-sm">
            {parents.length > 0 && <Row label="상위">{parents.join(" · ")}</Row>}
            {children.length > 0 && <Row label="하위">{children.join(" · ")}</Row>}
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
          <p className={`${hint} mt-2.5`}>맵의 상자나 버튼을 누르면 요점과 위아래로 연결된 개념이 표시됩니다.</p>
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
