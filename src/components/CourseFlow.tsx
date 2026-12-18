import type { Flow } from "@/lib/content/schema";
import { rich } from "@/components/visual/rich";

type Part = NonNullable<Flow["stages"][number]["part"]>;
type Props = { flow: Flow; active?: string; className?: string };

/** 단계(part)마다 그림에서 켜지는 부분 */
const ON: Record<Part, { ends: boolean; system: boolean; arrows: boolean; waste: boolean; loop: boolean }> = {
  system: { ends: false, system: true, arrows: false, waste: false, loop: false },
  balance: { ends: true, system: false, arrows: true, waste: true, loop: false },
  limit: { ends: false, system: false, arrows: false, waste: true, loop: false },
  cycle: { ends: true, system: true, arrows: true, waste: true, loop: true },
};
/** 단계 번호표를 놓는 자리 */
const BADGE: Record<Part, [number, number]> = { system: [232, 50], balance: [171, 66], limit: [282, 158], cycle: [368, 130] };

function Arrow({ x1, y1, x2, y2, tone, w = 6 }: { x1: number; y1: number; x2: number; y2: number; tone: "heat" | "work"; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 15;
  const bx = x2 - h * Math.cos(a);
  const by = y2 - h * Math.sin(a);
  const nx = 8 * Math.sin(a);
  const ny = -8 * Math.cos(a);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} className={tone === "heat" ? "stroke-hot" : "stroke-k-equation"} strokeWidth={w} />
      <path d={`M${x2},${y2}L${bx + nx},${by + ny}L${bx - nx},${by - ny}Z`} className={tone === "heat" ? "fill-hot" : "fill-k-equation"} />
    </g>
  );
}

/**
 * 과목의 큰 흐름 도식(주어진 것 → 장치 → 원하는 것, 아래로 버려지는 것).
 * active를 주면 그 단계가 맡은 부분만 진하게 보입니다. 모듈 홈과 모든 장 페이지가 같은 그림을 씁니다.
 */
function HeatWorkFlow({ flow: f, active, className }: Props) {
  const flow = { ...f, given: f.given!, want: f.want!, waste: f.waste!, system: f.system!, sink: f.sink! };
  const stage = flow.stages.find((s) => s.id === active);
  const on = stage?.part ? ON[stage.part] : undefined;
  const dim = (lit: boolean | undefined) => ({ opacity: on && !lit ? 0.4 : 1 });
  const label = `${flow.given.label}(${flow.given.note}) → ${flow.system} → ${flow.want.label}(${flow.want.note}), ${flow.waste.label}`;

  return (
    <svg viewBox="0 0 600 212" className={className ?? "w-full max-w-[720px]"} role="img" aria-label={label}>
      {/* 주어진 것 */}
      <g style={dim(on?.ends)}>
        <rect x={14} y={54} width={108} height={72} rx={10} className="fill-hot/20 stroke-hot" strokeWidth={2} />
        <text x={68} y={88} textAnchor="middle" className="fill-ink" style={{ fontSize: 22, fontWeight: 700 }}>
          {flow.given.label}
        </text>
        <text x={68} y={110} textAnchor="middle" className="fill-mute" style={{ fontSize: 12 }}>
          {flow.given.note}
        </text>
      </g>
      <g style={dim(on?.arrows)}>
        <Arrow x1={126} y1={90} x2={216} y2={90} tone="heat" />
      </g>

      {/* 장치 */}
      <g style={dim(on?.system)}>
        <rect x={220} y={44} width={160} height={92} rx={12} className="fill-cool/15 stroke-ink" strokeWidth={2} />
        <text x={300} y={(on?.loop ?? !on) ? 70 : 95} textAnchor="middle" className="fill-ink" style={{ fontSize: 14, fontWeight: 700 }}>
          {flow.system}
        </text>
      </g>
      {/* 사이클: 장치 안을 도는 고리 */}
      <g style={dim(on?.loop)}>
        <path d="M278,104a22,16 0 1 1 44,0" className="fill-none stroke-mute" strokeWidth={2.2} />
        <path d="M322,104a22,16 0 0 1 -44,0" className="fill-none stroke-mute" strokeWidth={2.2} strokeDasharray="4 3" />
        <path d="M322,104l-6,-8l10,1z" className="fill-mute" />
      </g>

      {/* 원하는 것 */}
      <g style={dim(on?.arrows)}>
        <Arrow x1={384} y1={90} x2={474} y2={90} tone="work" />
      </g>
      <g style={dim(on?.ends)}>
        <rect x={478} y={54} width={108} height={72} rx={10} className="fill-k-equation/20 stroke-k-equation" strokeWidth={2} />
        <text x={532} y={88} textAnchor="middle" className="fill-ink" style={{ fontSize: 22, fontWeight: 700 }}>
          {flow.want.label}
        </text>
        <text x={532} y={110} textAnchor="middle" className="fill-mute" style={{ fontSize: 12 }}>
          {flow.want.note}
        </text>
      </g>

      {/* 버려지는 것 */}
      <g style={dim(on?.waste)}>
        <Arrow x1={300} y1={140} x2={300} y2={180} tone="heat" w={4} />
        <text x={314} y={158} className="fill-hot" style={{ fontSize: 13, fontWeight: 700 }}>
          {flow.waste.label}
        </text>
        <text x={314} y={174} className="fill-mute" style={{ fontSize: 11 }}>
          {flow.waste.note}
        </text>
        <rect x={220} y={184} width={160} height={24} rx={6} className="fill-cool/25 stroke-cool" strokeWidth={1.5} />
        <text x={300} y={201} textAnchor="middle" className="fill-ink" style={{ fontSize: 12 }}>
          {rich(flow.sink, 12)}
        </text>
      </g>

      {/* 단계 번호표 */}
      {flow.stages.map((s, i) => {
        const [x, y] = BADGE[s.part ?? "system"];
        const lit = !stage || s === stage;
        return (
          <g key={s.id} style={{ opacity: lit ? 1 : 0.3 }}>
            <circle cx={x} cy={y} r={11} className={s === stage ? "fill-hot stroke-page" : "fill-deep stroke-page"} strokeWidth={2} />
            <text x={x} y={y + 4.5} textAnchor="middle" className="fill-white" style={{ fontSize: 13, fontWeight: 700 }}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * 사슬형 큰 그림: 상자(nodes)를 왼쪽에서 오른쪽으로 잇고, 끝에서 가지(ends)로 갈라집니다.
 * 예: F = ma → 나비에–스토크스 방정식 → 속도장 → 관 안: 압력손실 / 관 밖: 항력·양력
 */
function ChainFlow({ flow, active, className }: Props) {
  const { nodes, ends } = flow.chain!;
  const stage = flow.stages.find((s) => s.id === active);
  const lit = (id: string) => !stage || (stage.on ?? []).includes(id);
  const W = 640;
  const H = 212;
  const nw = 118;
  const nh = 64;
  const ew = 138;
  const eh = Math.min(56, (H - 24 - (ends.length - 1) * 14) / ends.length);
  const x0 = 10;
  const gap = (W - x0 - 10 - ew - nodes.length * nw) / nodes.length;
  const nx = (i: number) => x0 + i * (nw + gap);
  const cy = H / 2;
  const ex = W - 10 - ew;
  const ey = (j: number) => cy + (j - (ends.length - 1) / 2) * (eh + 14);
  const badge = (id: string) => flow.stages.findIndex((s) => (s.on ?? [])[0] === id);
  const label = [...nodes.map((n) => n.label), ends.map((e) => e.label).join(" / ")].join(" → ");
  const arrow = (x1: number, y1: number, x2: number, y2: number, on: boolean, key: string) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const bx = x2 - 11 * Math.cos(a);
    const by = y2 - 11 * Math.sin(a);
    return (
      <g key={key} style={{ opacity: on ? 1 : 0.4 }}>
        <line x1={x1} y1={y1} x2={bx} y2={by} className="stroke-ink" strokeWidth={3} />
        <path d={`M${x2},${y2}L${bx + 6 * Math.sin(a)},${by - 6 * Math.cos(a)}L${bx - 6 * Math.sin(a)},${by + 6 * Math.cos(a)}Z`} className="fill-ink" />
      </g>
    );
  };
  const mark = (id: string, x: number, y: number) => {
    const i = badge(id);
    if (i < 0) return null;
    const s = flow.stages[i];
    return (
      <g style={{ opacity: !stage || s === stage ? 1 : 0.3 }}>
        <circle cx={x} cy={y} r={11} className={s === stage ? "fill-hot stroke-page" : "fill-deep stroke-page"} strokeWidth={2} />
        <text x={x} y={y + 4.5} textAnchor="middle" className="fill-white" style={{ fontSize: 13, fontWeight: 700 }}>
          {i + 1}
        </text>
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className ?? "w-full max-w-[780px]"} role="img" aria-label={label}>
      {nodes.map((n, i) => (
        <g key={n.id}>
          <g style={{ opacity: lit(n.id) ? 1 : 0.4 }}>
            <rect x={nx(i)} y={cy - nh / 2} width={nw} height={nh} rx={10} className={i === 0 ? "fill-k-equation/20 stroke-k-equation" : "fill-cool/15 stroke-ink"} strokeWidth={2} />
            <text x={nx(i) + nw / 2} y={cy - 3} textAnchor="middle" className="fill-ink" style={{ fontSize: 15, fontWeight: 700 }}>
              {rich(n.label, 15)}
            </text>
            <text x={nx(i) + nw / 2} y={cy + 17} textAnchor="middle" className="fill-mute" style={{ fontSize: 11 }}>
              {n.note}
            </text>
          </g>
          {mark(n.id, nx(i) + 12, cy - nh / 2)}
          {i < nodes.length - 1 && arrow(nx(i) + nw + 3, cy, nx(i + 1) - 3, cy, lit(n.id) || lit(nodes[i + 1].id), `a${i}`)}
        </g>
      ))}
      {ends.map((e, j) => (
        <g key={e.id}>
          {arrow(nx(nodes.length - 1) + nw + 3, cy, ex - 3, ey(j), lit(e.id), `e${j}`)}
          <g style={{ opacity: lit(e.id) ? 1 : 0.4 }}>
            <rect x={ex} y={ey(j) - eh / 2} width={ew} height={eh} rx={10} className="fill-hot/20 stroke-hot" strokeWidth={2} />
            <text x={ex + ew / 2} y={ey(j) - 2} textAnchor="middle" className="fill-ink" style={{ fontSize: 15, fontWeight: 700 }}>
              {rich(e.label, 15)}
            </text>
            <text x={ex + ew / 2} y={ey(j) + 16} textAnchor="middle" className="fill-mute" style={{ fontSize: 11 }}>
              {e.note}
            </text>
          </g>
          {mark(e.id, ex + 12, ey(j) - eh / 2)}
        </g>
      ))}
    </svg>
  );
}

/** 과목의 큰 그림: module.yaml flow에 chain이 있으면 사슬형, 없으면 열역학형으로 그립니다 */
export default function CourseFlow(props: Props) {
  return props.flow.chain ? <ChainFlow {...props} /> : <HeatWorkFlow {...props} />;
}

/** 큰 그림을 한 줄로 줄인 말(예: 열 → 일) */
export function flowShort(flow: Flow) {
  return flow.chain ? `${flow.chain.nodes[0].label} → ${flow.chain.nodes.at(-1)!.label}` : `${flow.given!.label} → ${flow.want!.label}`;
}

/** 그림 규칙 범례의 표시 하나 */
export function LegendMark({ mark }: { mark: NonNullable<Flow["legend"]>[number]["mark"] }) {
  const line = (c: string, f: string) => (
    <>
      <line x1={2} x2={30} y1={10} y2={10} className={c} strokeWidth={3.5} />
      <path d="M40,10L29,4L29,16Z" className={f} />
    </>
  );
  return (
    <svg viewBox="0 0 42 20" className="w-[42px] flex-none" aria-hidden="true">
      {mark === "heat" && line("stroke-hot", "fill-hot")}
      {mark === "work" && line("stroke-k-equation", "fill-k-equation")}
      {mark === "mass" && line("stroke-cool", "fill-cool")}
      {mark === "boundary" && <rect x={4} y={3} width={34} height={14} rx={3} className="fill-none stroke-ink" strokeWidth={1.8} strokeDasharray="5 3" />}
      {mark === "hot" && <rect x={4} y={3} width={34} height={14} rx={3} className="fill-hot/25 stroke-hot" strokeWidth={1.5} />}
      {mark === "cold" && <rect x={4} y={3} width={34} height={14} rx={3} className="fill-cool/25 stroke-cool" strokeWidth={1.5} />}
      {mark === "force" && line("stroke-k-equation", "fill-k-equation")}
      {mark === "pressure" && line("stroke-hot", "fill-hot")}
      {mark === "velocity" && line("stroke-cool", "fill-cool")}
      {mark === "wall" && (
        <>
          <line x1={3} x2={39} y1={8} y2={8} className="stroke-ink" strokeWidth={2.2} />
          <path d="M6,9l-4,6M14,9l-4,6M22,9l-4,6M30,9l-4,6M38,9l-4,6" className="stroke-mute" strokeWidth={1.3} />
        </>
      )}
      {mark === "state" && (
        <>
          <path d="M4,16C14,15 22,9 38,4" className="fill-none stroke-mute" strokeWidth={1.6} />
          <circle cx={21} cy={10.5} r={4.5} className="fill-hot stroke-page" strokeWidth={1.5} />
        </>
      )}
    </svg>
  );
}
