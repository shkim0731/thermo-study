// 테스트 화면(브라우저)으로 넘기는 문제은행 형태. 문자열은 모두 렌더링된 HTML입니다.
// 서버 전용 코드(markdown·mathjs)를 끌어오지 않도록 이 파일은 타입만 둡니다.
import type { KeywordKind } from "../content/schema";
import type { MapView } from "../view";

export type QType = "ox" | "mc" | "blank" | "derive" | "calc";
export const Q_TYPES: QType[] = ["ox", "mc", "blank", "calc", "derive"];
export const TYPE_LABEL: Record<QType, string> = {
  ox: "O/X",
  mc: "4지선다",
  blank: "키워드맵 빈칸",
  calc: "응용 계산",
  derive: "수식 유도",
};

type Base = { id: string; chapters: number[]; difficulty: 1 | 2 | 3; source: string; q: string; explain: string };

export type OxItem = Base & { type: "ox"; answer: boolean };
export type McItem = Base & { type: "mc"; options: string[]; answer: number };

/** 계산형 변형 하나: 매개변수 표기값과 그때의 정답 */
export type Variant = { values: Record<string, string>; answer: number };
export type CalcItem = Base & { type: "calc"; unit: string; tol: number; variants: Variant[] };

export type StepView = { label: string; text?: string; tex?: string };
export type DeriveItem = Base & {
  type: "derive";
  mode: "order" | "fill" | "assume";
  title: string;
  steps: StepView[];
  /** fill·assume: 가린 단계 번호(0부터)와 선지(0번이 정답) */
  hidden?: number;
  choices?: string[];
};

/** 키워드맵 빈칸: 챕터 맵에서 실행 시 노드 2~4개를 가립니다(저장하지 않는 문항). */
export type BlankItem = Base & {
  type: "blank";
  map: MapView;
  terms: Record<string, { term: string; kind: KeywordKind; desc: string }>;
  /** 단어 은행에 섞을 오답 용어(다른 장 키워드) */
  others: string[];
};

export type BankItem = OxItem | McItem | CalcItem | DeriveItem | BlankItem;

export type CaseStepView =
  | { key: string; type: "calc"; q: string; unit: string; tol: number; explain: string }
  | { key: string; type: "mc"; q: string; options: string[]; answer: number; explain: string };

/** 복합형 변형: 매개변수와 단계별 정답 표기값(key → 값), 단계별 정답 수치 */
export type CaseVariant = { values: Record<string, string>; answers: Record<string, number> };

export type CaseView = {
  id: string;
  title: string;
  chapters: number[];
  difficulty: 1 | 2 | 3;
  source: string;
  intro?: string;
  steps: CaseStepView[];
  variants: CaseVariant[];
};

export type Bank = {
  module: string;
  /** 범위 안 작성된 장: 번호와 제목 */
  chapters: { no: number; title: string }[];
  items: BankItem[];
};
