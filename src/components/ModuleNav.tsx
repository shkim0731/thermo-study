"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { band, wrap } from "@/lib/ui";

const tabCls =
  "flex-none border-b-3 border-transparent px-3.5 py-3.5 font-medium text-mute no-underline hover:text-ink aria-[current=page]:border-hot aria-[current=page]:text-ink";

/** 모듈 안 상단 고정 탭: [학습 | 테스트] + 공식 카드·용어집 */
export default function ModuleNav({ module }: { module: string }) {
  const path = usePathname();
  const base = `/${module}`;
  const inTest = path.startsWith(`${base}/test`);
  const isAux = path.startsWith(`${base}/formulas`) || path.startsWith(`${base}/glossary`);
  const tab = (href: string, on: boolean, label: string) => (
    <Link href={href} className={tabCls} aria-current={on ? "page" : undefined}>
      {label}
    </Link>
  );
  return (
    <nav className={`${band} sticky top-0 z-10 border-b border-line bg-page`} aria-label="모듈 메뉴">
      <div className={`${wrap} flex gap-1 overflow-x-auto`}>
        {tab(base, !inTest && !isAux, "학습")}
        {tab(`${base}/test`, inTest, "테스트")}
        <span className="mx-2 my-3 w-px flex-none bg-line" aria-hidden="true" />
        {tab(`${base}/formulas`, path.startsWith(`${base}/formulas`), "공식 카드")}
        {tab(`${base}/glossary`, path.startsWith(`${base}/glossary`), "용어집")}
        {/^\/[a-z]+\/ch\d{2}$/.test(path) && (
          <a href="#quiz" className={tabCls}>
            확인문제
          </a>
        )}
      </div>
    </nav>
  );
}
