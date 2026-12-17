import Link from "next/link";
import { getModules } from "@/lib/content/load";

export default function Home() {
  const modules = getModules();
  return (
    <>
      <section className="hero band">
        <div className="wrap single">
          <div>
            <h1>열유체 공학 학습</h1>
            <p>
              열역학, 유체역학, 열전달을 교재 장 단위로 공부합니다. 챕터마다 학습목표, 요약, 키워드 맵, 핵심 개념,
              확인문제가 있고, 테스트에서 챕터를 골라 문제를 풀 수 있습니다.
            </p>
          </div>
        </div>
      </section>
      <main className="band">
        <div className="wrap">
          <h3>모듈</h3>
          <div className="modcards">
            {modules.map((m) => {
              const written = m.chapterData.length;
              return (
                <article key={m.id} className={`modcard${written ? "" : " off"}`}>
                  <Link href={`/${m.id}`} className="t">
                    {m.title}
                  </Link>
                  <span className="e">{m.en}</span>
                  <span className="d">{m.textbook}</span>
                  <span className="d">
                    범위 {m.chapters.length}개 장 · {written ? `작성 ${written}개 장` : "준비 중"}
                  </span>
                  <span className="go">
                    <Link href={`/${m.id}`}>학습 →</Link>
                    <Link href={`/${m.id}/test`}>테스트 →</Link>
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
