import type { ReactNode } from "react";
import type { LABELS } from "@/lib/content/scenes/thermo2";
import { ARROW, Arr, BOX, COLD_SIDE, DASH, HOT_SIDE, LINE, Reservoir, StateDot, Svg, Tx } from "./kit";

/**
 * 상황 도식 (열역학 6~10장). 모양은 여기서, 글자는 YAML labels에서 받습니다. 부품은 ./kit만 씁니다.
 * 그래프 앞에 놓아 "어떤 장치·용기에서 무엇이 드나드는 상황인지"를 먼저 보여 줍니다.
 * 색: 열 = 주황(heat), 일 = 보라(work), 유체 흐름 = 파랑(mass), 검사면 = 점선.
 */
type L = Record<string, string>;

const HOT_GAS = "fill-hot/25";
const GAS = "fill-cool/15";
const SOLID = "fill-soft stroke-ink";

/** 사다리꼴 장치: 왼쪽 반높이 h0, 오른쪽 반높이 h1 (압축기 h0 > h1, 터빈 h0 < h1) */
function Trap({ x0, x1, cy, h0, h1, children }: { x0: number; x1: number; cy: number; h0: number; h1: number; children?: string }) {
  return (
    <g>
      <path d={`M${x0},${cy - h0}L${x1},${cy - h1}V${cy + h1}L${x0},${cy + h0}Z`} className={BOX} strokeWidth={LINE} />
      {children && (
        <Tx x={(x0 + x1) / 2} y={cy + 4} bold size={11}>
          {children}
        </Tx>
      )}
    </g>
  );
}

/** 이름이 들어간 장치 상자 */
function Dev({ x, y, w, h, children, cls = BOX, size = 12 }: { x: number; y: number; w: number; h: number; children: string; cls?: string; size?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className={cls} strokeWidth={LINE} />
      <Tx x={x + w / 2} y={y + h / 2 + 4} bold size={size}>
        {children}
      </Tx>
    </g>
  );
}

/** 피스톤-실린더(세로): 바닥 yb, 폭 w, 기체 높이 gas. 피스톤과 막대까지 */
function Cyl({ x, yb, w = 90, top = 110, gas, hot }: { x: number; yb: number; w?: number; top?: number; gas: number; hot?: boolean }) {
  const py = yb - gas - 12;
  return (
    <g>
      <rect x={x} y={yb - gas} width={w} height={gas} className={hot ? HOT_GAS : GAS} />
      <path d={`M${x},${yb - top}V${yb}H${x + w}V${yb - top}`} className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={x + 2} y={py} width={w - 4} height={12} className={SOLID} strokeWidth={1.5} />
      <line x1={x + w / 2} y1={py} x2={x + w / 2} y2={Math.max(yb - top - 8, py - 30)} className="stroke-ink" strokeWidth={LINE} />
    </g>
  );
}

/** 상자 안의 기체 분자 점 */
function Dots({ x, y, w, h, n }: { x: number; y: number; w: number; h: number; n: number }) {
  const cols = Math.ceil(Math.sqrt((n * w) / h));
  const rows = Math.ceil(n / cols);
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        const jx = ((k * 37) % 11) - 5;
        const jy = ((k * 53) % 9) - 4;
        return <circle key={k} cx={x + ((c + 0.5) * w) / cols + jx} cy={y + ((r + 0.5) * h) / rows + jy} r={3.2} className="fill-cool" />;
      })}
    </g>
  );
}

// ── 6장 ────────────────────────────────────────────────
/** 같은 두 상태 사이의 두 가역 경로 (정적 → 등온 / 등온 → 정적) */
function TwoPaths(l: L) {
  return (
    <Svg w={640} h={330} label={`${l.a}, ${l.c}`}>
      {/* 상태 1, 2 */}
      <Cyl x={40} yb={215} gas={34} />
      <Tx x={85} y={238} bold>
        {l.s1}
      </Tx>
      <Cyl x={510} yb={215} gas={96} hot />
      <Tx x={555} y={238} bold>
        {l.s2}
      </Tx>
      {/* 경로 A: 위 (정적 가열 → 등온 팽창) */}
      <Cyl x={275} yb={130} gas={34} hot />
      <Arr x1={140} y1={140} x2={262} y2={90} tone="mute" />
      <Arr x1={378} y1={90} x2={500} y2={140} tone="mute" />
      <Tx x={320} y={14} bold tone="ink">
        {l.a}
      </Tx>
      <Arr x1={320} y1={160} x2={320} y2={134} tone="heat" />
      <Tx x={332} y={158} a="start" tone="heat" bold>
        {l.qa}
      </Tx>
      {/* 경로 C: 아래 (등온 팽창 → 정적 가열) */}
      <Cyl x={275} yb={300} gas={96} />
      <Arr x1={140} y1={190} x2={262} y2={240} tone="mute" />
      <Arr x1={378} y1={240} x2={500} y2={190} tone="mute" />
      <Arr x1={240} y1={300} x2={273} y2={270} tone="heat" />
      <Tx x={236} y={300} a="end" tone="heat" bold>
        {l.qc}
      </Tx>
      <Tx x={320} y={322} bold>
        {l.c}
      </Tx>
    </Svg>
  );
}

/** 추를 얹은 피스톤 아래에서 끓는 물 (압력 일정) */
function Boiling(l: L) {
  const x = 120;
  const w = 180;
  return (
    <Svg w={540} h={270} label={l.x}>
      <rect x={x} y={170} width={w} height={60} className="fill-cool/35" />
      <rect x={x} y={102} width={w} height={68} className={GAS} />
      <path d={`M${x},40V230H${x + w}V40`} className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={x + 2} y={90} width={w - 4} height={12} className={SOLID} strokeWidth={1.5} />
      <rect x={x + 50} y={58} width={w - 100} height={32} rx={3} className="fill-ink/70" />
      <Tx x={x + w / 2} y={50} bold size={11}>
        {l.weight}
      </Tx>
      <Tx x={x + w / 2} y={141} tone="mass" bold>
        {l.vapor}
      </Tx>
      <Tx x={x + w / 2} y={205} tone="mass" bold>
        {l.liquid}
      </Tx>
      {/* 기포 */}
      {[
        [160, 190],
        [200, 182],
        [250, 194],
        [275, 180],
      ].map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r={4} className="fill-page stroke-cool" strokeWidth={1.4} />
      ))}
      {[160, 210, 260].map((ax) => (
        <Arr key={ax} x1={ax} y1={266} x2={ax} y2={236} tone="heat" w={ARROW.main} />
      ))}
      <Tx x={x - 12} y={258} a="end" tone="heat" bold>
        {l.q}
      </Tx>
      <Tx x={x + w + 16} y={174} a="start" bold>
        {l.x}
      </Tx>
      <line x1={x + w + 4} y1={170} x2={x + w + 12} y2={170} className="stroke-mute" strokeWidth={1.3} />
    </Svg>
  );
}

/** 고체·액체 덩어리를 데움: 처음 → 끝 */
function HeatBlock(l: L) {
  return (
    <Svg w={540} h={210} label={l.note}>
      <rect x={50} y={50} width={150} height={80} rx={8} className={GAS + " stroke-ink"} strokeWidth={LINE} />
      <Tx x={125} y={95} bold>
        {l.before}
      </Tx>
      <Arr x1={214} y1={90} x2={320} y2={90} tone="mute" />
      <rect x={335} y={50} width={150} height={80} rx={8} className={HOT_SIDE} strokeWidth={LINE} />
      <Tx x={410} y={95} bold>
        {l.after}
      </Tx>
      {[380, 440].map((ax) => (
        <Arr key={ax} x1={ax} y1={170} x2={ax} y2={136} tone="heat" w={ARROW.main} />
      ))}
      <Tx x={452} y={164} a="start" tone="heat" bold>
        {l.q}
      </Tx>
      <Tx x={270} y={196} tone="mute" size={11}>
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 피스톤-실린더 속 이상기체: 상태 1 → 상태 2 (압축, 일 들어옴, 열 나감) */
function GasStates(l: L) {
  return (
    <Svg w={560} h={260} label={l.process}>
      <Cyl x={60} yb={215} gas={120} top={150} />
      <Tx x={105} y={240} bold>
        {l.s1}
      </Tx>
      <Arr x1={176} y1={150} x2={346} y2={150} tone="mute" />
      <Tx x={261} y={138} tone="mute" size={11}>
        {l.process}
      </Tx>
      <Cyl x={370} yb={215} gas={52} top={150} hot />
      <Tx x={415} y={240} bold>
        {l.s2}
      </Tx>
      <Arr x1={415} y1={24} x2={415} y2={108} tone="work" w={ARROW.main} />
      <Tx x={427} y={40} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Arr x1={464} y1={192} x2={530} y2={192} tone="heat" w={ARROW.main} />
      <Tx x={497} y={180} tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

/** 칸막이를 걷어 낸 단열 강체 용기: 자유 팽창 */
function FreeExpansion(l: L) {
  const box = (x: number) => (
    <g>
      <rect x={x - 4} y={36} width={238} height={128} rx={6} className="fill-none stroke-mute/50" strokeWidth={5} />
      <rect x={x} y={40} width={230} height={120} rx={4} className="fill-none stroke-ink" strokeWidth={LINE} />
    </g>
  );
  return (
    <Svg w={580} h={222} label={`${l.before} → ${l.after}`}>
      <Tx x={135} y={24} bold size={13}>
        {l.before}
      </Tx>
      {box(20)}
      <rect x={20} y={40} width={115} height={120} className={GAS} />
      <line x1={135} y1={40} x2={135} y2={160} className="stroke-ink" strokeWidth={3} />
      <Dots x={24} y={46} w={106} h={108} n={10} />
      <Tx x={78} y={184} tone="mass" bold size={11}>
        {l.gas}
      </Tx>
      <Tx x={192} y={104} tone="mute">
        {l.vacuum}
      </Tx>
      <Arr x1={266} y1={100} x2={310} y2={100} tone="mute" />
      <Tx x={445} y={24} bold size={13}>
        {l.after}
      </Tx>
      {box(330)}
      <rect x={330} y={40} width={230} height={120} className={GAS} />
      <line x1={445} y1={40} x2={445} y2={160} className="stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
      <Dots x={336} y={46} w={218} h={108} n={10} />
      <Tx x={290} y={212} tone="mute" size={11}>
        {l.wall}
      </Tx>
    </Svg>
  );
}

/** 고온 쪽 → 벽 → 저온 쪽으로 넘어가는 열 */
function HeatFlow(l: L) {
  return (
    <Svg w={540} h={180} label={l.q}>
      <Reservoir x={20} y={40} w={170} h={90} side="hot">
        {l.hot}
      </Reservoir>
      <rect x={250} y={30} width={40} height={110} className={SOLID} strokeWidth={LINE} />
      <Reservoir x={350} y={40} w={170} h={90} side="cold">
        {l.cold}
      </Reservoir>
      <Arr x1={194} y1={85} x2={346} y2={85} tone="heat" w={ARROW.main} />
      <Tx x={320} y={72} tone="heat" bold>
        {l.q}
      </Tx>
      <Tx x={270} y={166} tone="mute" size={11}>
        {l.wall}
      </Tx>
    </Svg>
  );
}

// ── 7장 ────────────────────────────────────────────────
/** 높이가 오르며 좁아지는 관: 물이 1 → 2로 흐름 */
function NozzleRise(l: L) {
  return (
    <Svg w={620} h={262} label={l.flow}>
      <path d="M20,150H190L350,75H470M20,200H200L360,115H470" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M20,150H190L350,75H470V115H360L200,200H20Z" className={GAS} />
      <Arr x1={40} y1={175} x2={150} y2={175} tone="mass" w={ARROW.main} />
      <Arr x1={372} y1={95} x2={460} y2={95} tone="mass" w={ARROW.main} />
      <StateDot x={170} y={175} n="1" dy={-14} />
      <StateDot x={470} y={95} n="2" dx={14} dy={4} a="start" />
      <Tx x={20} y={140} a="start" bold>
        {l.in}
      </Tx>
      <Tx x={470} y={64} a="end" bold>
        {l.out}
      </Tx>
      <Tx x={20} y={222} a="start" tone="mass" size={11}>
        {l.flow}
      </Tx>
      <line x1={10} y1={246} x2={600} y2={246} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Tx x={600} y={240} a="end" tone="mute" size={11}>
        {l.datum}
      </Tx>
      <line x1={530} y1={175} x2={530} y2={95} className="stroke-mute" strokeWidth={1.3} />
      <path d="M522,175H538M522,95H538" className="stroke-mute" strokeWidth={1.3} />
      <line x1={480} y1={175} x2={522} y2={175} className="stroke-mute" strokeWidth={1} strokeDasharray={DASH.aux} />
      <Tx x={540} y={139} a="start" size={11}>
        {l.dz}
      </Tx>
    </Svg>
  );
}

/** 냉각되는 정상유동 압축기 */
function Compressor(l: L) {
  return (
    <Svg w={540} h={240} label={l.device}>
      <rect x={150} y={42} width={220} height={150} rx={8} className="fill-none stroke-ink" strokeWidth={LINE} strokeDasharray={DASH.cv} />
      <Tx x={156} y={208} a="start" tone="mute" size={11}>
        {l.cv}
      </Tx>
      <Trap x0={200} x1={320} cy={117} h0={50} h1={24}>
        {l.device}
      </Trap>
      <Arr x1={30} y1={117} x2={196} y2={117} tone="mass" w={ARROW.main} />
      <Tx x={30} y={104} a="start" tone="mass" bold>
        {l.in}
      </Tx>
      <Arr x1={324} y1={117} x2={510} y2={117} tone="mass" w={ARROW.main} />
      <Tx x={510} y={104} a="end" tone="mass" bold>
        {l.out}
      </Tx>
      <Arr x1={260} y1={8} x2={260} y2={74} tone="work" w={ARROW.main} />
      <Tx x={272} y={24} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Arr x1={260} y1={160} x2={260} y2={230} tone="heat" w={ARROW.main} />
      <Tx x={272} y={222} a="start" tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

/** 관 속에서 식으며 주위에 열을 주는 공기 */
function Cooler(l: L) {
  return (
    <Svg w={540} h={220} label={l.pipe}>
      <path d="M30,50H510M30,94H510" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={30} y={50} width={480} height={44} className={GAS} />
      <Arr x1={44} y1={72} x2={150} y2={72} tone="mass" w={ARROW.main} />
      <Arr x1={390} y1={72} x2={496} y2={72} tone="mass" w={ARROW.main} />
      <StateDot x={44} y={72} n="1" dy={-30} />
      <StateDot x={496} y={72} n="2" dy={-30} />
      <Tx x={44} y={116} a="start" bold>
        {l.in}
      </Tx>
      <Tx x={496} y={116} a="end" bold>
        {l.out}
      </Tx>
      <Tx x={270} y={40} tone="mass" size={11}>
        {l.pipe}
      </Tx>
      <Reservoir x={140} y={160} w={260} h={46} side="cold">
        {l.surr}
      </Reservoir>
      {[220, 320].map((ax) => (
        <Arr key={ax} x1={ax} y1={98} x2={ax} y2={156} tone="heat" w={ARROW.main} />
      ))}
      <Tx x={332} y={134} a="start" tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

/** 중간냉각을 둔 2단 압축: 1 → 2 → 3 → 4 */
function TwoStage(l: L) {
  const cy = 120;
  return (
    <Svg w={620} h={240} label={`${l.c1} → ${l.cooler} → ${l.c2}`}>
      <Trap x0={70} x1={160} cy={cy} h0={44} h1={22}>
        {l.c1}
      </Trap>
      <Dev x={250} y={cy - 24} w={110} h={48}>
        {l.cooler}
      </Dev>
      <Trap x0={450} x1={540} cy={cy} h0={44} h1={22}>
        {l.c2}
      </Trap>
      <Arr x1={6} y1={cy} x2={66} y2={cy} tone="mass" w={ARROW.main} />
      <Arr x1={164} y1={cy} x2={246} y2={cy} tone="mass" w={ARROW.main} />
      <Arr x1={364} y1={cy} x2={446} y2={cy} tone="mass" w={ARROW.main} />
      <Arr x1={544} y1={cy} x2={614} y2={cy} tone="mass" w={ARROW.main} />
      <StateDot x={30} y={cy} n="1" dy={-14} />
      <StateDot x={205} y={cy} n="2" dy={-14} />
      <StateDot x={405} y={cy} n="3" dy={-14} />
      <StateDot x={580} y={cy} n="4" dy={-14} />
      <Arr x1={115} y1={20} x2={115} y2={78} tone="work" w={ARROW.main} />
      <Tx x={127} y={36} a="start" tone="work" bold>
        {l.w1}
      </Tx>
      <Arr x1={495} y1={20} x2={495} y2={78} tone="work" w={ARROW.main} />
      <Tx x={507} y={36} a="start" tone="work" bold>
        {l.w2}
      </Tx>
      <Arr x1={305} y1={148} x2={305} y2={200} tone="heat" w={ARROW.main} />
      <Tx x={317} y={192} a="start" tone="heat" bold>
        {l.q}
      </Tx>
      <Tx x={305} y={232} tone="mute" size={11}>
        {l.mid}
      </Tx>
    </Svg>
  );
}

/** 같은 압력 상승: 액체 펌프 vs 증기 압축기 */
function PumpCompressor(l: L) {
  const cy = 120;
  return (
    <Svg w={620} h={230} label={`${l.pump}, ${l.comp}`}>
      <circle cx={150} cy={cy} r={30} className={"fill-cool/35 stroke-ink"} strokeWidth={LINE} />
      <Arr x1={30} y1={cy} x2={116} y2={cy} tone="mass" w={ARROW.main} />
      <Arr x1={184} y1={cy} x2={262} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={30} y={cy - 12} a="start" tone="mass" bold>
        {l.pumpIn}
      </Tx>
      <Arr x1={150} y1={30} x2={150} y2={86} tone="work" w={ARROW.main} />
      <Tx x={162} y={46} a="start" tone="work" bold>
        {l.w1}
      </Tx>
      <Tx x={150} y={176} bold>
        {l.pump}
      </Tx>
      <Trap x0={400} x1={480} cy={cy} h0={42} h1={22} />
      <Arr x1={320} y1={cy} x2={396} y2={cy} tone="mass" w={ARROW.main} />
      <Arr x1={484} y1={cy} x2={590} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={320} y={cy - 12} a="start" tone="mass" bold>
        {l.compIn}
      </Tx>
      <Arr x1={440} y1={30} x2={440} y2={86} tone="work" w={ARROW.main} />
      <Tx x={452} y={46} a="start" tone="work" bold>
        {l.w2}
      </Tx>
      <Tx x={440} y={176} bold>
        {l.comp}
      </Tx>
      <Tx x={310} y={216} tone="mute" size={11}>
        {l.same}
      </Tx>
    </Svg>
  );
}

/** 단열 터빈: 입구 1 → 출구 2, 일을 내놓음 */
function Turbine(l: L) {
  const cy = 100;
  return (
    <Svg w={520} h={210} label={l.device}>
      <Trap x0={190} x1={320} cy={cy} h0={24} h1={58}>
        {l.device}
      </Trap>
      <Arr x1={30} y1={cy} x2={186} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={30} y={cy - 12} a="start" tone="mass" bold>
        {l.in}
      </Tx>
      <Arr x1={324} y1={cy} x2={490} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={490} y={cy - 12} a="end" tone="mass" bold>
        {l.out}
      </Tx>
      <StateDot x={60} y={cy} n="1" dy={22} />
      <StateDot x={460} y={cy} n="2" dy={22} />
      <Arr x1={270} y1={160} x2={270} y2={200} tone="work" w={ARROW.main} />
      <Tx x={282} y={192} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={255} y={30} tone="mute" size={11}>
        {l.note}
      </Tx>
    </Svg>
  );
}

// ── 8장 ────────────────────────────────────────────────
/** 밀폐 용기 속 공기와 관 속을 흐르는 공기 */
function TankStream(l: L) {
  return (
    <Svg w={620} h={230} label={`${l.tank}, ${l.stream}`}>
      <rect x={6} y={6} width={608} height={218} rx={8} className="fill-cool/5 stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Tx x={20} y={26} a="start" tone="mute" size={11}>
        {l.surr}
      </Tx>
      <rect x={50} y={60} width={190} height={100} rx={14} className={BOX} strokeWidth={LINE} />
      <Dots x={60} y={70} w={170} h={50} n={9} />
      <Tx x={145} y={145} bold>
        {l.tank}
      </Tx>
      <Tx x={145} y={190} tone="mute" size={11}>
        {l.tankNote}
      </Tx>
      <path d="M320,70H590M320,140H590" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={320} y={70} width={270} height={70} className={GAS} />
      <Arr x1={334} y1={105} x2={576} y2={105} tone="mass" w={ARROW.main} />
      <Tx x={455} y={60} tone="mass" bold>
        {l.stream}
      </Tx>
      <Tx x={455} y={190} tone="mute" size={11}>
        {l.streamNote}
      </Tx>
    </Svg>
  );
}

// ── 9장 ────────────────────────────────────────────────
/** 재열 랭킨 사이클: 1 펌프 입구 … 6 저압 터빈 출구 */
function ReheatPlant(l: L) {
  return (
    <Svg w={600} h={320} label={[l.boiler, l.hp, l.reheater, l.lp, l.condenser, l.pump].join(" → ")}>
      {/* 배관 */}
      <Arr x1={150} y1={160} x2={226} y2={160} tone="mass" />
      <path d="M290,160H320V72" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={320} y1={72} x2={154} y2={72} tone="mass" />
      <path d="M95,50V22H360V90" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={360} y1={90} x2={386} y2={90} tone="mass" />
      <path d="M470,90H520" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={520} y1={90} x2={520} y2={226} tone="mass" />
      <Arr x1={470} y1={252} x2={352} y2={252} tone="mass" />
      <path d="M316,252H95" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={95} y1={252} x2={95} y2={214} tone="mass" />
      {/* 장치 */}
      <Dev x={40} y={50} w={110} h={44} size={11}>
        {l.reheater}
      </Dev>
      <Dev x={40} y={110} w={110} h={102}>
        {l.boiler}
      </Dev>
      <Trap x0={230} x1={290} cy={160} h0={18} h1={40}>
        {l.hp}
      </Trap>
      <Trap x0={390} x1={470} cy={90} h0={18} h1={46}>
        {l.lp}
      </Trap>
      <Dev x={470} y={230} w={100} h={44}>
        {l.condenser}
      </Dev>
      <circle cx={334} cy={252} r={18} className={BOX} strokeWidth={LINE} />
      <Tx x={334} y={226} bold size={11}>
        {l.pump}
      </Tx>
      {/* 상태점 */}
      <StateDot x={420} y={252} n="1" dy={22} />
      <StateDot x={210} y={252} n="2" dy={22} />
      <StateDot x={190} y={160} n="3" dy={-10} />
      <StateDot x={320} y={115} n="4" dx={12} dy={4} a="start" />
      <StateDot x={230} y={22} n="5" dy={-9} />
      <StateDot x={520} y={150} n="6" dx={12} dy={4} a="start" />
      {/* 에너지 출입 */}
      <Arr x1={2} y1={170} x2={36} y2={170} tone="heat" w={ARROW.main} />
      <Tx x={4} y={158} a="start" tone="heat" bold>
        {l.qh}
      </Tx>
      <Arr x1={2} y1={84} x2={36} y2={84} tone="heat" w={ARROW.main} />
      <Tx x={4} y={110} a="start" tone="heat" bold size={11}>
        {l.qr}
      </Tx>
      <Arr x1={262} y1={190} x2={262} y2={226} tone="work" w={ARROW.main} />
      <Tx x={250} y={214} a="end" tone="work" bold>
        {l.whp}
      </Tx>
      <Arr x1={440} y1={52} x2={440} y2={6} tone="work" w={ARROW.main} />
      <Tx x={452} y={22} a="start" tone="work" bold>
        {l.wlp}
      </Tx>
      <Arr x1={520} y1={278} x2={520} y2={314} tone="heat" w={ARROW.main} />
      <Tx x={532} y={306} a="start" tone="heat" bold>
        {l.ql}
      </Tx>
      <Arr x1={334} y1={314} x2={334} y2={274} tone="work" w={ARROW.main} />
      <Tx x={346} y={306} a="start" tone="work" bold>
        {l.wp}
      </Tx>
    </Svg>
  );
}

/** 개방형 급수가열기 하나인 재생 랭킨 사이클: 1 응축기 출구 … 7 터빈 출구 */
function RegenPlant(l: L) {
  return (
    <Svg w={600} h={320} label={[l.boiler, l.turbine, l.fwh, l.condenser].join(", ")}>
      {/* 배관 */}
      <Arr x1={150} y1={90} x2={226} y2={90} tone="mass" />
      <path d="M340,90H520" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={520} y1={90} x2={520} y2={216} tone="mass" />
      <Arr x1={285} y1={122} x2={285} y2={186} tone="mass" />
      <Arr x1={470} y1={242} x2={436} y2={242} tone="mass" />
      <path d="M404,242H370V214" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={370} y1={214} x2={334} y2={214} tone="mass" />
      <Arr x1={240} y1={214} x2={206} y2={214} tone="mass" />
      <path d="M174,214H95" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={95} y1={214} x2={95} y2={172} tone="mass" />
      {/* 장치 */}
      <Dev x={40} y={60} w={110} h={110}>
        {l.boiler}
      </Dev>
      <Trap x0={230} x1={340} cy={90} h0={20} h1={50}>
        {l.turbine}
      </Trap>
      <Dev x={240} y={190} w={94} h={48} size={11}>
        {l.fwh}
      </Dev>
      <Dev x={470} y={220} w={100} h={44}>
        {l.condenser}
      </Dev>
      <circle cx={420} cy={242} r={16} className={BOX} strokeWidth={LINE} />
      <Tx x={420} y={282} bold size={11}>
        {l.p1}
      </Tx>
      <circle cx={190} cy={214} r={16} className={BOX} strokeWidth={LINE} />
      <Tx x={190} y={254} bold size={11}>
        {l.p2}
      </Tx>
      {/* 상태점 */}
      <StateDot x={452} y={242} n="1" dy={-10} />
      <StateDot x={370} y={228} n="2" dx={12} dy={4} a="start" />
      <StateDot x={222} y={214} n="3" dy={-10} />
      <StateDot x={130} y={214} n="4" dy={-10} />
      <StateDot x={190} y={90} n="5" dy={-10} />
      <StateDot x={285} y={160} n="6" dx={-12} dy={4} a="end" />
      <StateDot x={520} y={150} n="7" dx={12} dy={4} a="start" />
      <Tx x={297} y={178} a="start" tone="mass" size={11}>
        {l.bleed}
      </Tx>
      {/* 에너지 출입 */}
      <Arr x1={2} y1={115} x2={36} y2={115} tone="heat" w={ARROW.main} />
      <Tx x={4} y={103} a="start" tone="heat" bold>
        {l.qh}
      </Tx>
      <Arr x1={300} y1={46} x2={300} y2={6} tone="work" w={ARROW.main} />
      <Tx x={312} y={22} a="start" tone="work" bold>
        {l.wt}
      </Tx>
      <Arr x1={520} y1={268} x2={520} y2={310} tone="heat" w={ARROW.main} />
      <Tx x={532} y={302} a="start" tone="heat" bold>
        {l.ql}
      </Tx>
    </Svg>
  );
}

// ── 10장 ───────────────────────────────────────────────
/** 압력비로 압축하는 압축기와 체적비로 압축하는 실린더 */
function RatioPair(l: L) {
  return (
    <Svg w={620} h={230} label={`${l.comp}, ${l.piston}`}>
      <Trap x0={90} x1={190} cy={110} h0={46} h1={22} />
      <Arr x1={20} y1={110} x2={86} y2={110} tone="mass" w={ARROW.main} />
      <Arr x1={194} y1={110} x2={270} y2={110} tone="mass" w={ARROW.main} />
      <StateDot x={40} y={110} n="1" dy={-12} />
      <StateDot x={250} y={110} n="2" dy={-12} />
      <Arr x1={140} y1={14} x2={140} y2={66} tone="work" w={ARROW.main} />
      <Tx x={152} y={30} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={145} y={190} bold>
        {l.comp}
      </Tx>
      <Tx x={145} y={210} tone="mute" size={11}>
        {l.compNote}
      </Tx>
      {/* 실린더: 처음 피스톤 위치(점선)에서 압축 */}
      <rect x={400} y={50} width={100} height={60} className={HOT_GAS} />
      <path d="M400,50V170M500,50V170M400,50H500" className="fill-none stroke-ink" strokeWidth={LINE} />
      <line x1={392} y1={150} x2={508} y2={150} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <rect x={402} y={110} width={96} height={12} className={SOLID} strokeWidth={1.5} />
      <Arr x1={450} y1={176} x2={450} y2={126} tone="work" w={ARROW.main} />
      <Tx x={462} y={168} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <StateDot x={512} y={150} n="1" dx={10} dy={4} a="start" />
      <StateDot x={512} y={110} n="2" dx={10} dy={4} a="start" />
      <Tx x={450} y={198} bold>
        {l.piston}
      </Tx>
      <Tx x={450} y={218} tone="mute" size={11}>
        {l.pistonNote}
      </Tx>
    </Svg>
  );
}

/** 단순 가스터빈: 압축기 → 연소기 → 터빈 */
function GasTurbine(l: L) {
  const cy = 130;
  return (
    <Svg w={580} h={240} label={[l.comp, l.burner, l.turb].join(" → ")}>
      <Arr x1={6} y1={cy} x2={66} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={6} y={cy - 12} a="start" tone="mass" bold>
        {l.air}
      </Tx>
      <Trap x0={70} x1={150} cy={cy} h0={44} h1={22}>
        {l.comp}
      </Trap>
      <path d="M150,118H180V62" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={180} y1={62} x2={226} y2={62} tone="mass" />
      <Dev x={230} y={40} w={110} h={44} cls={"fill-hot/25 stroke-ink"} size={11}>
        {l.burner}
      </Dev>
      <path d="M340,62H384V118" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={384} y1={118} x2={396} y2={118} tone="mass" />
      <Trap x0={400} x1={480} cy={cy} h0={22} h1={44}>
        {l.turb}
      </Trap>
      <Arr x1={484} y1={cy} x2={570} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={570} y={cy - 12} a="end" tone="mass" bold>
        {l.exhaust}
      </Tx>
      <StateDot x={36} y={cy} n="1" dy={22} />
      <StateDot x={180} y={95} n="2" dx={-10} dy={4} a="end" />
      <StateDot x={384} y={95} n="3" dx={10} dy={4} a="start" />
      <StateDot x={530} y={cy} n="4" dy={22} />
      <Arr x1={285} y1={4} x2={285} y2={36} tone="heat" w={ARROW.main} />
      <Tx x={297} y={22} a="start" tone="heat" bold>
        {l.qin}
      </Tx>
      <Arr x1={110} y1={232} x2={110} y2={174} tone="work" w={ARROW.main} />
      <Tx x={122} y={222} a="start" tone="work" bold>
        {l.wc}
      </Tx>
      <Arr x1={450} y1={172} x2={450} y2={232} tone="work" w={ARROW.main} />
      <Tx x={462} y={222} a="start" tone="work" bold>
        {l.wt}
      </Tx>
    </Svg>
  );
}

/** 재생기를 단 가스터빈: 2 → x(재생기 예열) → 3 */
function RegenGt(l: L) {
  const cy = 200;
  return (
    <Svg w={640} h={290} label={[l.comp, l.regen, l.burner, l.turb].join(" → ")}>
      <Arr x1={6} y1={cy} x2={46} y2={cy} tone="mass" w={ARROW.main} />
      <Tx x={6} y={cy - 12} a="start" tone="mass" bold>
        {l.air}
      </Tx>
      <Trap x0={50} x1={130} cy={cy} h0={40} h1={20}>
        {l.comp}
      </Trap>
      {/* 재생기: 위 칸 = 배기(오른쪽 → 왼쪽), 아래 칸 = 압축 공기(왼쪽 → 오른쪽) */}
      <rect x={200} y={40} width={200} height={70} rx={4} className={BOX} strokeWidth={LINE} />
      <line x1={200} y1={75} x2={400} y2={75} className="stroke-ink" strokeWidth={1.5} />
      <rect x={200} y={40} width={200} height={35} className="fill-hot/20" />
      <Arr x1={385} y1={57} x2={215} y2={57} tone="heat" />
      <Arr x1={215} y1={92} x2={385} y2={92} tone="mass" />
      <Tx x={300} y={30} bold size={11}>
        {l.regen}
      </Tx>
      <path d="M130,200H170V92" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={170} y1={92} x2={196} y2={92} tone="mass" />
      <path d="M404,92H440" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={440} y1={92} x2={440} y2={161} tone="mass" />
      <Dev x={400} y={165} w={80} h={36} cls={"fill-hot/25 stroke-ink"} size={11}>
        {l.burner}
      </Dev>
      <Arr x1={480} y1={183} x2={516} y2={183} tone="mass" />
      <Trap x0={520} x1={590} cy={183} h0={18} h1={40}>
        {l.turb}
      </Trap>
      <path d="M590,183H618V57" className="fill-none stroke-hot" strokeWidth={2.6} />
      <Arr x1={618} y1={57} x2={404} y2={57} tone="heat" />
      <Arr x1={196} y1={57} x2={120} y2={57} tone="heat" />
      <Tx x={116} y={61} a="end" tone="heat" bold size={11}>
        {l.exhaust}
      </Tx>
      <StateDot x={26} y={cy} n="1" dy={22} />
      <StateDot x={170} y={150} n="2" dx={-10} dy={4} a="end" />
      <StateDot x={440} y={128} n="x" dx={12} dy={4} a="start" />
      <StateDot x={500} y={183} n="3" dy={-10} />
      <StateDot x={618} y={120} n="4" dx={-10} dy={4} a="end" />
      <Arr x1={440} y1={262} x2={440} y2={205} tone="heat" w={ARROW.main} />
      <Tx x={452} y={254} a="start" tone="heat" bold>
        {l.qin}
      </Tx>
      <Arr x1={90} y1={284} x2={90} y2={244} tone="work" w={ARROW.main} />
      <Tx x={102} y={276} a="start" tone="work" bold>
        {l.wc}
      </Tx>
      <Arr x1={560} y1={218} x2={560} y2={276} tone="work" w={ARROW.main} />
      <Tx x={572} y={262} a="start" tone="work" bold>
        {l.wt}
      </Tx>
    </Svg>
  );
}

/** 터보제트: 디퓨저 → 압축기 → 연소기 → 터빈 → 노즐 */
function Jet(l: L) {
  return (
    <Svg w={660} h={220} label={[l.diff, l.comp, l.burner, l.turb, l.nozzle].join(" → ")}>
      <path d="M60,74L140,58V150L60,134Z" className={BOX} strokeWidth={LINE} />
      <path d="M140,58L240,78V130L140,150Z" className={BOX} strokeWidth={LINE} />
      <rect x={240} y={78} width={110} height={52} className={"fill-hot/25 stroke-ink"} strokeWidth={LINE} />
      <path d="M350,78L440,62V146L350,130Z" className={BOX} strokeWidth={LINE} />
      <path d="M440,62L560,84V124L440,146Z" className={BOX} strokeWidth={LINE} />
      {(
        [
          [100, l.diff],
          [190, l.comp],
          [295, l.burner],
          [395, l.turb],
          [500, l.nozzle],
        ] as [number, string][]
      ).map(([x, s]) => (
        <Tx key={x} x={x} y={108} bold size={11}>
          {s}
        </Tx>
      ))}
      <Arr x1={4} y1={104} x2={56} y2={104} tone="mass" w={ARROW.main} />
      <Tx x={4} y={92} a="start" tone="mass" bold>
        {l.in}
      </Tx>
      <Arr x1={564} y1={104} x2={654} y2={104} tone="mass" w={ARROW.main} />
      <Tx x={654} y={92} a="end" tone="mass" bold>
        {l.out}
      </Tx>
      <Arr x1={295} y1={30} x2={295} y2={74} tone="heat" w={ARROW.main} />
      <Tx x={307} y={46} a="start" tone="heat" bold>
        {l.qin}
      </Tx>
      {/* 터빈 일 → 압축기 */}
      <path d="M395,150V176H190" className="fill-none stroke-k-equation" strokeWidth={ARROW.normal} />
      <Arr x1={190} y1={176} x2={190} y2={154} tone="work" />
      <Tx x={295} y={196} tone="work" bold size={11}>
        {l.shaft}
      </Tx>
      <Arr x1={130} y1={22} x2={50} y2={22} tone="work" w={ARROW.main} />
      <Tx x={140} y={26} a="start" tone="work" bold>
        {l.thrust}
      </Tx>
    </Svg>
  );
}

/** 왕복 기관 실린더: 상사점·하사점, 행정, 간극 체적 */
function PistonEngine(l: L) {
  const x = 170;
  const w = 120;
  const tdc = 80;
  const bdc = 190;
  return (
    <Svg w={500} h={320} label={l.stroke}>
      <rect x={x} y={40} width={w} height={tdc - 40} className={HOT_GAS} />
      <rect x={x} y={tdc} width={w} height={bdc - tdc} className={GAS} />
      <path d={`M${x},250V40H${x + w}V250`} className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={x + w / 2 - 8} y={24} width={16} height={16} className={SOLID} strokeWidth={1.5} />
      <Tx x={x + w / 2 + 16} y={22} a="start" size={11}>
        {l.head}
      </Tx>
      <Tx x={x + w / 2} y={tdc - 16} bold size={11}>
        {l.vmin}
      </Tx>
      {/* 피스톤(하사점) · 커넥팅 로드 · 크랭크 */}
      <rect x={x + 2} y={bdc} width={w - 4} height={26} className={SOLID} strokeWidth={1.5} />
      <circle cx={x + w / 2} cy={286} r={24} className="fill-none stroke-mute" strokeWidth={1.5} />
      <line x1={x + w / 2} y1={bdc + 20} x2={x + w / 2 + 17} y2={269} className="stroke-ink" strokeWidth={LINE} />
      <circle cx={x + w / 2 + 17} cy={269} r={3.5} className="fill-ink" />
      {/* 상사점 · 하사점 */}
      <line x1={60} y1={tdc} x2={x + w + 20} y2={tdc} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <line x1={60} y1={bdc} x2={x + w + 20} y2={bdc} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Tx x={x - 10} y={tdc - 6} a="end" size={11}>
        {l.tdc}
      </Tx>
      <Tx x={x - 10} y={bdc - 6} a="end" size={11}>
        {l.bdc}
      </Tx>
      <Arr x1={60} y1={(tdc + bdc) / 2} x2={60} y2={tdc + 2} tone="mute" w={1.5} />
      <Arr x1={60} y1={(tdc + bdc) / 2} x2={60} y2={bdc - 2} tone="mute" w={1.5} />
      <Tx x={52} y={(tdc + bdc) / 2 + 4} a="end" size={11}>
        {l.stroke}
      </Tx>
      {/* V_max 괄호 */}
      <path d={`M${x + w + 30},40h6V${bdc}h-6`} className="fill-none stroke-mute" strokeWidth={1.3} />
      <Tx x={x + w + 44} y={(40 + bdc) / 2 + 4} a="start" size={11}>
        {l.vmax}
      </Tx>
      {/* 열·일 */}
      <Arr x1={100} y1={52} x2={x - 4} y2={52} tone="heat" w={ARROW.main} />
      <Tx x={96} y={56} a="end" tone="heat" bold>
        {l.q}
      </Tx>
      <Arr x1={x + w / 2} y1={tdc + 30} x2={x + w / 2} y2={bdc - 6} tone="work" w={ARROW.main} />
      <Tx x={x + w / 2 + 10} y={tdc + 64} a="start" tone="work" bold>
        {l.w}
      </Tx>
    </Svg>
  );
}

/** 스털링 기관: 고온 실린더 ↔ 재생기 ↔ 저온 실린더 */
function Stirling(l: L) {
  return (
    <Svg w={580} h={240} label={`${l.hot}, ${l.regen}, ${l.cold}`}>
      <rect x={60} y={70} width={140} height={80} className={HOT_SIDE} strokeWidth={0} />
      <path d="M60,70H200V150H60" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={46} y={72} width={14} height={76} className={SOLID} strokeWidth={1.5} />
      <line x1={46} y1={110} x2={14} y2={110} className="stroke-ink" strokeWidth={LINE} />
      <rect x={380} y={70} width={140} height={80} className={COLD_SIDE} strokeWidth={0} />
      <path d="M520,70H380V150H520" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={520} y={72} width={14} height={76} className={SOLID} strokeWidth={1.5} />
      <line x1={534} y1={110} x2={566} y2={110} className="stroke-ink" strokeWidth={LINE} />
      <path d="M200,100H250M330,100H380M200,120H250M330,120H380" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={250} y={92} width={80} height={36} rx={3} className="fill-soft stroke-ink" strokeWidth={LINE} />
      {[262, 276, 290, 304, 318].map((sx) => (
        <line key={sx} x1={sx} y1={94} x2={sx} y2={126} className="stroke-mute" strokeWidth={1.2} />
      ))}
      <Tx x={290} y={84} bold size={11}>
        {l.regen}
      </Tx>
      <Arr x1={262} y1={146} x2={318} y2={146} tone="mass" w={1.8} />
      <Arr x1={318} y1={156} x2={262} y2={156} tone="mass" w={1.8} />
      <Tx x={130} y={176} bold>
        {l.hot}
      </Tx>
      <Tx x={450} y={176} bold>
        {l.cold}
      </Tx>
      <Arr x1={130} y1={16} x2={130} y2={66} tone="heat" w={ARROW.main} />
      <Tx x={142} y={34} a="start" tone="heat" bold>
        {l.qh}
      </Tx>
      <Arr x1={450} y1={66} x2={450} y2={16} tone="heat" w={ARROW.main} />
      <Tx x={462} y={34} a="start" tone="heat" bold>
        {l.ql}
      </Tx>
      <Tx x={290} y={220} tone="mute" size={11}>
        {l.note}
      </Tx>
    </Svg>
  );
}

export const FIGURES: Record<keyof typeof LABELS, (l: L) => ReactNode> = {
  "t2-two-paths": TwoPaths,
  "t2-boiling": Boiling,
  "t2-heat-block": HeatBlock,
  "t2-gas-states": GasStates,
  "t2-free-expansion": FreeExpansion,
  "t2-heat-flow": HeatFlow,
  "t2-nozzle-rise": NozzleRise,
  "t2-compressor": Compressor,
  "t2-cooler": Cooler,
  "t2-two-stage": TwoStage,
  "t2-pump-compressor": PumpCompressor,
  "t2-turbine": Turbine,
  "t2-tank-stream": TankStream,
  "t2-reheat-plant": ReheatPlant,
  "t2-regen-plant": RegenPlant,
  "t2-ratio-pair": RatioPair,
  "t2-gas-turbine": GasTurbine,
  "t2-regen-gt": RegenGt,
  "t2-jet": Jet,
  "t2-piston-engine": PistonEngine,
  "t2-stirling": Stirling,
};
