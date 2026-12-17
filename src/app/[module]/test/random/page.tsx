import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import RandomRunner from "@/components/quiz/RandomRunner";
import { buildBank } from "@/lib/quiz/bank";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { band, kicker, lead, mainPad, wrap } from "@/lib/ui";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `랜덤형 테스트 · ${m.title}` };
}

export default async function RandomTest({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={`${wrap} max-w-[880px]`}>
        <p className={kicker}>
          <Link href={`/${m.id}/test`} className="text-hot no-underline">
            테스트
          </Link>{" "}
          · 랜덤형
        </p>
        <h2>한 문제씩 풀기</h2>
        <p className={`${lead} mb-5`}>답을 내면 정답과 해설을 보고 다음 문제로 넘어갑니다. 이 탭에서 이미 푼 문항은 다시 나오지 않습니다.</p>
        <Suspense fallback={<p className="text-mute">불러오는 중…</p>}>
          <RandomRunner bank={buildBank(m)} />
        </Suspense>
      </div>
    </main>
  );
}
