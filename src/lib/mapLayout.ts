// 키워드 맵 좌표 계산 (학습 페이지 맵과 테스트의 빈칸 맵이 같이 씁니다)
import type { KeywordMap } from "./content/schema";

export const MAP_W = 860;
export const MAP_H = 470;
export const MAP_PX = 70;
export const MAP_PY = 30;

/** 좌표(0~1)를 SVG 좌표로. 좌표가 없는 노드는 원 둘레에 자동 배치합니다. */
export function mapLayout(map: KeywordMap) {
  const missing = map.nodes.filter((n) => n.x === undefined);
  const pos: Record<string, [number, number]> = {};
  map.nodes.forEach((n) => {
    let x = n.x;
    let y = n.y;
    if (x === undefined || y === undefined) {
      const i = missing.indexOf(n);
      const a = (2 * Math.PI * i) / missing.length - Math.PI / 2;
      x = +(0.5 + 0.42 * Math.cos(a)).toFixed(2);
      y = +(0.5 + 0.42 * Math.sin(a)).toFixed(2);
    }
    pos[n.k] = [MAP_PX + x * (MAP_W - 2 * MAP_PX), MAP_PY + y * (MAP_H - 2 * MAP_PY)];
  });
  return { pos, missing };
}

/** 노드 상자 너비(용어 글자 수 기준) */
export const nodeWidth = (term: string) => term.length * 17 + 30;
