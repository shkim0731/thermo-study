import Link from "next/link";
import { getModules } from "@/lib/content/load";
import { band, wrap } from "@/lib/ui";
import NavLink from "./NavLink";

const pill =
  "rounded-full px-3 py-1.5 text-sm text-on-deep-mute no-underline hover:text-white aria-[current=page]:bg-white aria-[current=page]:font-bold aria-[current=page]:text-deep2";

/** 모든 페이지 상단: 사이트 이름 + 모듈 전환 메뉴 + 표기 규칙 */
export default function SiteHeader() {
  const modules = getModules();
  return (
    <header className={`${band} bg-deep2 text-white`}>
      <div className={`${wrap} flex min-h-14 flex-wrap items-center gap-5`}>
        <Link href="/" className="mr-auto text-[17px] font-bold text-white no-underline">
          열유체 공학 학습
        </Link>
        <nav className="flex flex-wrap gap-1.5" aria-label="모듈">
          {modules.map((m) => (
            <NavLink key={m.id} href={`/${m.id}`} className={pill}>
              {m.title}
            </NavLink>
          ))}
          <NavLink href="/notation" className={`${pill} ml-2 border border-white/25`}>
            표기 규칙
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
