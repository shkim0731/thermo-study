// 상단 메뉴와 첫 화면에 쓰는 가벼운 과목 목록입니다(클라이언트 번들에 들어갑니다).
// 새 과목을 추가하면 ready를 true로 바꾸고 content/index.ts에도 등록합니다.
export type CatalogEntry = { id: string; title: string; en: string; ready: boolean; desc: string };

export const catalog: CatalogEntry[] = [
  { id: "thermo", title: "열역학", en: "Thermodynamics", ready: true, desc: "계와 상태, 순수물질의 성질, 열역학 제1법칙" },
  { id: "fluid", title: "유체역학", en: "Fluid Mechanics", ready: false, desc: "준비 중" },
  { id: "heat", title: "열전달", en: "Heat Transfer", ready: false, desc: "준비 중" },
];
