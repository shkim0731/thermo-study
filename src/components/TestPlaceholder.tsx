import Link from "next/link";
import { band, kicker, lead, mainPad, notice, wrap } from "@/lib/ui";

/** 3단계에서 구현할 테스트 화면의 자리표시 틀 */
export default function TestPlaceholder({
  module,
  kick = "테스트",
  title,
  children,
}: {
  module: string;
  kick?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={wrap}>
        <p className={kicker}>{kick}</p>
        <h2>{title}</h2>
        <p className={lead}>{children}</p>
        <p className={`${notice} my-4`}>다음 단계에서 구현합니다.</p>
        <p>
          <Link href={`/${module}/test`}>← 테스트 방식 선택으로</Link>
        </p>
      </div>
    </main>
  );
}
