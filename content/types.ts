// 과목(모듈) 콘텐츠 타입.
// 문자열 안의 \( \), \[ \]는 KaTeX 수식이며, lib/math.ts가 서버에서 HTML로 렌더링합니다.

export type Keyword = { id: string; term: string; en: string; desc: string };

export type MapNode = { k: string; x: number; y: number };

/** [출발 키워드 id, 도착 키워드 id, 연결 라벨] */
export type MapEdge = [string, string, string];

export type Question =
  | { type: "ox"; q: string; answer: boolean; explain: string }
  | { type: "mc"; q: string; options: string[]; answer: number; explain: string };

export type Section = { h: string; body: string };

export type Chapter = {
  id: string;
  no: number;
  title: string;
  en: string;
  lead: string;
  summary: string[];
  keywords: Keyword[];
  map: { center?: string; nodes: MapNode[]; edges: MapEdge[] };
  sections: Section[];
  questions: Question[];
};

export type Module = {
  id: string;
  title: string;
  en: string;
  textbook: string;
  /** 모듈 첫 화면 소개 문구 */
  intro: string;
  /** 페이지 하단 출처 표기 */
  source: string;
  chapters: Chapter[];
};
