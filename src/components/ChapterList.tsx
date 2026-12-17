import NavLink from "./NavLink";

export type ChapterItem = { no: number; slug: string; title?: string };

const styles = {
  side: {
    list: "m-0 grid list-none gap-0.5 p-0 text-[15px] max-[900px]:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]",
    link: "flex items-center gap-3 rounded-[10px] px-2.5 py-[7px] text-ink no-underline hover:bg-soft aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:shadow-[inset_3px_0_0_var(--color-hot)]",
    off: "flex items-center gap-3 rounded-[10px] px-2.5 py-[7px] text-mute",
    no: "min-w-[1.6em] text-[15px]",
  },
  cards: {
    list: "m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2.5 p-0",
    link: "flex min-h-14 items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-ink no-underline hover:border-hot",
    off: "flex min-h-14 items-center gap-3 rounded-xl border border-line px-3.5 py-3 text-mute",
    no: "min-w-[1.6em] text-lg",
  },
};

/** 모듈 범위의 장 목록. 작성된 장만 링크, 나머지는 '준비 중'. 챕터 페이지 왼쪽과 모듈 홈에서 씁니다. */
export default function ChapterList({ module, items, variant }: { module: string; items: ChapterItem[]; variant: "side" | "cards" }) {
  const s = styles[variant];
  return (
    <ol className={s.list}>
      {items.map((c) => (
        <li key={c.no}>
          {c.title ? (
            <NavLink href={`/${module}/${c.slug}`} className={s.link}>
              <b className={`${s.no} text-hot`}>{c.no}</b>
              <span>{c.title}</span>
            </NavLink>
          ) : (
            <span className={s.off} aria-disabled="true">
              <b className={s.no}>{c.no}</b>
              <span>준비 중</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
