import type { Notation } from "@/lib/content/schema";
import { tex } from "@/lib/markdown";
import { hint } from "@/lib/ui";

const cell = "border-b border-line px-2 py-1.5 text-left";

/** 모듈 기호표. 학습 페이지에서는 접이 상자, /notation 에서는 펼친 표로 씁니다. */
export function NotationTable({ notation }: { notation: Notation }) {
  return (
    <>
      <table className="my-2 w-full border-collapse text-[15px]">
        <thead>
          <tr>
            <th className={cell}>기호</th>
            <th className={cell}>뜻</th>
            <th className={cell}>단위</th>
          </tr>
        </thead>
        <tbody>
          {notation.symbols.map((s) => (
            <tr key={s.sym}>
              <td className={cell} dangerouslySetInnerHTML={{ __html: tex(s.sym) }} />
              <td className={cell}>{s.meaning}</td>
              <td className={cell}>{s.unit ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {notation.units && <p className={`${hint} mt-2.5`}>단위: {notation.units}</p>}
      {Object.keys(notation.terms).length > 0 && (
        <p className={`${hint} mt-1`}>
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
    <details className="group mt-3.5 max-w-[640px] rounded-xl border border-line px-3.5 py-2">
      <summary className="cursor-pointer font-medium text-mute group-open:mb-1.5">이 모듈의 표기</summary>
      <NotationTable notation={notation} />
    </details>
  );
}
