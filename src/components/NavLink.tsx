"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** 현재 경로와 맞으면 class "on"과 aria-current를 붙이는 링크. exact가 아니면 하위 경로도 활성으로 봅니다. */
export default function NavLink({
  href,
  exact = false,
  className = "",
  children,
}: {
  href: string;
  exact?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const on = exact ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link href={href} className={`${className}${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
      {children}
    </Link>
  );
}
