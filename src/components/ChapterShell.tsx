import Link from "next/link";
import CourseFlow, { flowShort } from "@/components/CourseFlow";
import { sub as subscript } from "@/components/visual/rich";
import NavLink from "@/components/NavLink";
import { subHref, subItems } from "@/lib/chapterNav";
import { chapterSlug, type Module } from "@/lib/content/load";
import { band, kicker, mainPad, wrap } from "@/lib/ui";

const chapterLink =
  "flex items-center gap-3 rounded-[10px] px-2.5 py-[7px] text-ink no-underline hover:bg-soft aria-[current=page]:font-bold";
const subLink =
  "block rounded-lg px-2.5 py-[5px] text-[14px] leading-snug text-mute no-underline hover:bg-soft hover:text-ink aria-[current=page]:bg-soft aria-[current=page]:font-bold aria-[current=page]:text-ink aria-[current=page]:shadow-[inset_3px_0_0_var(--color-hot)]";
const chip =
  "flex-none rounded-full border border-line px-3 py-1.5 text-sm text-mute no-underline aria-[current=page]:border-hot aria-[current=page]:font-bold aria-[current=page]:text-ink";
const pagerLink = "max-w-[48%] rounded-xl border border-line px-4 py-3 text-ink no-underline hover:border-hot";

/**
 * 챕터 학습 화면의 틀: 왼쪽 챕터 트리(지금 장은 소챕터까지 펼침) + 본문 + 앞뒤 이동.
 * 소챕터 하나가 한 페이지입니다.
 */
export default function ChapterShell({ m, index, sub, children }: { m: Module; index: number; sub: string; children: React.ReactNode }) {
  const c = m.chapterData[index];
  const subs = subItems(c);
  const at = subs.findIndex((s) => s.slug === sub);
  const here = subs[at];
  // 과목의 큰 흐름에서 이 장이 속한 단계와 역할
  const stage = m.flow?.stages.find((x) => x.chapters.includes(c.no));
  const role = m.flow?.roles.find((x) => x.chapter === c.no);

  // 앞뒤 이동: 장 안에서는 소챕터, 끝에서는 이웃 장으로
  const prevCh = m.chapterData[index - 1];
  const nextCh = m.chapterData[index + 1];
  const prev = at > 0
    ? { href: subHref(m.id, c.slug, subs[at - 1].slug), label: subs[at - 1].label }
    : prevCh && { href: subHref(m.id, prevCh.slug, subItems(prevCh).at(-1)!.slug), label: `${prevCh.no}장 ${prevCh.title}` };
  const next = at < subs.length - 1
    ? { href: subHref(m.id, c.slug, subs[at + 1].slug), label: subs[at + 1].label }
    : nextCh && { href: subHref(m.id, nextCh.slug, ""), label: `${nextCh.no}장 ${nextCh.title}` };

  return (
    <main className={`${band} ${mainPad}`}>
      <div className={`${wrap} grid items-start gap-[clamp(16px,3vw,40px)] min-[901px]:grid-cols-[240px_minmax(0,1fr)]`}>
        {/* 넓은 화면: 챕터 트리 */}
        <aside aria-label="챕터 목록" className="sticky top-16 hidden max-h-[calc(100vh-80px)] overflow-auto min-[901px]:block">
          <ol className="m-0 grid list-none gap-0.5 p-0 text-[15px]">
            {m.chapters.map((no) => {
              const ch = m.chapterData.find((x) => x.no === no);
              if (!ch)
                return (
                  <li key={no} className="flex items-center gap-3 px-2.5 py-[7px] text-mute" aria-disabled="true">
                    <b className="min-w-[1.6em]">{no}</b>
                    <span>준비 중</span>
                  </li>
                );
              return (
                <li key={no}>
                  <NavLink href={`/${m.id}/${chapterSlug(no)}`} className={chapterLink}>
                    <b className="min-w-[1.6em] text-hot">{no}</b>
                    <span>{ch.title}</span>
                  </NavLink>
                  {ch === c && (
                    <ol className="mt-0.5 mb-2 ml-[19px] grid list-none gap-px border-l border-line p-0 pl-2">
                      {subs.map((s) => (
                        <li key={s.slug}>
                          <NavLink href={subHref(m.id, c.slug, s.slug)} exact className={subLink}>
                            {s.label}
                          </NavLink>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>

        <article className="min-w-0 max-w-[900px]">
          {/* 좁은 화면: 이 장의 소챕터를 가로로 넘겨 봅니다 */}
          <nav aria-label="소챕터" className="-mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1 min-[901px]:hidden">
            {subs.map((s) => (
              <NavLink key={s.slug} href={subHref(m.id, c.slug, s.slug)} exact className={chip}>
                {s.label}
              </NavLink>
            ))}
          </nav>

          {stage && role && m.flow && (
            <Link
              href={`/${m.id}#flow`}
              className="mb-4 flex items-center gap-3 rounded-xl border border-line bg-soft/60 px-3 py-2 text-ink no-underline hover:border-hot"
              aria-label="과목의 큰 그림에서 이 장의 자리"
            >
              <CourseFlow flow={m.flow} active={stage.id} className="hidden w-[230px] flex-none sm:block" />
              <span className="min-w-0 text-[14px] leading-snug">
                <span className="block text-mute">
                  {subscript(flowShort(m.flow))} · <b className="text-hot">{stage.title}</b>
                </span>
                <b className="block text-[15px]">{role.question}</b>
              </span>
            </Link>
          )}

          <p className={kicker}>
            {c.no}장 {c.title}
            <span className="ml-2 font-normal text-mute">
              {at + 1} / {subs.length}
            </span>
          </p>
          <h2 className="text-[clamp(26px,3.4vw,34px)]">{here.kind === "overview" ? c.title : here.label}</h2>

          {children}

          <nav className="mt-10 flex flex-wrap justify-between gap-3" aria-label="앞뒤 이동">
            {prev ? (
              <Link href={prev.href} className={pagerLink}>
                ← {prev.label}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className={`${pagerLink} text-right`}>
                {next.label} →
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
