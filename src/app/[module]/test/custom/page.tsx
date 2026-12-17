import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CustomRunner from "@/components/quiz/CustomRunner";
import { buildBank } from "@/lib/quiz/bank";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { band, kicker, lead, mainPad, wrap } from "@/lib/ui";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `선택형 테스트 · ${m.title}` };
}

export default async function CustomTest({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={`${wrap} max-w-[880px]`}>
        <p className={kicker}>
          <Link href={`/${m.id}/test`} className="text-hot no-underline">
            테스트
          </Link>{" "}
          · 선택형
        </p>
        <h2>문항 세트 풀기</h2>
        <p className={`${lead} mb-5`}>
          조건을 골라 세트를 만들고, 다 푼 뒤 제출하면 문항별 정답과 해설을 봅니다. 세트 주소를 나눠 주면 같은 문항으로 풀 수 있습니다.
        </p>
        <Suspense fallback={<p className="text-mute">불러오는 중…</p>}>
          <CustomRunner bank={buildBank(m)} />
        </Suspense>
      </div>
    </main>
  );
}
