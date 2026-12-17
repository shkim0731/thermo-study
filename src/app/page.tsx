import Link from "next/link";
import { getModules } from "@/lib/content/load";
import { band, mainPad, wrap } from "@/lib/ui";

export default function Home() {
  const modules = getModules();
  return (
    <>
      <section className={`${band} bg-deep py-[clamp(28px,4vw,56px)] text-white`}>
        <div className={wrap}>
          <h1 className="mb-3 text-[clamp(34px,5vw,52px)] leading-[1.05] font-bold">열유체 공학 학습</h1>
          <p className="m-0 max-w-[34em] text-on-deep">
            열역학, 유체역학, 열전달을 교재 장 단위로 공부합니다. 챕터마다 학습목표, 요약, 키워드 맵, 핵심 개념,
            확인문제가 있고, 테스트에서 챕터를 골라 문제를 풀 수 있습니다.
          </p>
        </div>
      </section>
      <main className={`${band} ${mainPad}`}>
        <div className={wrap}>
          <h3>모듈</h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
            {modules.map((m) => {
              const written = m.chapterData.length;
              return (
                <article
                  key={m.id}
                  className={`grid content-start gap-1 rounded-[14px] border border-t-4 border-line bg-soft p-5 ${written ? "border-t-hot" : ""}`}
                >
                  <Link href={`/${m.id}`} className="text-[22px] font-bold text-ink no-underline hover:text-hot">
                    {m.title}
                  </Link>
                  <span className="text-sm text-mute">{m.en}</span>
                  <span className="text-[15px]">{m.textbook}</span>
                  <span className="text-[15px]">
                    범위 {m.chapters.length}개 장 · {written ? `작성 ${written}개 장` : "준비 중"}
                  </span>
                  <span className="mt-2.5 flex gap-4 font-bold">
                    <Link href={`/${m.id}`} className="text-hot no-underline">
                      학습 →
                    </Link>
                    <Link href={`/${m.id}/test`} className="text-hot no-underline">
                      테스트 →
                    </Link>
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
