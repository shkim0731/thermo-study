import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CaseRunner from "@/components/quiz/CaseRunner";
import TestPlaceholder from "@/components/TestPlaceholder";
import { getModule, getModules } from "@/lib/content/load";
import { buildCase } from "@/lib/quiz/bank";
import { band, hint, kicker, mainPad, wrap } from "@/lib/ui";

type Params = Promise<{ module: string; id: string }>;

export const dynamicParams = false;

/** 복합형이 하나도 없을 때 정적 export가 실패하지 않도록 쓰는 자리표시 id */
const NONE = "none";

export function generateStaticParams() {
  const all = getModules().flatMap((m) => m.cases.map((cs) => ({ module: m.id, id: cs.id })));
  return all.length ? all : [{ module: getModules()[0].id, id: NONE }];
}

async function load(params: Params) {
  const { module: mid, id } = await params;
  const m = getModule(mid);
  if (!m) notFound();
  const cs = m.cases.find((x) => x.id === id);
  if (!cs && id !== NONE) notFound();
  return { m, cs };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { m, cs } = await load(params);
  return { title: `${cs?.title ?? "복합형"} · ${m.title}` };
}

/** 복합형 문제 1개: 단계별로 풀고 앞 단계 정답을 다음 단계에 넘깁니다 (설계서 5절). */
export default async function CaseTest({ params }: { params: Params }) {
  const { m, cs } = await load(params);
  if (!cs)
    return (
      <TestPlaceholder module={m.id} title="복합형">
        아직 등록된 복합형 문제가 없습니다.
      </TestPlaceholder>
    );
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={`${wrap} max-w-[880px]`}>
        <p className={kicker}>
          <Link href={`/${m.id}/test`} className="text-hot no-underline">
            테스트
          </Link>{" "}
          · 복합형 · {cs.chapters.join(", ")}장
        </p>
        <h2>{cs.title}</h2>
        <p className={`${hint} mb-5`}>
          단계 {cs.steps.length}개 · 출처: {cs.source}
        </p>
        <CaseRunner cs={buildCase(cs)} />
      </div>
    </main>
  );
}
