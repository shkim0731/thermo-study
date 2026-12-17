import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import { band, wrap } from "@/lib/ui";

export const metadata: Metadata = {
  title: { default: "열유체 공학 학습", template: "%s · 열유체 공학 학습" },
  description: "열역학, 유체역학, 열전달을 챕터별 학습과 테스트로 공부하는 학습 사이트입니다.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <footer className={`${band} border-t border-line py-6 text-sm text-mute`}>
          <div className={wrap}>열유체 공학 학습 · 1단계 시제품</div>
        </footer>
      </body>
    </html>
  );
}
