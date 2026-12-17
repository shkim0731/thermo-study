import type { Metadata } from "next";
import Link from "next/link";
import { moduleFrom, type ModuleParams } from "@/lib/routes";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `랜덤형 테스트 · ${m.title}` };
}

export default async function RandomTest({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <main className="band">
      <div className="wrap">
        <p className="kicker">테스트</p>
        <h2>랜덤형</h2>
        <p className="lead">조건에 맞는 문항 중 하나를 무작위로 내고, 같은 세션에서 이미 본 문항은 제외합니다.</p>
        <p className="notice">다음 단계에서 구현합니다.</p>
        <p>
          <Link href={`/${m.id}/test`}>← 테스트 방식 선택으로</Link>
        </p>
      </div>
    </main>
  );
}
