import type { ReactNode } from "react";
import { ARROW, Arr, BOX, DASH, FONT, FreeSurface, LINE, LIQUID, Profile, StateDot, Stream, Svg, Tx, Wall } from "./kit";

/**
 * 유체역학 개념 도식 (1~5장). 모양은 여기서 그리고, 그림 속 글자는 YAML의 labels에서 받습니다.
 * 색 규칙: 속도·유체 흐름 = 파랑(tone "mass"), 힘 = 보라(tone "work"), 압력 = 주황(tone "heat"),
 * 고체 벽 = 빗금 친 실선(Wall), 검사체적 경계 = 점선(DASH.cv), 액체 = fill-cool/15.
 */
type L = Record<string, string>;
export type FluidAFigure = "shear-flow" | "capillary" | "hydrostatic" | "plane-force" | "buoyancy" | "streamline-particle" | "pitot" | "venturi" | "free-jet" | "euler-lagrange" | "flow-lines" | "rtt" | "momentum-cv" | "jet-vane" | "energy-line";

/** 고체(판·물체)의 채움 */
const SOLID = "fill-soft stroke-ink";
/** 분포용 잔 화살표 굵기 */
const FINE = 1.8;

/** 세로 치수선: 양 끝에 짧은 가로 눈금 */
function DimV({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return <path d={`M${x - 5},${y1}h10M${x - 5},${y2}h10M${x},${y1}V${y2}`} className="fill-none stroke-mute" strokeWidth={1.5} />;
}

/** 보조선(mute 점선) */
function Aux({ d }: { d: string }) {
  return <path d={d} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />;
}

/** 1장: 평행한 두 판 사이의 전단 유동 */
function ShearFlow(l: L) {
  return (
    <Svg w={560} h={216} label={l.profile}>
      <rect x={50} y={72} width={400} height={104} className={LIQUID} />
      <Wall x1={50} y1={176} x2={450} y2={176} />
      <rect x={70} y={56} width={360} height={16} className={SOLID} strokeWidth={LINE} />
      <Tx x={250} y={44} bold size={FONT.title}>
        {l.top}
      </Tx>
      <Tx x={250} y={204} bold size={FONT.title}>
        {l.bottom}
      </Tx>
      <Arr x1={436} y1={64} x2={500} y2={64} tone="mass" w={ARROW.main} />
      <Tx x={506} y={56} a="start" tone="mass" bold>
        {l.u}
      </Tx>
      <DimV x={84} y1={72} y2={176} />
      <Tx x={94} y={128} a="start" tone="mute" size={FONT.note}>
        {l.gap}
      </Tx>
      <Profile x0={190} y0={176} y1={72} u={(t) => 110 * t} n={5} />
      <Tx x={262} y={150} a="start" tone="mass">
        {l.profile}
      </Tx>
      <Arr x1={420} y1={82} x2={356} y2={82} tone="work" />
      <Tx x={420} y={102} a="end" tone="work" bold>
        {l.tau}
      </Tx>
    </Svg>
  );
}

/** 1장: 모세관 오름 */
function Capillary(l: L) {
  // 접촉각 40°: 메니스커스 접선과 표면장력 화살표가 관벽과 이루는 각
  const dx = 27;
  const dy = 32;
  return (
    <Svg w={520} h={240} label={l.tube}>
      <rect x={90} y={160} width={350} height={62} className={LIQUID} />
      <path d="M230,160V76Q260,112 290,76V160Z" className={LIQUID} />
      <path d="M90,160H230M290,160H440" className="fill-none stroke-ink" strokeWidth={1.6} />
      <path d="M230,76Q260,112 290,76" className="fill-none stroke-ink" strokeWidth={1.6} />
      <path d="M90,128V222H440V128" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M230,26V200M290,26V200" className="fill-none stroke-ink" strokeWidth={2.6} strokeLinecap="round" />
      <FreeSurface x={130} y={160} />
      <Tx x={260} y={17} bold size={FONT.title}>
        {l.tube}
      </Tx>
      <Tx x={160} y={200}>{l.liquid}</Tx>
      <Arr x1={230} y1={76} x2={230 - dx} y2={76 - dy} tone="work" />
      <Arr x1={290} y1={76} x2={290 + dx} y2={76 - dy} tone="work" />
      <Tx x={196} y={44} a="end" tone="work" bold>
        {l.sigma}
      </Tx>
      <path d="M290,54A22,22 0 0 1 304.1,59.1" className="fill-none stroke-mute" strokeWidth={1.3} />
      <Tx x={324} y={44} a="start">
        {l.theta}
      </Tx>
      <Aux d="M262,94H352" />
      <DimV x={340} y1={94} y2={160} />
      <Tx x={350} y={132} a="start" tone="mute" size={FONT.note}>
        {l.h}
      </Tx>
    </Svg>
  );
}

/** 2장: 정수압 분포 */
function Hydrostatic(l: L) {
  const top = 62;
  const bot = 182;
  const max = 80;
  const rows = [0.25, 0.5, 0.75, 1];
  return (
    <Svg w={580} h={226} label={l.note}>
      <rect x={160} y={top} width={300} height={bot - top} className={LIQUID} />
      <path d={`M460,${top}L${460 - max},${bot}H460Z`} className="fill-hot/20" />
      <path d={`M460,${top}L${460 - max},${bot}`} className="fill-none stroke-hot" strokeWidth={1.5} />
      {rows.map((t) => (
        <Arr key={t} x1={460 - max * t} y1={top + (bot - top) * t - (t === 1 ? 4 : 0)} x2={458} y2={top + (bot - top) * t - (t === 1 ? 4 : 0)} tone="heat" w={FINE} />
      ))}
      <path d={`M160,${top}H460`} className="stroke-ink" strokeWidth={1.6} />
      <Wall x1={160} y1={36} x2={160} y2={bot} />
      <Wall x1={160} y1={bot} x2={460} y2={bot} />
      <Wall x1={460} y1={bot} x2={460} y2={36} />
      <FreeSurface x={420} y={top} />
      <Tx x={476} y={top + 4} a="start">
        {l.surface}
      </Tx>
      {[280, 300, 320].map((x) => (
        <Arr key={x} x1={x} y1={36} x2={x} y2={top - 2} tone="heat" w={FINE} />
      ))}
      <Tx x={300} y={26} tone="heat" bold>
        {l.p0}
      </Tx>
      <Aux d="M130,62H160M130,142H386" />
      <DimV x={136} y1={top} y2={142} />
      <Tx x={126} y={106} a="end" tone="mute" size={FONT.note}>
        {l.depth}
      </Tx>
      <circle cx={236} cy={142} r={4} className="fill-ink" />
      <Tx x={248} y={132} a="start" tone="heat" bold>
        {l.p}
      </Tx>
      <Tx x={310} y={214} tone="mute">
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 2장: 잠긴 평판에 작용하는 합력과 압력 중심 */
function PlaneForce(l: L) {
  const top = 56;
  const bot = 200;
  const max = 96;
  const yc = (top + bot) / 2;
  const ycp = top + ((bot - top) * 2) / 3;
  const rows = [0.2, 0.4, 0.6, 0.8, 1];
  return (
    <Svg w={560} h={232} label={l.fr}>
      <rect x={40} y={top} width={260} height={bot - top} className={LIQUID} />
      <path d={`M300,${top}L${300 - max},${bot}H300Z`} className="fill-hot/20" />
      <path d={`M300,${top}L${300 - max},${bot}`} className="fill-none stroke-hot" strokeWidth={1.5} />
      {rows.map((t) => (
        <Arr key={t} x1={300 - max * t} y1={top + (bot - top) * t - (t === 1 ? 3 : 0)} x2={298} y2={top + (bot - top) * t - (t === 1 ? 3 : 0)} tone="heat" w={FINE} />
      ))}
      <path d={`M40,${top}H300`} className="stroke-ink" strokeWidth={1.6} />
      <Wall x1={40} y1={bot} x2={350} y2={bot} />
      <rect x={300} y={30} width={12} height={bot - 30} className={SOLID} strokeWidth={LINE} />
      <FreeSurface x={70} y={top} />
      <Tx x={86} y={top - 8} a="start">
        {l.surface}
      </Tx>
      <Tx x={306} y={20} bold size={FONT.title}>
        {l.gate}
      </Tx>
      <Tx x={130} y={128} tone="heat">
        {l.prism}
      </Tx>
      <Aux d={`M312,${yc}H352`} />
      <circle cx={306} cy={yc} r={3.5} className="fill-ink" />
      <Tx x={358} y={yc + 1} a="start" tone="mute" size={FONT.note}>
        {l.centroid}
      </Tx>
      <Arr x1={314} y1={ycp} x2={400} y2={ycp} tone="work" w={ARROW.main} />
      <circle cx={306} cy={ycp} r={3.5} className="fill-k-equation" />
      <Tx x={408} y={ycp + 4} a="start" tone="work" bold size={FONT.title}>
        {l.fr}
      </Tx>
      <Tx x={322} y={ycp + 22} a="start" tone="mute" size={FONT.note}>
        {l.cp}
      </Tx>
    </Svg>
  );
}

/** 2장: 잠긴 물체의 부력 */
function Buoyancy(l: L) {
  return (
    <Svg w={540} h={244} label={l.fb}>
      <rect x={40} y={36} width={460} height={194} className={LIQUID} />
      <path d="M40,36H500" className="stroke-ink" strokeWidth={1.6} />
      <path d="M40,14V230H500V14" className="fill-none stroke-ink" strokeWidth={LINE} />
      <FreeSurface x={66} y={36} />
      <Tx x={82} y={28} a="start">
        {l.surface}
      </Tx>
      <rect x={180} y={102} width={140} height={60} rx={3} className={SOLID} strokeWidth={LINE} />
      <Tx x={250} y={137} bold size={FONT.title}>
        {l.body}
      </Tx>
      {[194, 218, 282, 306].map((x) => (
        <g key={x}>
          <Arr x1={x} y1={82} x2={x} y2={100} tone="heat" w={FINE} />
          <Arr x1={x} y1={200} x2={x} y2={164} tone="heat" w={FINE} />
        </g>
      ))}
      <Arr x1={250} y1={102} x2={250} y2={52} tone="work" w={ARROW.main} />
      <Tx x={262} y={66} a="start" tone="work" bold size={FONT.title}>
        {l.fb}
      </Tx>
      <Arr x1={250} y1={162} x2={250} y2={212} tone="work" w={ARROW.main} />
      <Tx x={262} y={218} a="start" tone="work" bold size={FONT.title}>
        {l.w}
      </Tx>
      <Aux d="M320,132H342" />
      <Tx x={348} y={136} a="start" tone="mute" size={FONT.note}>
        {l.displaced}
      </Tx>
    </Svg>
  );
}

/** 3장: 유선 위의 유체 입자에 작용하는 힘 */
function StreamlineParticle(l: L) {
  // 입자 중심 (250,140), 유선 접선 방향 -23°
  const c = Math.cos((23 * Math.PI) / 180);
  const s = Math.sin((23 * Math.PI) / 180);
  const at = (d: number, n = 0): [number, number] => [250 + d * c - n * s, 140 - d * s - n * c];
  const [ax, ay] = at(-74);
  const [bx, by] = at(-25);
  const [cx, cy] = at(62);
  const [ex, ey] = at(25);
  const [ox, oy] = [372, 204];
  return (
    <Svg w={540} h={240} label={l.velocity}>
      <Stream pts={[[30, 198], [130, 180], [250, 140], [360, 82], [396, 54]]} />
      <Arr x1={396} y1={54} x2={438} y2={20} tone="mass" w={ARROW.main} />
      <Tx x={448} y={26} a="start" tone="mass" bold>
        {l.velocity}
      </Tx>
      <rect x={228} y={124} width={44} height={32} className={BOX} strokeWidth={LINE} transform="rotate(-23 250 140)" />
      <Arr x1={ax} y1={ay} x2={bx} y2={by} tone="heat" />
      <Arr x1={cx} y1={cy} x2={ex} y2={ey} tone="heat" />
      <Tx x={ax + 4} y={ay - 12} a="end" tone="heat" bold>
        {l.p1}
      </Tx>
      <Tx x={cx - 16} y={cy - 12} a="end" tone="heat" bold>
        {l.p2}
      </Tx>
      <Arr x1={250} y1={140} x2={250} y2={206} tone="work" />
      <circle cx={250} cy={140} r={3} className="fill-ink" />
      <Tx x={260} y={210} a="start" tone="work" bold>
        {l.weight}
      </Tx>
      <Arr x1={ox} y1={oy} x2={ox + 56 * c} y2={oy - 56 * s} w={1.6} />
      <Arr x1={ox} y1={oy} x2={ox - 56 * s} y2={oy - 56 * c} w={1.6} />
      <Tx x={ox + 56 * c + 8} y={oy - 56 * s + 4} a="start">
        {l.s}
      </Tx>
      <Tx x={ox - 56 * s} y={oy - 56 * c - 8}>
        {l.n}
      </Tx>
    </Svg>
  );
}

/** 3장: 피토-정압관 */
function Pitot(l: L) {
  return (
    <Svg w={560} h={236} label={l.stagnation}>
      <rect x={30} y={150} width={500} height={64} className={LIQUID} />
      <rect x={173} y={104} width={14} height={46} className={LIQUID} />
      <rect x={393} y={62} width={14} height={88} className={LIQUID} />
      <Wall x1={30} y1={150} x2={173} y2={150} side={-1} />
      <Wall x1={187} y1={150} x2={393} y2={150} side={-1} />
      <Wall x1={407} y1={150} x2={530} y2={150} side={-1} />
      <Wall x1={30} y1={214} x2={530} y2={214} />
      <path d="M173,150V34M187,150V34" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M393,34V175H346M407,34V189H346" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M173,104H187M393,62H407" className="stroke-ink" strokeWidth={1.6} />
      <Tx x={180} y={24} bold size={FONT.title}>
        {l.static}
      </Tx>
      <Tx x={400} y={24} bold size={FONT.title}>
        {l.stagnation}
      </Tx>
      <Arr x1={48} y1={182} x2={128} y2={182} tone="mass" w={ARROW.main} />
      <Tx x={88} y={170} tone="mass" bold>
        {l.flow}
      </Tx>
      <Stream pts={[[196, 182], [344, 182]]} dash={DASH.aux} w={1.4} />
      <Aux d="M187,104H348M320,62H393" />
      <DimV x={334} y1={62} y2={104} />
      <Tx x={324} y={88} a="end" tone="mute" size={FONT.note}>
        {l.dh}
      </Tx>
    </Svg>
  );
}

/** 3장: 벤투리관 */
function Venturi(l: L) {
  const up = "M30,130H170L250,158H340L480,130H550";
  const down = "V230H480L340,202H250L170,230H30Z";
  return (
    <Svg w={580} h={258} label={l.a2}>
      <path d={up + down} className={LIQUID} />
      <rect x={103} y={44} width={14} height={86} className={LIQUID} />
      <rect x={263} y={100} width={14} height={58} className={LIQUID} />
      <Wall x1={30} y1={130} x2={103} y2={130} side={-1} />
      <Wall x1={117} y1={130} x2={170} y2={130} side={-1} />
      <Wall x1={170} y1={130} x2={250} y2={158} side={-1} />
      <Wall x1={250} y1={158} x2={263} y2={158} side={-1} n={1} />
      <Wall x1={277} y1={158} x2={340} y2={158} side={-1} />
      <Wall x1={340} y1={158} x2={480} y2={130} side={-1} />
      <Wall x1={480} y1={130} x2={550} y2={130} side={-1} />
      <Wall x1={30} y1={230} x2={170} y2={230} />
      <Wall x1={170} y1={230} x2={250} y2={202} />
      <Wall x1={250} y1={202} x2={340} y2={202} />
      <Wall x1={340} y1={202} x2={480} y2={230} />
      <Wall x1={480} y1={230} x2={550} y2={230} />
      <path d="M103,130V20M117,130V20M263,158V20M277,158V20" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M103,44H117M263,100H277" className="stroke-ink" strokeWidth={1.6} />
      <Stream pts={[[36, 148], [170, 148], [250, 167], [340, 167], [480, 148], [544, 148]]} arrow={0.93} w={1.4} />
      <Stream pts={[[36, 212], [170, 212], [250, 193], [340, 193], [480, 212], [544, 212]]} arrow={0.93} w={1.4} />
      <Aux d="M110,134V226M270,162V198" />
      <Arr x1={110} y1={180} x2={142} y2={180} tone="mass" w={ARROW.main} />
      <Tx x={150} y={184} a="start" tone="mass" bold>
        {l.u1}
      </Tx>
      <Arr x1={270} y1={180} x2={342} y2={180} tone="mass" w={ARROW.main} />
      <Tx x={350} y={184} a="start" tone="mass" bold>
        {l.u2}
      </Tx>
      <Tx x={127} y={50} a="start" tone="heat" bold>
        {l.p1}
      </Tx>
      <Tx x={287} y={106} a="start" tone="heat" bold>
        {l.p2}
      </Tx>
      <Tx x={88} y={251} bold size={FONT.title}>
        1
      </Tx>
      <Tx x={98} y={251} a="start">
        {l.a1}
      </Tx>
      <Tx x={248} y={251} bold size={FONT.title}>
        2
      </Tx>
      <Tx x={258} y={251} a="start">
        {l.a2}
      </Tx>
    </Svg>
  );
}

/** 3장: 수조 옆 구멍에서 나오는 자유 분류 */
function FreeJet(l: L) {
  return (
    <Svg w={540} h={240} label={l.jet}>
      <rect x={70} y={50} width={230} height={160} className={LIQUID} />
      <path d="M300,160Q385,160 470,209L462,220Q385,172 300,172Z" className={LIQUID} />
      <path d="M300,160Q385,160 470,209M300,172Q385,172 462,220" className="fill-none stroke-cool" strokeWidth={1.4} />
      <path d="M70,50H300" className="stroke-ink" strokeWidth={1.6} />
      <Wall x1={70} y1={26} x2={70} y2={210} />
      <Wall x1={70} y1={210} x2={300} y2={210} />
      <Wall x1={300} y1={210} x2={300} y2={172} />
      <Wall x1={300} y1={160} x2={300} y2={26} />
      <FreeSurface x={100} y={50} />
      <Tx x={116} y={42} a="start">
        {l.surface}
      </Tx>
      <Aux d="M222,166H296" />
      <DimV x={236} y1={50} y2={166} />
      <Tx x={226} y={112} a="end" tone="mute" size={FONT.note}>
        {l.h}
      </Tx>
      <Arr x1={304} y1={166} x2={362} y2={166} tone="mass" w={ARROW.main} />
      <Tx x={318} y={146} a="start" tone="mass" bold>
        {l.u}
      </Tx>
      <Tx x={440} y={178} a="start">
        {l.jet}
      </Tx>
    </Svg>
  );
}

/** 4장: 오일러 관점과 라그랑주 관점 */
function EulerLagrange(l: L) {
  const lines = [-46, 0, 46];
  return (
    <Svg w={580} h={212} label={l.euler}>
      <Tx x={150} y={22} bold size={FONT.title}>
        {l.euler}
      </Tx>
      {lines.map((d) => (
        <Stream key={d} pts={[[26, 124 + d], [150, 108 + d], [274, 100 + d]]} arrow={0.9} w={1.5} />
      ))}
      <rect x={132} y={90} width={36} height={36} rx={3} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Arr x1={150} y1={108} x2={204} y2={103} tone="mass" w={ARROW.main} />
      <StateDot x={150} y={108} />
      <Tx x={150} y={143}>{l.point}</Tx>

      <path d="M290,14V196" className="stroke-mute/50" strokeWidth={1} />

      <Tx x={430} y={22} bold size={FONT.title}>
        {l.lagrange}
      </Tx>
      <Stream pts={[[318, 166], [384, 124], [460, 112], [540, 66]]} dash={DASH.aux} w={1.5} />
      <circle cx={318} cy={166} r={5} className="fill-page stroke-cool" strokeWidth={1.6} />
      <circle cx={384} cy={124} r={5} className="fill-page stroke-cool" strokeWidth={1.6} />
      <Arr x1={460} y1={112} x2={510} y2={93} tone="mass" w={ARROW.main} />
      <StateDot x={460} y={112} />
      <Tx x={318} y={188} tone="mute" size={FONT.note}>
        t_1
      </Tx>
      <Tx x={384} y={146} tone="mute" size={FONT.note}>
        t_2
      </Tx>
      <Tx x={460} y={134} tone="mute" size={FONT.note}>
        t_3
      </Tx>
      <Tx x={452} y={92} a="end">
        {l.particle}
      </Tx>
    </Svg>
  );
}

/** 4장: 유선·유적선·유맥선 */
function FlowLines(l: L) {
  const sl: [number, number][] = [[20, 168], [58, 124], [104, 104], [150, 110], [188, 138]];
  const tan = (k: number, len: number): [number, number] => {
    const a = sl[Math.max(0, k - 1)];
    const b = sl[Math.min(sl.length - 1, k + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [((b[0] - a[0]) / d) * len, ((b[1] - a[1]) / d) * len];
  };
  const pl: [number, number][] = [[222, 152], [262, 112], [308, 126], [346, 88], [382, 96]];
  const st: [number, number][] = [[418, 128], [450, 108], [482, 122], [514, 132], [548, 106], [578, 100]];
  return (
    <Svg w={600} h={222} label={l.note}>
      <Tx x={104} y={22} bold size={FONT.title}>
        {l.streamline}
      </Tx>
      <Stream pts={sl} />
      {[1, 2, 3].map((k) => {
        const [tx, ty] = tan(k, 36);
        return (
          <g key={k}>
            <Arr x1={sl[k][0]} y1={sl[k][1]} x2={sl[k][0] + tx} y2={sl[k][1] + ty} tone="mass" />
            <circle cx={sl[k][0]} cy={sl[k][1]} r={3} className="fill-cool" />
          </g>
        );
      })}

      <path d="M203,14V180M399,14V180" className="stroke-mute/50" strokeWidth={1} />

      <Tx x={301} y={22} bold size={FONT.title}>
        {l.pathline}
      </Tx>
      <Stream pts={pl} dash={DASH.aux} w={1.5} />
      {pl.slice(0, -1).map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={4.5} className="fill-page stroke-cool" strokeWidth={1.6} />
      ))}
      <StateDot x={382} y={96} />

      <Tx x={497} y={22} bold size={FONT.title}>
        {l.streakline}
      </Tx>
      <path d="M418,128V70" className="stroke-ink" strokeWidth={LINE} />
      <Stream pts={st} w={3} />
      {st.slice(1).map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={3.2} className="fill-cool stroke-page" strokeWidth={1} />
      ))}
      <StateDot x={418} y={128} />

      <Tx x={300} y={208} tone="mute">
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 4·5장: 레이놀즈 수송정리 — 고정된 검사체적과 흘러 나가는 계 */
function Rtt(l: L) {
  return (
    <Svg w={580} h={222} label={l.cv}>
      <path d="M30,62H550M30,162H550" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={170} y={68} width={54} height={88} className="fill-cool/15" />
      <rect x={370} y={74} width={54} height={76} className="fill-cool/25" />
      <rect x={170} y={68} width={200} height={88} className="fill-none stroke-ink" strokeWidth={LINE} strokeDasharray={DASH.cv} />
      <rect x={224} y={74} width={200} height={76} className="fill-none stroke-k-equation" strokeWidth={LINE} />
      <Arr x1={50} y1={112} x2={150} y2={112} tone="mass" w={ARROW.main} />
      <Arr x1={444} y1={112} x2={544} y2={112} tone="mass" w={ARROW.main} />
      <Tx x={270} y={28} bold size={FONT.title}>
        {l.cv}
      </Tx>
      <Tx x={270} y={46} tone="mute" size={FONT.note}>
        {l.t0}
      </Tx>
      <Tx x={324} y={186} tone="work" bold size={FONT.title}>
        {l.system}
      </Tx>
      <Tx x={324} y={204} tone="mute" size={FONT.note}>
        {l.t1}
      </Tx>
      <Aux d="M197,150V176" />
      <Tx x={206} y={190} a="end">
        {l.in}
      </Tx>
      <Aux d="M397,74V48" />
      <Tx x={388} y={42} a="start">
        {l.out}
      </Tx>
    </Svg>
  );
}

/** 5장: 엘보를 감싼 검사체적의 운동량 수지 */
function MomentumCv(l: L) {
  return (
    <Svg w={560} h={264} label={l.cv}>
      <path d="M40,215H280A75,75 0 0 0 355,140V24H305V140A25,25 0 0 1 280,165H40Z" className={LIQUID} />
      <path d="M40,215H280A75,75 0 0 0 355,140V24M40,165H280A25,25 0 0 0 305,140V24" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={150} y={80} width={228} height={150} rx={8} className="fill-none stroke-ink" strokeWidth={LINE} strokeDasharray={DASH.cv} />
      <Tx x={154} y={72} a="start" tone="mute" size={FONT.note}>
        {l.cv}
      </Tx>
      <Arr x1={92} y1={190} x2={146} y2={190} tone="heat" w={ARROW.main} />
      <Tx x={96} y={154} tone="heat" bold>
        {l.p1}
      </Tx>
      <Arr x1={162} y1={190} x2={222} y2={190} tone="mass" w={ARROW.main} />
      <Tx x={196} y={154} tone="mass" bold>
        {l.in}
      </Tx>
      <Arr x1={330} y1={28} x2={330} y2={76} tone="heat" w={ARROW.main} />
      <Tx x={366} y={52} a="start" tone="heat" bold>
        {l.p2}
      </Tx>
      <Arr x1={330} y1={156} x2={330} y2={96} tone="mass" w={ARROW.main} />
      <Tx x={390} y={122} a="start" tone="mass" bold>
        {l.out}
      </Tx>
      <Arr x1={392} y1={252} x2={338} y2={198} tone="work" w={ARROW.main} />
      <Tx x={402} y={250} a="start" tone="work" bold size={FONT.title}>
        {l.force}
      </Tx>
    </Svg>
  );
}

/** 5장: 굽은 날개에 부딪히는 분류 */
function JetVane(l: L) {
  return (
    <Svg w={540} h={220} label={l.vane}>
      <path d="M90,130H300A74,74 0 0 0 364,93L384,58.4L398,66.4L378,101A90,90 0 0 1 300,146H90Z" className={LIQUID} />
      <path d="M90,130H300A74,74 0 0 0 364,93L384,58.4M398,66.4L378,101A90,90 0 0 1 300,146H90" className="fill-none stroke-cool" strokeWidth={1.4} />
      <path d="M40,118L90,130V146L40,158Z" className={BOX} strokeWidth={LINE} />
      <rect x={316} y={150} width={12} height={46} className={SOLID} strokeWidth={LINE} />
      <Wall x1={292} y1={196} x2={352} y2={196} />
      <path d="M282,146H300A90,90 0 0 0 378,101L386.6,106A100,100 0 0 1 300,156H282Z" className={SOLID} strokeWidth={LINE} />
      <Arr x1={120} y1={138} x2={200} y2={138} tone="mass" w={ARROW.main} />
      <Tx x={160} y={118} tone="mass" bold>
        {l.u}
      </Tx>
      <Tx x={170} y={170}>{l.jet}</Tx>
      <Arr x1={377} y1={86} x2={404} y2={39.2} tone="mass" w={ARROW.main} />
      <Arr x1={350} y1={142.6} x2={378} y2={191.1} tone="work" w={ARROW.main} />
      <Tx x={388} y={196} a="start" tone="work" bold size={FONT.title}>
        {l.force}
      </Tx>
      <Tx x={400} y={124} a="start">
        {l.vane}
      </Tx>
    </Svg>
  );
}

/** 5·8장: 에너지선과 수력구배선 */
function EnergyLine(l: L) {
  return (
    <Svg w={600} h={256} label={l.egl}>
      <rect x={30} y={110} width={100} height={96} className={LIQUID} />
      <rect x={130} y={184} width={420} height={12} className={LIQUID} />
      <path d="M30,110H130" className="stroke-ink" strokeWidth={1.6} />
      <Wall x1={30} y1={88} x2={30} y2={206} />
      <Wall x1={30} y1={206} x2={130} y2={206} />
      <path d="M130,206V196M130,184V88" className="fill-none stroke-ink" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M130,184H550M130,196H550" className="fill-none stroke-ink" strokeWidth={LINE} />
      <FreeSurface x={58} y={110} />
      <circle cx={320} cy={190} r={18} className="fill-page" />
      <circle cx={320} cy={190} r={18} className={BOX} strokeWidth={LINE} />
      <path d="M313,180L331,190L313,200Z" className="fill-none stroke-ink" strokeWidth={1.6} strokeLinejoin="round" />
      <Arr x1={554} y1={190} x2={590} y2={190} tone="mass" w={ARROW.main} />

      <Aux d="M30,232H570" />
      <Tx x={570} y={247} a="end" tone="mute" size={FONT.note}>
        {l.datum}
      </Tx>

      <Aux d="M274,60H560" />
      <path d="M130,126L300,162L340,76L550,120" className="fill-none stroke-hot" strokeWidth={LINE} strokeDasharray={DASH.cv} strokeLinejoin="round" />
      <path d="M130,110L300,146L340,60L550,104" className="fill-none stroke-k-equation" strokeWidth={LINE} strokeLinejoin="round" />
      <Tx x={350} y={50} a="start" tone="work" bold>
        {l.egl}
      </Tx>
      <Tx x={550} y={142} a="end" tone="heat" bold>
        {l.hgl}
      </Tx>
      <DimV x={540} y1={60} y2={102} />
      <Tx x={546} y={50} a="end" tone="mute" size={FONT.note}>
        {l.loss}
      </Tx>
      <DimV x={284} y1={60} y2={142.6} />
      <Tx x={274} y={98} a="end" tone="mute" size={FONT.note}>
        {l.pump}
      </Tx>
    </Svg>
  );
}

export const FLUIDA_FIGURES: Record<FluidAFigure, (l: L) => ReactNode> = {
  "shear-flow": ShearFlow,
  "capillary": Capillary,
  "hydrostatic": Hydrostatic,
  "plane-force": PlaneForce,
  "buoyancy": Buoyancy,
  "streamline-particle": StreamlineParticle,
  "pitot": Pitot,
  "venturi": Venturi,
  "free-jet": FreeJet,
  "euler-lagrange": EulerLagrange,
  "flow-lines": FlowLines,
  "rtt": Rtt,
  "momentum-cv": MomentumCv,
  "jet-vane": JetVane,
  "energy-line": EnergyLine,
};
