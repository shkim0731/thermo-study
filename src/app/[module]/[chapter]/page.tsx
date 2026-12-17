import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterList from "@/components/ChapterList";
import CheckQuestions from "@/components/CheckQuestions";
import Derivation from "@/components/Derivation";
import FormulaCards from "@/components/FormulaCards";
import KeywordMap from "@/components/KeywordMap";
import NotationBox from "@/components/NotationBox";
import Visual from "@/components/visual/Visual";
import { chapterSlug, getModule, getModules } from "@/lib/content/load";
import { band, block, card, hint, kicker, lead, mainPad, wrap } from "@/lib/ui";
import { chapterView } from "@/lib/view";

type Params = Promise<{ module: string; chapter: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getModules().flatMap((m) => m.chapterData.map((c) => ({ module: m.id, chapter: c.slug })));
}

async function load(params: Params) {
  const { module: id, chapter } = await params;
  const m = getModule(id);
  const i = m?.chapterData.findIndex((c) => c.slug === chapter) ?? -1;
  if (!m || i < 0) notFound();
  return { m, i, raw: m.chapterData[i] };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { m, raw } = await load(params);
  return { title: `${raw.no}장 ${raw.title} · ${m.title}` };
}

const html = (s: string) => ({ __html: s });
const pagerLink = "rounded-xl border border-line px-4 py-3 text-ink no-underline hover:border-hot";

/** 챕터 학습 페이지: 설계서 4절의 7개 블록. 데이터가 없는 블록은 숨깁니다. */
export default async function ChapterPage({ params }: { params: Params }) {
  const { m, i, raw } = await load(params);
  const c = chapterView(m, raw);
  const loose = c.visuals.filter((v) => !v.sectionId);
  const prev = m.chapterData[i - 1];
  const next = m.chapterData[i + 1];
  const items = m.chapters.map((no) => ({
    no,
    slug: chapterSlug(no),
    title: m.chapterData.find((x) => x.no === no)?.title,
  }));

  return (
    <main className={`${band} ${mainPad}`}>
      <div className={`${wrap} grid items-start gap-[clamp(20px,3vw,40px)] min-[901px]:grid-cols-[220px_minmax(0,1fr)]`}>
        <aside aria-label="챕터 목록" className="min-[901px]:sticky min-[901px]:top-16 min-[901px]:max-h-[calc(100vh-80px)] min-[901px]:overflow-auto">
          <ChapterList module={m.id} items={items} variant="side" />
        </aside>

        <article className="min-w-0">
          <p className={kicker}>
            {c.no}장 · {c.en}
          </p>
          <h2>{c.title}</h2>
          <NotationBox notation={m.notation} />

          {c.objectives.length > 0 && (
            <section className={block} id="objectives">
              <h3>학습목표</h3>
              <ul className="m-0 list-disc pl-5">
                {c.objectives.map((o, j) => (
                  <li key={j} className="my-1" dangerouslySetInnerHTML={html(o)} />
                ))}
              </ul>
            </section>
          )}

          <section className={block} id="summary">
            <h3>챕터 요약</h3>
            <p className={`${lead} mb-4`} dangerouslySetInnerHTML={html(c.lead)} />
            {c.summary.length > 0 && (
              <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3 p-0">
                {c.summary.map((s, j) => (
                  <li key={j} className="relative rounded-xl bg-soft py-3.5 pr-4 pl-[52px]">
                    <span
                      className="absolute top-3 left-4 grid size-[26px] place-items-center rounded-full bg-deep text-sm font-bold text-white"
                      aria-hidden="true"
                    >
                      {j + 1}
                    </span>
                    <span dangerouslySetInnerHTML={html(s)} />
                  </li>
                ))}
              </ol>
            )}
          </section>

          {c.map && c.keywords.length > 0 && (
            <section className={block} id="map">
              <h3>키워드 맵</h3>
              <KeywordMap keywords={c.keywords} map={c.map} />
            </section>
          )}

          {c.sections.length > 0 && (
            <section className={block} id="concepts">
              <h3>핵심 개념</h3>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,460px),1fr))] gap-4">
                {c.sections.map((s) => {
                  const all = c.visuals.filter((v) => v.sectionId === s.id);
                  const lead = all.filter((v) => v.light);
                  const vs = all.filter((v) => !v.light);
                  return (
                    <article
                      key={s.id}
                      id={s.id}
                      className={`min-w-0 rounded-b-[14px] border-t-3 border-accent-line bg-soft px-5 py-[18px] ${vs.length ? "col-span-full" : ""}`}
                    >
                      <h4 className="mb-2 text-[19px]">{s.h}</h4>
                      {lead.length > 0 && (
                        <div className="mb-3 grid gap-3">
                          {lead.map((v) => (
                            <Visual key={v.id} v={v} />
                          ))}
                        </div>
                      )}
                      <div className="prose" dangerouslySetInnerHTML={html(s.body)} />
                      {vs.length > 0 && (
                        <div className="mt-4 grid gap-4">
                          {vs.map((v) => (
                            <Visual key={v.id} v={v} />
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {loose.length > 0 && (
            <section className={block} id="visuals">
              <h3>그래프로 보기</h3>
              <div className="grid gap-4">
                {loose.map((v) => (
                  <Visual key={v.id} v={v} />
                ))}
              </div>
            </section>
          )}

          {c.formulas.length > 0 && (
            <section className={block} id="formulas">
              <h3>핵심 공식</h3>
              <FormulaCards items={c.formulas} />
              <p className={`${hint} mt-2.5`}>
                모든 장의 공식은 <Link href={`/${m.id}/formulas`}>공식 카드</Link>에 모여 있습니다.
              </p>
            </section>
          )}

          {c.derivations.length > 0 && (
            <section className={block} id="derivations">
              <h3>관련식 유도</h3>
              <div className="grid gap-3">
                {c.derivations.map((d) => (
                  <Derivation key={d.id} d={d} />
                ))}
              </div>
            </section>
          )}

          {c.examples.length > 0 && (
            <section className={block} id="examples">
              <h3>예제</h3>
              {c.examples.map((e, j) => (
                <div key={e.id} className={`${card} mb-3 px-[18px] py-4`}>
                  <p className="mt-0 mb-1.5 font-bold">
                    예제 {c.no}-{j + 1} <span className={`${hint} ml-1.5 font-normal`}>{e.source}</span>
                  </p>
                  <div className="prose" dangerouslySetInnerHTML={html(e.question)} />
                  <details className="mt-2">
                    <summary className="cursor-pointer font-medium">풀이 보기</summary>
                    <div className="prose" dangerouslySetInnerHTML={html(e.solution)} />
                  </details>
                  <p className="mt-2.5 mb-0">
                    <b>답</b> <span dangerouslySetInnerHTML={html(e.answer)} />
                  </p>
                </div>
              ))}
            </section>
          )}

          {c.questions.length > 0 && (
            <section className={block} id="quiz">
              <h3>확인문제</h3>
              <CheckQuestions storageKey={`${m.id}/${c.slug}`} questions={c.questions} />
            </section>
          )}

          <nav className="mt-10 flex flex-wrap justify-between gap-3" aria-label="챕터 이동">
            {prev ? (
              <Link href={`/${m.id}/${prev.slug}`} className={pagerLink}>
                ← {prev.no}장 {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/${m.id}/${next.slug}`} className={pagerLink}>
                {next.no}장 {next.title} →
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
