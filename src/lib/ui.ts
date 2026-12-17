// 여러 화면에서 반복되는 Tailwind 클래스 묶음. 한 곳에서 바꾸면 사이트 전체에 반영됩니다.
// Tailwind가 클래스를 찾을 수 있도록 항상 완성된 문자열로 씁니다(문자열 조합 금지).
import type { KeywordKind } from "./content/schema";

/** 좌우 여백 띠 */
export const band = "px-[max(5vw,16px)]";
/** 가운데 정렬 본문 폭 */
export const wrap = "mx-auto max-w-[1240px]";
/** 본문 영역 위아래 여백 */
export const mainPad = "py-[clamp(24px,4vw,48px)]";
/** 페이지 안 블록 간격 */
export const block = "pt-[clamp(32px,5vw,56px)]";

export const kicker = "m-0 font-bold text-hot";
export const lead = "m-0 max-w-[46em] text-lg text-mute";
export const hint = "text-sm text-mute";
export const empty = "text-mute";
export const notice = "rounded-r-xl border-l-4 border-hot bg-soft px-3.5 py-2.5 text-mute";
export const card = "rounded-2xl border border-line";

export const KIND_LABEL: Record<KeywordKind, string> = {
  concept: "개념",
  law: "법칙",
  equation: "식",
  condition: "조건",
  application: "응용",
};

/** 노드 종류별 색: 맵 테두리(stroke), 글자·배지(text) */
export const KIND_STYLE: Record<KeywordKind, { border: string; text: string; dashed?: boolean }> = {
  concept: { border: "border-k-concept", text: "text-k-concept" },
  law: { border: "border-k-law", text: "text-k-law" },
  equation: { border: "border-k-equation", text: "text-k-equation" },
  condition: { border: "border-k-condition", text: "text-k-condition", dashed: true },
  application: { border: "border-k-application", text: "text-k-application" },
};

/** 키워드 맵의 상자 */
export const mapCard = "flex h-full w-full flex-col justify-center overflow-hidden rounded-xl border-2 bg-page px-2 text-center";

/** 노드 종류 배지 */
export const kindBadge = (k: KeywordKind) =>
  `inline-block rounded-full border-[1.5px] border-current px-2 py-px text-xs font-bold ${KIND_STYLE[k].text}`;

// ── 문항 공통 (확인문제·테스트) ──
export const optBase = "min-h-11 rounded-[10px] border-[1.5px] px-4 py-2.5 text-left text-ink disabled:cursor-default";
export const OPT_STATE = {
  idle: "border-line bg-page",
  sel: "border-cool bg-cool/12",
  right: "border-ok bg-ok/14",
  wrong: "border-bad bg-bad/12",
};
export const btnPrimary =
  "min-h-11 rounded-[10px] bg-deep px-[18px] py-2.5 font-medium text-white disabled:cursor-default disabled:opacity-40";
export const btnGhost = "min-h-11 rounded-[10px] border border-line bg-transparent px-[18px] py-2.5 font-medium text-mute hover:text-ink";
export const qCard = "rounded-[14px] border border-line px-5 py-[18px]";
export const feedback = "mt-3 rounded-[10px] bg-soft px-3.5 py-3";
