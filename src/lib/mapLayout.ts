// 키워드 맵(계층형 마인드맵) 좌표 계산. 학습 페이지 맵과 테스트의 빈칸 맵이 같이 씁니다.
// 노드는 격자(row = 위에서부터 단계, col = 왼쪽에서부터 칸)에 놓이고, 연결선은 위 → 아래로 꺾은선으로 잇습니다.

export const COL_W = 204;
export const CARD_W = 176;
export const CARD_H = 66;
export const ROW_GAP = 54;
const PAD = 14;
const ROW_H = CARD_H + ROW_GAP;

export type GridNode = { k: string; row: number; col: number };
export type GridEdge = readonly [string, string, string, "condition"?];
export type EdgePath = {
  a: string;
  b: string;
  label: string;
  cond: boolean;
  d: string;
  /** 화살촉: 끝점과 방향 */
  tip: { x: number; y: number; dir: "down" | "up" | "left" | "right" };
  /** 관계 말 위치 */
  text: { x: number; y: number; anchor: "start" | "middle" | "end" };
};

export function mapLayout(nodes: readonly GridNode[], edges: readonly GridEdge[]) {
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  const W = PAD * 2 + cols * COL_W;
  const H = PAD * 2 + rows * ROW_H - ROW_GAP;
  const cx = (n: GridNode) => PAD + (n.col + 0.5) * COL_W;
  const top = (n: GridNode) => PAD + n.row * ROW_H;
  const byId = new Map(nodes.map((n) => [n.k, n]));
  const box = Object.fromEntries(nodes.map((n) => [n.k, { x: cx(n) - CARD_W / 2, y: top(n) }]));

  // 같은 줄 안에서의 순서: 가로 구간이 겹쳐 보이지 않게 줄마다 높이를 조금씩 달리합니다.
  const lane = (n: GridNode) => nodes.filter((m) => m.row === n.row && m.col < n.col).length % 3;
  // 한 노드로 들어오는 선이 여럿이면 들어오는 자리를 나눕니다.
  const port = (a: GridNode, b: GridNode) => {
    const from = edges
      .filter(([s, t]) => t === b.k && byId.get(s) && byId.get(s)!.row !== b.row)
      .map(([s]) => byId.get(s)!)
      .sort((p, q) => cx(p) - cx(q));
    return (from.indexOf(a) - (from.length - 1) / 2) * 30;
  };
  /** x 위치의 세로선이 사이 줄의 상자를 지나지 않는지 */
  const clear = (x: number, r1: number, r2: number) =>
    !nodes.some((n) => n.row > Math.min(r1, r2) && n.row < Math.max(r1, r2) && Math.abs(cx(n) - x) < CARD_W / 2 + 8);

  const paths: EdgePath[] = [];
  for (const [ak, bk, label, c] of edges) {
    const a = byId.get(ak);
    const b = byId.get(bk);
    if (!a || !b) continue;
    const base = { a: ak, b: bk, label, cond: c === "condition" };
    const ax = cx(a);
    const bx = cx(b);
    if (a.row === b.row) {
      const y = top(a) + CARD_H / 2;
      const s = bx > ax ? 1 : -1;
      const x1 = ax + (s * CARD_W) / 2;
      const x2 = bx - (s * CARD_W) / 2;
      paths.push({ ...base, d: `M${x1},${y}H${x2}`, tip: { x: x2, y, dir: s > 0 ? "right" : "left" }, text: { x: (x1 + x2) / 2, y: top(a) - 6, anchor: "middle" } });
      continue;
    }
    const s = b.row > a.row ? 1 : -1;
    const y0 = s > 0 ? top(a) + CARD_H : top(a);
    const yEnd = s > 0 ? top(b) : top(b) + CARD_H;
    const y1 = y0 + s * (12 + lane(a) * 8);
    const off = port(a, b);
    const px = bx + off;
    let d: string;
    if (Math.abs(b.row - a.row) === 1 || clear(px, a.row, b.row)) d = `M${ax},${y0}V${y1}H${px}V${yEnd}`;
    else {
      // 사이 줄에 상자가 있으면 칸 사이 틈으로 돌아갑니다.
      const side = ax >= bx ? 1 : -1;
      const gutters = [side, -side, 2 * side, -2 * side].map((k) => bx + (k > 0 ? k - 0.5 : k + 0.5) * COL_W);
      const gx = gutters.find((x) => x > 0 && x < W && clear(x, a.row, b.row)) ?? gutters[0];
      d = `M${ax},${y0}V${y1}H${gx}V${yEnd - s * 10}H${px}V${yEnd}`;
    }
    const right = off >= 0;
    paths.push({ ...base, d, tip: { x: px, y: yEnd, dir: s > 0 ? "down" : "up" }, text: { x: px + (right ? 6 : -6), y: yEnd - s * 13 + 4, anchor: right ? "start" : "end" } });
  }
  return { W, H, box, paths };
}
