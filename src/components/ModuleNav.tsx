"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** 모듈 안 상단 탭: [학습 | 테스트] + 공식 카드·용어집 */
export default function ModuleNav({ module }: { module: string }) {
  const path = usePathname();
  const base = `/${module}`;
  const inTest = path.startsWith(`${base}/test`);
  const isAux = path.startsWith(`${base}/formulas`) || path.startsWith(`${base}/glossary`);
  const tab = (href: string, on: boolean, label: string) => (
    <Link href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
      {label}
    </Link>
  );
  return (
    <nav className="tabs band" aria-label="모듈 메뉴">
      <div className="wrap">
        {tab(base, !inTest && !isAux, "학습")}
        {tab(`${base}/test`, inTest, "테스트")}
        <span className="sep" aria-hidden="true" />
        {tab(`${base}/formulas`, path.startsWith(`${base}/formulas`), "공식 카드")}
        {tab(`${base}/glossary`, path.startsWith(`${base}/glossary`), "용어집")}
        {/^\/[a-z]+\/ch\d{2}$/.test(path) && <a href="#quiz">확인문제</a>}
      </div>
    </nav>
  );
}
