import type { Metadata } from "next";
import Link from "next/link";
import { moduleFrom, type ModuleParams } from "@/lib/routes";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `선택형 테스트 · ${m.title}` };
}

export default async function CustomTest({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <main className="band">
      <div className="wrap">
        <p className="kicker">테스트</p>
        <h2>선택형</h2>
        <p className="lead">
          챕터·유형·문항 수·난이도를 골라 문항 세트를 만듭니다. 조건은 주소에 담기므로 링크 하나로 같은 세트를 나눠 줄 수
          있습니다. 예: <code>/{m.id}/test/custom?ch=1,2&amp;type=ox,mc&amp;n=10</code>
        </p>
        <p className="notice">다음 단계에서 구현합니다.</p>
        <p>
          <Link href={`/${m.id}/test`}>← 테스트 방식 선택으로</Link>
        </p>
      </div>
    </main>
  );
}
