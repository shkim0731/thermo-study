"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { catalog } from "@/content/catalog";

export default function SiteHeader() {
  const current = usePathname().split("/")[1];
  return (
    <header className="band">
      <div className="wrap">
        <Link href="/" className="brand">
          열유체 공학 학습
        </Link>
        <nav className="mods" aria-label="과목">
          {catalog.map((m) =>
            m.ready ? (
              <Link key={m.id} href={`/${m.id}`} className={current === m.id ? "on" : ""}>
                {m.title}
              </Link>
            ) : (
              <span key={m.id}>{m.title} · 준비 중</span>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
