import Link from "next/link";
import { catalog } from "@/content/catalog";
import { getModule } from "@/content";

export default function Home() {
  return (
    <>
      <section className="hero band">
        <div className="wrap single">
          <div>
            <h1>열유체 공학 학습</h1>
            <p>
              열역학, 유체역학, 열전달을 과목별로 공부합니다. 챕터마다 요약, 키워드 맵, 핵심 개념, 확인문제로
              구성되어 있습니다.
            </p>
          </div>
        </div>
      </section>
      <main className="band">
        <div className="wrap">
          <h3>과목</h3>
          <div className="modcards">
            {catalog.map((m) => {
              const n = getModule(m.id)?.chapters.length;
              const inner = (
                <>
                  <span className="t">{m.title}</span>
                  <span className="e">{m.en}</span>
                  <span className="d">{m.desc}</span>
                  {m.ready && n ? <span className="n">{n}개 챕터 →</span> : null}
                </>
              );
              return m.ready ? (
                <Link key={m.id} href={`/${m.id}`} className="modcard">
                  {inner}
                </Link>
              ) : (
                <div key={m.id} className="modcard off" aria-disabled="true">
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
