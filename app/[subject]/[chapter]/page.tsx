import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getModule, modules } from "@/content";
import { renderChapter } from "@/lib/math";
import KeywordMap from "@/components/KeywordMap";
import Quiz from "@/components/Quiz";

type Params = Promise<{ subject: string; chapter: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return modules.flatMap((m) => m.chapters.map((c) => ({ subject: m.id, chapter: c.id })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { subject, chapter } = await params;
  const mod = getModule(subject);
  const c = mod?.chapters.find((x) => x.id === chapter);
  return c && mod ? { title: `${c.no}장 ${c.title} · ${mod.title}`, description: c.lead } : {};
}

const html = (s: string) => ({ __html: s });

export default async function ChapterPage({ params }: { params: Params }) {
  const { subject, chapter } = await params;
  const mod = getModule(subject);
  const i = mod?.chapters.findIndex((x) => x.id === chapter) ?? -1;
  if (!mod || i < 0) notFound();

  const c = renderChapter(mod.chapters[i]);
  const prev = mod.chapters[i - 1];
  const next = mod.chapters[i + 1];

  return (
    <article>
      <p className="kicker">
        챕터 {c.no} · {c.en}
      </p>
      <h2>{c.title}</h2>
      <p className="lead" dangerouslySetInnerHTML={html(c.lead)} />

      <section className="blk">
        <h3>챕터 요약</h3>
        <ol className="sum">
          {c.summary.map((s, j) => (
            <li key={j} dangerouslySetInnerHTML={html(s)} />
          ))}
        </ol>
      </section>

      <section className="blk">
        <h3>키워드 맵</h3>
        <KeywordMap keywords={c.keywords} map={c.map} />
      </section>

      <section className="blk">
        <h3>핵심 개념</h3>
        <div className="cons">
          {c.sections.map((s) => (
            <article key={s.h} className="con">
              <h4>{s.h}</h4>
              <div dangerouslySetInnerHTML={html(s.body)} />
            </article>
          ))}
        </div>
      </section>

      <section className="blk" id="quiz">
        <h3>개념 확인문제</h3>
        <Quiz storageKey={`${mod.id}/${c.id}`} questions={c.questions} />
      </section>

      <nav className="pager" aria-label="챕터 이동">
        {prev ? (
          <Link href={`/${mod.id}/${prev.id}#content`}>
            ← {prev.no}장 {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${mod.id}/${next.id}#content`}>
            {next.no}장 {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
