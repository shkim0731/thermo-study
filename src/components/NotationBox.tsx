import type { Notation } from "@/lib/content/schema";
import { tex } from "@/lib/markdown";

/** 모듈 기호표. 학습 페이지에서는 접이 상자(collapsible), /notation 에서는 펼친 표로 씁니다. */
export function NotationTable({ notation }: { notation: Notation }) {
  return (
    <>
      <table className="eq">
        <thead>
          <tr>
            <th>기호</th>
            <th>뜻</th>
            <th>단위</th>
          </tr>
        </thead>
        <tbody>
          {notation.symbols.map((s) => (
            <tr key={s.sym}>
              <td dangerouslySetInnerHTML={{ __html: tex(s.sym) }} />
              <td>{s.meaning}</td>
              <td>{s.unit ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {notation.units && <p className="hint">단위: {notation.units}</p>}
      {Object.keys(notation.terms).length > 0 && (
        <p className="hint">
          용어:{" "}
          {Object.entries(notation.terms)
            .map(([en, ko]) => `${ko}(${en})`)
            .join(" · ")}
        </p>
      )}
    </>
  );
}

export default function NotationBox({ notation }: { notation?: Notation }) {
  if (!notation || notation.symbols.length === 0) return null;
  return (
    <details className="notation">
      <summary>이 모듈의 표기</summary>
      <NotationTable notation={notation} />
    </details>
  );
}
