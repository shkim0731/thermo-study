import Link from "next/link";
import { getModules } from "@/lib/content/load";
import NavLink from "./NavLink";

/** 모든 페이지 상단: 사이트 이름 + 모듈 전환 메뉴 + 표기 규칙 */
export default function SiteHeader() {
  const modules = getModules();
  return (
    <header className="band">
      <div className="wrap">
        <Link href="/" className="brand">
          열유체 공학 학습
        </Link>
        <nav className="mods" aria-label="모듈">
          {modules.map((m) => (
            <NavLink key={m.id} href={`/${m.id}`}>
              {m.title}
            </NavLink>
          ))}
          <NavLink href="/notation" className="aux">
            표기 규칙
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
