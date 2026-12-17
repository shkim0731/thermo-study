import { card, hint } from "@/lib/ui";

export type FormulaView = { name: string; tex: string; when: string };

/** 공식 카드 묶음: 이름, 식(렌더링된 HTML), 적용 조건. 챕터 페이지와 /formulas 에서 같이 씁니다. */
export default function FormulaCards({ items }: { items: FormulaView[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-3">
      {items.map((f) => (
        <div key={f.name} className={`${card} grid content-start px-[18px] py-4`}>
          <p className="m-0 font-bold">{f.name}</p>
          <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: f.tex }} />
          <p className={`${hint} m-0`}>
            <b className="font-bold text-ink">적용 조건</b> <span dangerouslySetInnerHTML={{ __html: f.when }} />
          </p>
        </div>
      ))}
    </div>
  );
}
