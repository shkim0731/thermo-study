import NavLink from "./NavLink";

export type ChapterItem = { no: number; slug: string; title?: string };

/** 모듈 범위의 장 목록. 작성된 장만 링크, 나머지는 '준비 중'. 챕터 페이지 왼쪽과 모듈 홈에서 씁니다. */
export default function ChapterList({ module, items, variant }: { module: string; items: ChapterItem[]; variant: "side" | "cards" }) {
  return (
    <ol className={variant === "side" ? "chside" : "chcards"}>
      {items.map((c) => (
        <li key={c.no}>
          {c.title ? (
            <NavLink href={`/${module}/${c.slug}`}>
              <b>{c.no}</b>
              <span>{c.title}</span>
            </NavLink>
          ) : (
            <span className="off" aria-disabled="true">
              <b>{c.no}</b>
              <span>준비 중</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
