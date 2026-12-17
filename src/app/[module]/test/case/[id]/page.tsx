import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getModule, getModules } from "@/lib/content/load";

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

export default async function CaseTest({ params }: { params: Params }) {
  const { m, cs } = await load(params);
  if (!cs)
    return (
      <main className="band">
        <div className="wrap">
          <h2>복합형</h2>
          <p className="empty">아직 등록된 복합형 문제가 없습니다.</p>
          <p>
            <Link href={`/${m.id}/test`}>← 테스트 방식 선택으로</Link>
          </p>
        </div>
      </main>
    );
  return (
    <main className="band">
      <div className="wrap">
        <p className="kicker">복합형 · {cs.chapters.join(", ")}장</p>
        <h2>{cs.title}</h2>
        <p className="lead">단계 {cs.steps.length}개. 앞 단계의 답을 다음 단계에서 이어 씁니다.</p>
        <p className="notice">다음 단계에서 구현합니다.</p>
        <p>
          <Link href={`/${m.id}/test`}>← 테스트 방식 선택으로</Link>
        </p>
      </div>
    </main>
  );
}
