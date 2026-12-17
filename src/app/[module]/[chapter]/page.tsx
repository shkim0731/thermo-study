import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterList from "@/components/ChapterList";
import CheckQuestions from "@/components/CheckQuestions";
import KeywordMap from "@/components/KeywordMap";
import NotationBox from "@/components/NotationBox";
import { chapterSlug, getModule, getModules } from "@/lib/content/load";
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

/** 챕터 학습 페이지: 설계서 4절의 7개 블록. 데이터가 없는 블록은 숨깁니다. */
export default async function ChapterPage({ params }: { params: Params }) {
  const { m, i, raw } = await load(params);
  const c = chapterView(raw);
  const prev = m.chapterData[i - 1];
  const next = m.chapterData[i + 1];
  const items = m.chapters.map((no) => ({
    no,
    slug: chapterSlug(no),
    title: m.chapterData.find((x) => x.no === no)?.title,
  }));

  return (
    <main className="band">
      <div className="wrap chlayout">
        <aside aria-label="챕터 목록">
          <ChapterList module={m.id} items={items} variant="side" />
        </aside>

        <article className="chbody">
          <p className="kicker">
            {c.no}장 · {c.en}
          </p>
          <h2>{c.title}</h2>
          <NotationBox notation={m.notation} />

          {c.objectives.length > 0 && (
            <section className="blk" id="objectives">
              <h3>학습목표</h3>
              <ul className="obj">
                {c.objectives.map((o, j) => (
                  <li key={j} dangerouslySetInnerHTML={html(o)} />
                ))}
              </ul>
            </section>
          )}

          <section className="blk" id="summary">
            <h3>챕터 요약</h3>
            <p className="lead" dangerouslySetInnerHTML={html(c.lead)} />
            {c.summary.length > 0 && (
              <ol className="sum">
                {c.summary.map((s, j) => (
                  <li key={j} dangerouslySetInnerHTML={html(s)} />
                ))}
              </ol>
            )}
          </section>

          {c.map && c.keywords.length > 0 && (
            <section className="blk" id="map">
              <h3>키워드 맵</h3>
              <KeywordMap keywords={c.keywords} map={c.map} />
            </section>
          )}

          {c.sections.length > 0 && (
            <section className="blk" id="concepts">
              <h3>핵심 개념</h3>
              <div className="cons">
                {c.sections.map((s) => (
                  <article key={s.id} id={s.id} className="con">
                    <h4>{s.h}</h4>
                    <div className="prose" dangerouslySetInnerHTML={html(s.body)} />
                  </article>
                ))}
              </div>
            </section>
          )}

          {c.derivations.length > 0 && (
            <section className="blk" id="derivations">
              <h3>관련식 유도</h3>
              {c.derivations.map((d) => (
                <div key={d.id} className="deriv">
                  <h4>{d.title}</h4>
                  <ol>
                    {d.steps.map((s, j) => (
                      <li key={j}>
                        <details open={j === 0}>
                          <summary>{s.label}</summary>
                          {s.text && <p dangerouslySetInnerHTML={html(s.text)} />}
                          {s.tex && <div dangerouslySetInnerHTML={html(s.tex)} />}
                        </details>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          )}

          {c.examples.length > 0 && (
            <section className="blk" id="examples">
              <h3>예제</h3>
              {c.examples.map((e) => (
                <div key={e.id} className="example">
                  <p className="hint">{e.source}</p>
                  <div className="prose" dangerouslySetInnerHTML={html(e.question)} />
                  <details>
                    <summary>풀이 보기</summary>
                    <div className="prose" dangerouslySetInnerHTML={html(e.solution)} />
                  </details>
                  <div className="prose ans">
                    <b>답</b> <span dangerouslySetInnerHTML={html(e.answer)} />
                  </div>
                </div>
              ))}
            </section>
          )}

          {c.questions.length > 0 && (
            <section className="blk" id="quiz">
              <h3>확인문제</h3>
              <CheckQuestions storageKey={`${m.id}/${c.slug}`} questions={c.questions} />
            </section>
          )}

          <nav className="pager" aria-label="챕터 이동">
            {prev ? (
              <Link href={`/${m.id}/${prev.slug}`}>
                ← {prev.no}장 {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/${m.id}/${next.slug}`}>
                {next.no}장 {next.title} →
              </Link>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}
