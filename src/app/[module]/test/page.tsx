import type { Metadata } from "next";
import Link from "next/link";
import { moduleFrom, type ModuleParams } from "@/lib/routes";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `테스트 · ${m.title}` };
}

/** 테스트 설정: 출제 방식 선택 (설계서 5절). 실제 출제·채점은 3단계에서 구현합니다. */
export default async function TestHome({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  const count = m.chapterData.reduce((n, c) => n + c.questions.length, 0);
  return (
    <main className="band">
      <div className="wrap">
        <h2>테스트</h2>
        <p className="lead">
          {m.title} 모듈 안에서만 출제합니다. 지금 문제은행에 {count}개 문항이 있습니다. 결과는 문항별 정답과 해설만
          보여 줍니다.
        </p>
        <p className="notice">테스트 기능은 다음 단계에서 구현합니다. 아래 화면은 자리만 잡아 둔 상태입니다.</p>
        <div className="modcards">
          <article className="modcard">
            <Link href={`/${m.id}/test/random`} className="t">
              랜덤형
            </Link>
            <span className="d">챕터 범위를 고르면 한 문제씩 무작위로 냅니다. 답을 내면 정답·해설을 보고 다음 문제로 갑니다.</span>
          </article>
          <article className="modcard">
            <Link href={`/${m.id}/test/custom`} className="t">
              선택형
            </Link>
            <span className="d">챕터·유형·문항 수·난이도를 골라 문항 세트를 만들고, 다 푼 뒤 제출하면 해설을 봅니다.</span>
          </article>
          <article className="modcard">
            <span className="t">복합형</span>
            <span className="d">여러 챕터를 잇는 다단계 문제를 단계별로 풉니다.</span>
            {m.cases.length ? (
              <ul>
                {m.cases.map((cs) => (
                  <li key={cs.id}>
                    <Link href={`/${m.id}/test/case/${cs.id}`}>{cs.title}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="d empty">아직 등록된 복합형 문제가 없습니다.</span>
            )}
          </article>
        </div>
      </div>
    </main>
  );
}
