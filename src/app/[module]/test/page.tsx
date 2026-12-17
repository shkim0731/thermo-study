import type { Metadata } from "next";
import Link from "next/link";
import { buildBank } from "@/lib/quiz/bank";
import { Q_TYPES, TYPE_LABEL } from "@/lib/quiz/types";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { band, empty, lead, mainPad, wrap } from "@/lib/ui";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `테스트 · ${m.title}` };
}

const modeCard = "grid content-start gap-1.5 rounded-[14px] border border-t-4 border-line border-t-hot bg-soft p-5";
const modeTitle = "text-[22px] font-bold text-ink no-underline hover:text-hot";
const quick = "rounded-full border border-line bg-page px-3 py-1 text-sm text-ink no-underline hover:border-hot";

/** 테스트 첫 화면: 출제 방식 선택 (설계서 5절). 모듈 안에서만 출제하고, 결과는 문항별 정답·해설만 보여 줍니다. */
export default async function TestHome({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  const bank = buildBank(m);
  const chs = bank.chapters.map((c) => c.no).join(",");
  const byType = Q_TYPES.map((t) => [t, bank.items.filter((it) => it.type === t).length] as const).filter(([, n]) => n > 0);

  return (
    <main className={`${band} ${mainPad}`}>
      <div className={wrap}>
        <h2>테스트</h2>
        {bank.items.length === 0 ? (
          <p className={empty}>아직 등록된 문항이 없습니다.</p>
        ) : (
          <p className={lead}>
            {m.title} 모듈 안에서만 출제합니다. 문제은행: {byType.map(([t, n]) => `${TYPE_LABEL[t]} ${n}`).join(" · ")}. 결과는 문항별 정답과 해설만 보여 줍니다.
          </p>
        )}
        <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
          <article className={modeCard}>
            <Link href={`/${m.id}/test/random`} className={modeTitle}>
              랜덤형 →
            </Link>
            <span className="text-[15px]">챕터 범위를 고르면 한 문제씩 무작위로 냅니다. 답을 내면 정답·해설을 보고 다음 문제로 갑니다.</span>
          </article>
          <article className={modeCard}>
            <Link href={`/${m.id}/test/custom`} className={modeTitle}>
              선택형 →
            </Link>
            <span className="text-[15px]">챕터·유형·문항 수·난이도를 골라 세트를 만들고, 다 푼 뒤 제출하면 해설을 봅니다.</span>
            {chs && (
              <span className="mt-1 flex flex-wrap gap-1.5">
                <Link className={quick} href={`/${m.id}/test/custom?ch=${chs}&type=ox,mc&n=10&seed=start`}>
                  O/X·선다 10문항
                </Link>
                <Link className={quick} href={`/${m.id}/test/custom?ch=${chs}&type=calc&n=5&seed=start`}>
                  계산 5문항
                </Link>
              </span>
            )}
          </article>
          <article className={modeCard}>
            <span className="text-[22px] font-bold">복합형</span>
            <span className="text-[15px]">여러 장의 내용을 잇는 다단계 문제를 단계별로 풉니다. 앞 단계의 정답이 다음 단계로 넘어갑니다.</span>
            {m.cases.length ? (
              <ul className="mt-1 list-disc pl-[18px]">
                {m.cases.map((cs) => (
                  <li key={cs.id}>
                    <Link href={`/${m.id}/test/case/${cs.id}`}>{cs.title}</Link> <span className="text-sm text-mute">({cs.chapters.join("·")}장)</span>
                  </li>
                ))}
              </ul>
            ) : (
              <span className={`${empty} text-[15px]`}>아직 등록된 복합형 문제가 없습니다.</span>
            )}
          </article>
        </div>
      </div>
    </main>
  );
}
