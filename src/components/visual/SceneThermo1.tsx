import type { ReactNode } from "react";
import type { LABELS } from "@/lib/content/scenes/thermo1";
import { ARROW, Arr, BOX, COLD_SIDE, DASH, HOT_SIDE, LINE, Reservoir, Svg, Tx } from "./kit";

/**
 * 상황 도식 (열역학 1~5장): 그래프 앞에서 "어떤 장치·상황의 그래프인지"를 그림으로 먼저 보여 줍니다.
 * 모양은 여기서, 글자는 YAML labels에서 받습니다. 색: 열 = 주황(heat), 일 = 보라(work), 흐름 = 파랑(mass).
 */
type L = Record<string, string>;
type P = [number, number];

const GAS = "fill-cool/15";
const LIQ = "fill-cool/40";
const SOLID = "fill-mute";

/** 위가 열린 실린더 벽 */
function Cyl({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <path d={`M${x},${y}V${y + h}H${x + w}V${y}`} className="fill-none stroke-ink" strokeWidth={LINE} />;
}

/** 피스톤(실린더 안쪽 폭에 맞춤) */
function Piston({ x, w, y, dash }: { x: number; w: number; y: number; dash?: boolean }) {
  return dash ? (
    <rect x={x + 2} y={y} width={w - 4} height={12} className="fill-none stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
  ) : (
    <rect x={x + 2} y={y} width={w - 4} height={12} className={`${SOLID} stroke-ink`} strokeWidth={1.2} />
  );
}

/** 늘 같은 자리에 찍히는 분자 점(의사난수) */
function scatter(n: number, x: number, y: number, w: number, h: number, seed: number): P[] {
  let s = seed;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: n }, () => [x + r() * w, y + r() * h] as P);
}

function Dots({ pts, r = 2.6, cls = "fill-cool" }: { pts: P[]; r?: number; cls?: string }) {
  return (
    <g>
      {pts.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={r} className={cls} />
      ))}
    </g>
  );
}

// ── 1장 ────────────────────────────────────────────────
/** 기체 속에서 작은·큰 표본 부피를 떼어 확대: 분자 수가 적으면 밀도가 요동 */
function SampleCube(l: L) {
  return (
    <Svg w={560} h={250} label={`${l.small} / ${l.large}`}>
      <rect x={30} y={30} width={220} height={170} rx={4} className={BOX} strokeWidth={LINE} />
      <Dots pts={scatter(110, 36, 36, 208, 158, 7)} r={2} />
      <rect x={60} y={60} width={20} height={20} className="fill-none stroke-hot" strokeWidth={2} />
      <rect x={140} y={100} width={70} height={70} className="fill-none stroke-hot" strokeWidth={2} />
      {/* 확대선 */}
      <path d="M80,60L300,30M80,80L300,100" className="fill-none stroke-mute" strokeWidth={1.2} strokeDasharray={DASH.aux} />
      <path d="M210,100L420,100M210,170L420,210" className="fill-none stroke-mute" strokeWidth={1.2} strokeDasharray={DASH.aux} />
      <rect x={300} y={30} width={70} height={70} className="fill-page stroke-hot" strokeWidth={2} />
      <Dots pts={[[322, 52], [350, 78]]} r={4} />
      <rect x={420} y={100} width={110} height={110} className="fill-page stroke-hot" strokeWidth={2} />
      <Dots pts={scatter(34, 428, 108, 94, 94, 31)} r={3.4} />
      <Tx x={140} y={224} bold>
        {l.gas}
      </Tx>
      <Tx x={335} y={120} size={11}>
        {l.small}
      </Tx>
      <Tx x={475} y={232} size={11}>
        {l.large}
      </Tx>
    </Svg>
  );
}

/** 같은 질량의 물과 공기가 차지하는 부피 */
function SameMass(l: L) {
  return (
    <Svg w={480} h={240} label={`${l.water} / ${l.air}`}>
      <rect x={70} y={150} width={50} height={50} className={`${LIQ} stroke-ink`} strokeWidth={LINE} />
      <Dots pts={scatter(22, 74, 154, 42, 42, 3)} r={2} cls="fill-ink/50" />
      <rect x={230} y={40} width={160} height={160} className={`${GAS} stroke-ink`} strokeWidth={LINE} />
      <Dots pts={scatter(22, 238, 48, 144, 144, 11)} r={2} cls="fill-ink/50" />
      <Tx x={95} y={222} bold>
        {l.water}
      </Tx>
      <Tx x={310} y={222} bold>
        {l.air}
      </Tx>
      <Tx x={95} y={130} size={11} tone="mute">
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 피스톤-실린더 속 기체의 팽창: 상태 1 → 2, 열이 들어오고 일이 나감 */
function GasPiston(l: L) {
  const x = 120;
  const w = 160;
  return (
    <Svg w={420} h={262} label={l.gas}>
      <rect x={x + 2} y={92} width={w - 4} height={118} className={GAS} />
      <Cyl x={x} y={50} w={w} h={160} />
      <Piston x={x} w={w} y={160} dash />
      <Piston x={x} w={w} y={80} />
      <Arr x1={200} y1={78} x2={200} y2={24} tone="work" w={ARROW.main} />
      <Tx x={212} y={36} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={110} y={170} a="end" size={11} tone="mute">
        {l.s1}
      </Tx>
      <Tx x={110} y={90} a="end" bold>
        {l.s2}
      </Tx>
      <Arr x1={298} y1={164} x2={298} y2={94} tone="mute" w={1.6} />
      <Tx x={200} y={135} bold>
        {l.gas}
      </Tx>
      <Arr x1={200} y1={254} x2={200} y2={216} tone="heat" w={ARROW.main} />
      <Tx x={212} y={244} a="start" tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

/** 뜨거운 유체에 넣은 온도 센서 */
function SensorDip(l: L) {
  return (
    <Svg w={440} h={240} label={l.sensor}>
      <rect x={122} y={100} width={196} height={108} className="fill-hot/25" />
      <path d="M120,80V210H320V80" className="fill-none stroke-ink" strokeWidth={LINE} />
      <rect x={213} y={40} width={14} height={130} rx={6} className="fill-soft stroke-ink" strokeWidth={1.5} />
      <circle cx={220} cy={180} r={12} className="fill-soft stroke-ink" strokeWidth={1.5} />
      <Arr x1={168} y1={180} x2={204} y2={180} tone="heat" />
      <Arr x1={272} y1={180} x2={236} y2={180} tone="heat" />
      <path d="M227,46H262" className="fill-none stroke-mute" strokeWidth={1.4} />
      <rect x={262} y={22} width={150} height={34} rx={4} className="fill-page stroke-ink" strokeWidth={1.5} />
      <Tx x={337} y={44} bold>
        {l.reading}
      </Tx>
      <Tx x={205} y={60} a="end" size={11}>
        {l.sensor}
      </Tx>
      <Tx x={165} y={135} bold>
        {l.fluid}
      </Tx>
      <Tx x={278} y={150} tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

// ── 2장 ────────────────────────────────────────────────
/** 추(압력)와 가열(온도)로 물의 상을 바꾸는 실험 + 세 상의 분자 배열 */
function PtControl(l: L) {
  const grid: P[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) grid.push([276 + i * 16, 86 + j * 16]);
  return (
    <Svg w={560} h={250} label={`${l.p}, ${l.t}`}>
      <rect x={52} y={122} width={136} height={86} className={LIQ} />
      <Cyl x={50} y={60} w={140} h={150} />
      <Piston x={50} w={140} y={110} />
      <rect x={90} y={80} width={60} height={30} className="fill-ink/60" />
      <Tx x={120} y={48} tone="work" bold>
        {l.p}
      </Tx>
      <Arr x1={120} y1={246} x2={120} y2={214} tone="heat" w={ARROW.main} />
      <Tx x={132} y={240} a="start" tone="heat" bold>
        {l.t}
      </Tx>
      {[260, 370, 480].map((x) => (
        <rect key={x} x={x} y={70} width={80} height={80} rx={4} className="fill-page stroke-ink" strokeWidth={1.5} />
      ))}
      <Dots pts={grid} r={4} cls="fill-cool" />
      <Dots pts={scatter(13, 378, 98, 64, 46, 5)} r={4} cls="fill-cool" />
      <Dots pts={scatter(4, 488, 78, 64, 64, 17)} r={4} cls="fill-cool" />
      <Arr x1={343} y1={110} x2={367} y2={110} tone="mute" w={1.6} />
      <Arr x1={453} y1={110} x2={477} y2={110} tone="mute" w={1.6} />
      <Tx x={300} y={172}>{l.solid}</Tx>
      <Tx x={410} y={172}>{l.liquid}</Tx>
      <Tx x={520} y={172}>{l.vapor}</Tx>
    </Svg>
  );
}

/** 액체를 세게 눌러도 부피는 거의 그대로 */
function LiquidSqueeze(l: L) {
  return (
    <Svg w={420} h={244} label={l.liquid}>
      <rect x={132} y={92} width={156} height={116} className={LIQ} />
      <Cyl x={130} y={60} w={160} h={150} />
      <Piston x={130} w={160} y={80} />
      <Arr x1={210} y1={16} x2={210} y2={76} tone="work" w={ARROW.main} />
      <Tx x={222} y={34} a="start" tone="work" bold>
        {l.p}
      </Tx>
      <Tx x={210} y={155} bold>
        {l.liquid}
      </Tx>
      <Tx x={210} y={232} size={11} tone="mute">
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 항온조 속 실린더: 기체를 눌러도 온도는 일정 */
function IsothermBath(l: L) {
  return (
    <Svg w={440} h={258} label={l.gas}>
      <rect x={60} y={80} width={320} height={150} rx={6} className={COLD_SIDE} strokeWidth={LINE} />
      <rect x={152} y={120} width={136} height={88} className="fill-page" />
      <rect x={152} y={120} width={136} height={88} className={GAS} />
      <Cyl x={150} y={44} w={140} h={166} />
      <Piston x={150} w={140} y={108} />
      <Arr x1={220} y1={16} x2={220} y2={104} tone="work" w={ARROW.main} />
      <Tx x={232} y={32} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={220} y={170} bold>
        {l.gas}
      </Tx>
      <Arr x1={294} y1={170} x2={350} y2={170} tone="heat" w={ARROW.main} />
      <Tx x={322} y={160} tone="heat" bold>
        {l.q}
      </Tx>
      <Tx x={220} y={250} size={11}>
        {l.bath}
      </Tx>
    </Svg>
  );
}

/** 같은 압력·온도에서 이상기체와 실제 기체의 부피 비교(압축성 인자) */
function ZCompare(l: L) {
  const cyl = (x: number, py: number, name: string) => (
    <g>
      <rect x={x + 2} y={py + 12} width={96} height={198 - py} className={GAS} />
      <Cyl x={x} y={40} w={100} h={170} />
      <Piston x={x} w={100} y={py} />
      <rect x={x + 30} y={py - 18} width={40} height={18} className="fill-ink/60" />
      <path d={`M${x + 112},${py + 12}V210M${x + 106},${py + 12}h12M${x + 106},210h12`} className="fill-none stroke-mute" strokeWidth={1.4} />
      <Tx x={x + 50} y={(py + 222) / 2} bold>
        {name}
      </Tx>
    </g>
  );
  return (
    <Svg w={460} h={252} label={`${l.ideal} / ${l.real}`}>
      {cyl(80, 76, l.ideal)}
      {cyl(280, 122, l.real)}
      <Tx x={230} y={24} size={11} tone="mute">
        {l.same}
      </Tx>
      <Tx x={230} y={240} bold>
        {l.z}
      </Tx>
    </Svg>
  );
}

/** 이상기체(점 입자)와 실제 기체(크기와 인력이 있는 분자) */
function RealMolecules(l: L) {
  const real: P[] = [
    [320, 62], [370, 52], [430, 70], [470, 110], [340, 120], [400, 112], [450, 160], [320, 165], [385, 160],
  ];
  const pairs: [number, number][] = [
    [0, 1], [1, 5], [4, 5], [5, 3], [7, 8], [8, 6], [4, 7],
  ];
  return (
    <Svg w={520} h={236} label={`${l.ideal} / ${l.real}`}>
      <rect x={30} y={30} width={200} height={150} rx={4} className={BOX} strokeWidth={LINE} />
      <Dots pts={scatter(12, 40, 40, 180, 130, 13)} r={2} cls="fill-ink" />
      <rect x={290} y={30} width={200} height={150} rx={4} className={BOX} strokeWidth={LINE} />
      {pairs.map(([a, b], k) => (
        <line key={k} x1={real[a][0]} y1={real[a][1]} x2={real[b][0]} y2={real[b][1]} className="stroke-k-equation" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      ))}
      {real.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={10} className="fill-cool/50 stroke-cool" strokeWidth={1.5} />
      ))}
      <Tx x={130} y={202} bold>
        {l.ideal}
      </Tx>
      <Tx x={390} y={202} bold>
        {l.real}
      </Tx>
      <Tx x={390} y={224} size={11} tone="mute">
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 압력솥: 뚜껑으로 압력을 올려 끓는점을 높임 */
function PressureCooker(l: L) {
  return (
    <Svg w={440} h={252} label={l.water}>
      <rect x={112} y={140} width={216} height={68} className={LIQ} />
      <path d="M110,90V210H330V90" className="fill-none stroke-ink" strokeWidth={2.4} />
      <rect x={100} y={78} width={240} height={12} className={`${SOLID} stroke-ink`} strokeWidth={1.2} />
      <rect x={210} y={60} width={20} height={18} className="fill-ink/70" />
      <path d="M214,54c-6,-8 6,-12 0,-20M226,54c-6,-8 6,-12 0,-20" className="fill-none stroke-mute" strokeWidth={1.4} />
      {[
        [150, 188],
        [192, 194],
        [256, 190],
        [298, 184],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={5} className="fill-page stroke-cool" strokeWidth={1.4} />
      ))}
      <Tx x={242} y={46} a="start" tone="heat" bold>
        {l.p}
      </Tx>
      <Tx x={220} y={120} size={11} tone="mute">
        {l.steam}
      </Tx>
      <Tx x={220} y={170} bold>
        {l.water}
      </Tx>
      <Arr x1={180} y1={248} x2={180} y2={214} tone="heat" w={ARROW.main} />
      <Arr x1={260} y1={248} x2={260} y2={214} tone="heat" w={ARROW.main} />
      <Tx x={272} y={242} a="start" tone="heat" bold>
        {l.heat}
      </Tx>
    </Svg>
  );
}

// ── 3장 ────────────────────────────────────────────────
/** 포화 혼합물: 아래는 포화액, 위는 포화증기 */
function SatMixture(l: L) {
  return (
    <Svg w={440} h={244} label={l.x}>
      <rect x={132} y={140} width={156} height={68} rx={2} className={LIQ} />
      <rect x={130} y={30} width={160} height={180} rx={10} className="fill-none stroke-ink" strokeWidth={LINE} />
      <Dots pts={scatter(9, 142, 44, 136, 84, 21)} r={3} />
      <Dots pts={scatter(40, 140, 146, 140, 58, 4)} r={2.6} cls="fill-ink/50" />
      <Tx x={302} y={92} a="start" bold>
        {l.vapor}
      </Tx>
      <Tx x={302} y={180} a="start" bold>
        {l.liquid}
      </Tx>
      <Tx x={210} y={234} tone="heat" bold>
        {l.x}
      </Tx>
    </Svg>
  );
}

/** 일정 압력에서 물을 증발: 열이 들어오고 피스톤이 밀려 올라감 */
function EvapPiston(l: L) {
  const x = 130;
  const w = 170;
  return (
    <Svg w={480} h={262} label={`${l.liquid}, ${l.vapor}`}>
      <rect x={x + 2} y={150} width={w - 4} height={58} className={LIQ} />
      <Dots pts={scatter(8, x + 10, 120, w - 20, 22, 9)} r={3} />
      <Cyl x={x} y={50} w={w} h={160} />
      <Piston x={x} w={w} y={80} />
      <rect x={185} y={60} width={60} height={20} className="fill-ink/60" />
      <Arr x1={215} y1={58} x2={215} y2={16} tone="work" w={ARROW.main} />
      <Tx x={227} y={30} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={310} y={74} a="start" size={11}>
        {l.p}
      </Tx>
      <Tx x={215} y={110} bold>
        {l.vapor}
      </Tx>
      <Tx x={215} y={186} bold>
        {l.liquid}
      </Tx>
      <Arr x1={215} y1={254} x2={215} y2={216} tone="heat" w={ARROW.main} />
      <Tx x={227} y={244} a="start" tone="heat" bold>
        {l.q}
      </Tx>
    </Svg>
  );
}

/** 전기 주전자: 전기 일이 물의 내부에너지로 */
function Kettle(l: L) {
  return (
    <Svg w={440} h={238} label={l.water}>
      <rect x={142} y={110} width={146} height={98} className={LIQ} />
      <rect x={140} y={70} width={150} height={140} rx={12} className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M290,110L342,80L348,90L290,138" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M140,100C98,100 98,176 140,176" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M156,198l10,-8l10,8l10,-8l10,8l10,-8l10,8l10,-8l10,8l10,-8l10,8l10,-8l10,8" className="fill-none stroke-hot" strokeWidth={2} />
      <Arr x1={40} y1={198} x2={136} y2={198} tone="work" w={ARROW.main} />
      <Tx x={40} y={186} a="start" tone="work" bold>
        {l.power}
      </Tx>
      <Tx x={215} y={152} bold>
        {l.water}
      </Tx>
      <Tx x={215} y={52} tone="heat" bold>
        {l.t}
      </Tx>
    </Svg>
  );
}

// ── 4장 ────────────────────────────────────────────────
/** 노즐: 좁아지는 관에서 엔탈피가 운동에너지로 */
function Nozzle(l: L) {
  return (
    <Svg w={520} h={220} label={`${l.inlet} → ${l.exit}`}>
      <path d="M130,55C230,55 300,88 390,92M130,165C230,165 300,132 390,128" className="fill-none stroke-ink" strokeWidth={2.4} />
      <rect x={120} y={36} width={282} height={148} rx={6} className="fill-none stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.cv} />
      <Arr x1={40} y1={110} x2={112} y2={110} tone="mass" />
      <Arr x1={150} y1={110} x2={190} y2={110} tone="mass" w={1.8} />
      <Arr x1={230} y1={110} x2={290} y2={110} tone="mass" w={2.2} />
      <Arr x1={310} y1={110} x2={385} y2={110} tone="mass" w={2.6} />
      <Arr x1={408} y1={110} x2={505} y2={110} tone="mass" w={ARROW.main} />
      <Tx x={72} y={86} bold>
        {l.inlet}
      </Tx>
      <Tx x={72} y={136}>{l.ui}</Tx>
      <Tx x={72} y={154}>{l.ti}</Tx>
      <Tx x={458} y={86} bold>
        {l.exit}
      </Tx>
      <Tx x={458} y={136}>{l.ue}</Tx>
      <Tx x={458} y={154}>{l.te}</Tx>
    </Svg>
  );
}

/** 온수·냉수 혼합 밸브 */
function Mixing(l: L) {
  return (
    <Svg w={480} h={222} label={l.mix}>
      <rect x={190} y={70} width={120} height={90} rx={8} className={BOX} strokeWidth={LINE} />
      <rect x={170} y={50} width={160} height={130} rx={6} className="fill-none stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.cv} />
      <Arr x1={40} y1={95} x2={186} y2={95} tone="mass" w={ARROW.main} />
      <Arr x1={40} y1={140} x2={186} y2={140} tone="mass" w={ARROW.main} />
      <Arr x1={314} y1={117} x2={455} y2={117} tone="mass" w={ARROW.main} />
      <Tx x={44} y={84} a="start" tone="heat" bold>
        {l.hot}
      </Tx>
      <Tx x={44} y={162} a="start" bold>
        {l.cold}
      </Tx>
      <Tx x={386} y={106} bold>
        {l.mix}
      </Tx>
      <Tx x={250} y={202} size={11} tone="mute">
        {l.cv}
      </Tx>
    </Svg>
  );
}

// ── 5장 ────────────────────────────────────────────────
/** 뜨거운 물체는 방에서 식기만 하고, 저절로 다시 데워지지 않음 */
function CoolingObject(l: L) {
  return (
    <Svg w={440} h={240} label={l.object}>
      <rect x={40} y={30} width={360} height={180} rx={6} className="fill-cool/10 stroke-ink" strokeWidth={1.5} />
      <rect x={170} y={100} width={90} height={60} rx={4} className={HOT_SIDE} strokeWidth={LINE} />
      <Arr x1={166} y1={130} x2={108} y2={130} tone="heat" w={ARROW.main} />
      <Arr x1={264} y1={130} x2={322} y2={130} tone="heat" w={ARROW.main} />
      <Arr x1={215} y1={96} x2={215} y2={52} tone="heat" w={ARROW.main} />
      <Tx x={215} y={135} bold>
        {l.object}
      </Tx>
      <Tx x={56} y={52} a="start" size={11}>
        {l.room}
      </Tx>
      <Tx x={328} y={122} a="start" tone="heat" bold>
        {l.q}
      </Tx>
      <Arr x1={320} y1={190} x2={266} y2={164} tone="mute" dash={DASH.aux} w={1.8} />
      <Tx x={296} y={185} tone="bad" bold size={14}>
        ✕
      </Tx>
      <Tx x={398} y={230} a="end" size={11} tone="mute">
        {l.never}
      </Tx>
    </Svg>
  );
}

/** 추를 한꺼번에 치울 때와 모래알을 하나씩 덜 때 */
function StagedExpansion(l: L) {
  const sand: P[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9 - r; c++) sand.push([352 + r * 4 + c * 8, 72 - r * 7]);
  return (
    <Svg w={520} h={244} label={`${l.once} / ${l.gradual}`}>
      <rect x={62} y={92} width={136} height={118} className={GAS} />
      <Cyl x={60} y={60} w={140} h={150} />
      <Piston x={60} w={140} y={80} />
      <rect x={235} y={26} width={60} height={30} className="fill-ink/60" />
      <rect x={100} y={50} width={60} height={30} className="fill-none stroke-mute" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <Arr x1={164} y1={58} x2={228} y2={42} tone="mute" w={1.8} />
      <Tx x={130} y={155} bold>
        {l.gas}
      </Tx>
      <Tx x={130} y={234} bold>
        {l.once}
      </Tx>
      <rect x={322} y={92} width={136} height={118} className={GAS} />
      <Cyl x={320} y={60} w={140} h={150} />
      <Piston x={320} w={140} y={80} />
      <Dots pts={sand} r={3.4} cls="fill-ink/60" />
      <circle cx={444} cy={36} r={3.4} className="fill-ink/60" />
      <Arr x1={420} y1={52} x2={438} y2={40} tone="mute" w={1.4} />
      <Tx x={390} y={155} bold>
        {l.gas}
      </Tx>
      <Tx x={390} y={234} bold>
        {l.gradual}
      </Tx>
    </Svg>
  );
}

/** 어떤 기관과 역방향 가역 기관을 같은 두 열원 사이에 묶음 */
function CoupledEngines(l: L) {
  return (
    <Svg w={520} h={270} label={`${l.e} + ${l.r}`}>
      <Reservoir x={60} y={14} w={400} h={40} side="hot">
        {l.hot}
      </Reservoir>
      <Reservoir x={60} y={214} w={400} h={40} side="cold">
        {l.cold}
      </Reservoir>
      <rect x={118} y={92} width={284} height={84} rx={8} className="fill-none stroke-mute" strokeWidth={1.4} strokeDasharray={DASH.cv} />
      <circle cx={170} cy={134} r={30} className={BOX} strokeWidth={LINE} />
      <circle cx={350} cy={134} r={30} className={BOX} strokeWidth={LINE} />
      <Tx x={170} y={138} bold size={11}>
        {l.e}
      </Tx>
      <Tx x={350} y={138} bold size={11}>
        {l.r}
      </Tx>
      <Arr x1={170} y1={56} x2={170} y2={102} tone="heat" w={ARROW.main} />
      <Arr x1={170} y1={166} x2={170} y2={212} tone="heat" w={ARROW.main} />
      <Arr x1={350} y1={212} x2={350} y2={166} tone="heat" w={ARROW.main} />
      <Arr x1={350} y1={102} x2={350} y2={56} tone="heat" w={ARROW.main} />
      <Arr x1={202} y1={134} x2={318} y2={134} tone="work" w={ARROW.main} />
      <Tx x={158} y={82} a="end" tone="heat" bold>
        {l.qh}
      </Tx>
      <Tx x={158} y={196} a="end" tone="heat" bold>
        {l.ql}
      </Tx>
      <Tx x={362} y={82} a="start" tone="heat" bold>
        {l.qhr}
      </Tx>
      <Tx x={362} y={196} a="start" tone="heat" bold>
        {l.qlr}
      </Tx>
      <Tx x={260} y={124} tone="work" bold>
        {l.w}
      </Tx>
    </Svg>
  );
}

/** 이상기체를 작동 유체로 쓰는 카르노 기관: 고온·저온 열원과 번갈아 닿음 */
function GasCarnot(l: L) {
  return (
    <Svg w={520} h={236} label={l.gas}>
      <Reservoir x={20} y={120} w={110} h={60} side="hot">
        {l.hot}
      </Reservoir>
      <Reservoir x={390} y={120} w={110} h={60} side="cold">
        {l.cold}
      </Reservoir>
      <rect x={207} y={92} width={106} height={108} className={GAS} />
      <Cyl x={205} y={56} w={110} h={146} />
      <Piston x={205} w={110} y={80} />
      <Arr x1={260} y1={78} x2={260} y2={24} tone="work" w={ARROW.main} />
      <Tx x={272} y={36} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <Tx x={260} y={150} bold>
        {l.gas}
      </Tx>
      <Arr x1={134} y1={150} x2={200} y2={150} tone="heat" w={ARROW.main} />
      <Arr x1={320} y1={150} x2={386} y2={150} tone="heat" w={ARROW.main} />
      <Tx x={167} y={138} tone="heat" bold>
        {l.qh}
      </Tx>
      <Tx x={353} y={138} tone="heat" bold>
        {l.ql}
      </Tx>
    </Svg>
  );
}

/** 열원과 작동 유체 사이의 온도 차 ΔT */
function TempGap(l: L) {
  return (
    <Svg w={480} h={300} label={l.engine}>
      <Reservoir x={100} y={14} w={220} h={40} side="hot">
        {l.hot}
      </Reservoir>
      <rect x={130} y={82} width={160} height={28} rx={4} className="fill-hot/10 stroke-ink" strokeWidth={1.4} />
      <Tx x={210} y={101} size={11}>
        {l.fhot}
      </Tx>
      <Arr x1={210} y1={56} x2={210} y2={80} tone="heat" w={ARROW.main} />
      <Tx x={224} y={73} a="start" size={11} tone="heat">
        {l.gap}
      </Tx>
      <circle cx={210} cy={150} r={28} className={BOX} strokeWidth={LINE} />
      <Tx x={210} y={154} bold size={11}>
        {l.engine}
      </Tx>
      <path d="M210,110V122M210,178V190" className="stroke-ink" strokeWidth={1.4} />
      <Arr x1={240} y1={150} x2={330} y2={150} tone="work" w={ARROW.main} />
      <Tx x={336} y={154} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <rect x={130} y={190} width={160} height={28} rx={4} className="fill-cool/15 stroke-ink" strokeWidth={1.4} />
      <Tx x={210} y={209} size={11}>
        {l.fcold}
      </Tx>
      <Arr x1={210} y1={220} x2={210} y2={244} tone="heat" w={ARROW.main} />
      <Tx x={224} y={237} a="start" size={11} tone="heat">
        {l.gap}
      </Tx>
      <Reservoir x={100} y={246} w={220} h={40} side="cold">
        {l.cold}
      </Reservoir>
    </Svg>
  );
}

export const FIGURES: Record<keyof typeof LABELS, (l: L) => ReactNode> = {
  "t1-sample-cube": SampleCube,
  "t1-same-mass": SameMass,
  "t1-gas-piston": GasPiston,
  "t1-sensor-dip": SensorDip,
  "t1-pt-control": PtControl,
  "t1-liquid-squeeze": LiquidSqueeze,
  "t1-isotherm-bath": IsothermBath,
  "t1-z-compare": ZCompare,
  "t1-real-molecules": RealMolecules,
  "t1-pressure-cooker": PressureCooker,
  "t1-sat-mixture": SatMixture,
  "t1-evap-piston": EvapPiston,
  "t1-kettle": Kettle,
  "t1-nozzle": Nozzle,
  "t1-mixing": Mixing,
  "t1-cooling-object": CoolingObject,
  "t1-staged-expansion": StagedExpansion,
  "t1-coupled-engines": CoupledEngines,
  "t1-gas-carnot": GasCarnot,
  "t1-temp-gap": TempGap,
};
