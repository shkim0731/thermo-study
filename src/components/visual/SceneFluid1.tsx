import type { ReactNode } from "react";
import type { LABELS } from "@/lib/content/scenes/fluid1";
import { ARROW, Arr, BOX, DASH, FONT, FreeSurface, LINE, LIQUID, StateDot, Stream, Svg, Tx, Wall } from "./kit";

/**
 * 상황 도식 (유체역학 1~5장): 그래프 앞에서 "어떤 장치·유동의 그래프인지"를 먼저 보여 줍니다.
 * 모양은 여기서, 글자는 YAML labels에서 받습니다. 부품은 ./kit만 씁니다.
 * 색 규칙: 속도·유체 흐름 = 파랑(mass), 힘 = 보라(work), 압력 = 주황(heat),
 * 고체 벽 = Wall(빗금), 검사체적 경계 = 점선(DASH.cv), 액체 = LIQUID.
 */
type L = Record<string, string>;
type P = [number, number];

/** 고체(판·물체)의 채움 */
const SOLID = "fill-soft stroke-ink";
/** 수은처럼 무거운 액체 */
const HEAVY = "fill-mute/35";
/** 분포용 잔 화살표 굵기 */
const FINE = 1.8;

/** 세로 치수선 */
function DimV({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  return <path d={`M${x - 5},${y1}h10M${x - 5},${y2}h10M${x},${y1}V${y2}`} className="fill-none stroke-mute" strokeWidth={1.5} />;
}

/** 가로 치수선 */
function DimH({ y, x1, x2 }: { y: number; x1: number; x2: number }) {
  return <path d={`M${x1},${y - 5}v10M${x2},${y - 5}v10M${x1},${y}H${x2}`} className="fill-none stroke-mute" strokeWidth={1.5} />;
}

/** 보조선(mute 점선) */
function Aux({ d }: { d: string }) {
  return <path d={d} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />;
}

/** 기체 분자(작은 점) */
function Dots({ pts }: { pts: P[] }) {
  return (
    <g>
      {pts.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={3} className="fill-cool" />
      ))}
    </g>
  );
}

/** 사각 영역 안에 n×m 점을 엇갈려 놓습니다 */
function grid(x0: number, y0: number, w: number, h: number, nx: number, ny: number): P[] {
  const out: P[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) out.push([x0 + ((i + 0.5 + (j % 2 ? 0.25 : -0.15)) * w) / nx, y0 + ((j + 0.5) * h) / ny]);
  return out;
}

// ── 1장 ────────────────────────────────────────────────

/** 같은 전단력을 받는 고체 덩어리와 유체 층 */
function SolidFluidShear(l: L) {
  return (
    <Svg w={560} h={222} label={`${l.solid}, ${l.fluid}`}>
      <Tx x={150} y={20} bold size={FONT.title}>
        {l.solid}
      </Tx>
      <Aux d="M80,170V80H220V170" />
      <path d="M80,170L220,170L246,80L106,80Z" className={SOLID} strokeWidth={LINE} />
      <Wall x1={60} y1={170} x2={260} y2={170} />
      <Arr x1={120} y1={60} x2={206} y2={60} tone="work" w={ARROW.main} />
      <Tx x={163} y={46} tone="work" bold>
        {l.force}
      </Tx>
      <path d="M80,140A30,30 0 0 0 88.7,141.3" className="fill-none stroke-mute" strokeWidth={1.3} />
      <Tx x={96} y={136} a="start">
        {l.angle}
      </Tx>
      <Tx x={160} y={202} tone="mute" size={FONT.note}>
        {l.stop}
      </Tx>

      <path d="M290,14V200" className="stroke-mute/50" strokeWidth={1} />

      <Tx x={420} y={20} bold size={FONT.title}>
        {l.fluid}
      </Tx>
      <rect x={310} y={80} width={220} height={90} className={LIQUID} />
      <Wall x1={310} y1={170} x2={530} y2={170} />
      <rect x={330} y={66} width={120} height={14} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <rect x={390} y={66} width={120} height={14} className={SOLID} strokeWidth={LINE} />
      {[20, 50].map((d) => (
        <path key={d} d={`M360,170L${360 + d},80`} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      ))}
      <path d="M360,170L440,80" className="fill-none stroke-cool" strokeWidth={LINE} />
      <path d="M360,170V80" className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Arr x1={410} y1={52} x2={500} y2={52} tone="work" w={ARROW.main} />
      <Tx x={455} y={40} tone="work" bold>
        {l.force}
      </Tx>
      <Tx x={420} y={202} tone="mute" size={FONT.note}>
        {l.keep}
      </Tx>
    </Svg>
  );
}

/** 작은 물방울과 큰 물웅덩이: 무게와 표면장력의 크기 비교 */
function DropScale(l: L) {
  return (
    <Svg w={560} h={222} label={`${l.small}, ${l.large}`}>
      <Tx x={140} y={56} bold size={FONT.title}>
        {l.small}
      </Tx>
      <Tx x={400} y={56} bold size={FONT.title}>
        {l.large}
      </Tx>
      <circle cx={140} cy={148} r={22} className={`${LIQUID} stroke-cool`} strokeWidth={1.6} />
      <path d="M300,170C300,142 314,132 340,132H460C486,132 500,142 500,170Z" className={`${LIQUID} stroke-cool`} strokeWidth={1.6} />
      <Wall x1={40} y1={170} x2={530} y2={170} />
      {/* 표면장력: 표면을 따라 당기는 힘 */}
      <Arr x1={140} y1={126} x2={120} y2={129} tone="work" w={2} />
      <Arr x1={140} y1={126} x2={160} y2={129} tone="work" w={2} />
      <Tx x={140} y={110} tone="work" bold>
        {l.tension}
      </Tx>
      <Arr x1={340} y1={132} x2={320} y2={136} tone="work" w={2} />
      <Arr x1={460} y1={132} x2={480} y2={136} tone="work" w={2} />
      <Tx x={400} y={110} tone="work" bold>
        {l.tension}
      </Tx>
      {/* 무게 */}
      <Arr x1={140} y1={146} x2={140} y2={166} tone="work" w={2} />
      <Tx x={170} y={162} a="start" tone="work">
        {l.weight}
      </Tx>
      <Arr x1={400} y1={136} x2={400} y2={168} tone="work" w={ARROW.main} />
      <Tx x={410} y={160} a="start" tone="work">
        {l.weight}
      </Tx>
      <DimH y={194} x1={118} x2={162} />
      <Tx x={140} y={214} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
      <DimH y={194} x1={300} x2={500} />
      <Tx x={400} y={214} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
    </Svg>
  );
}

/** 같은 압력(같은 추)을 받는 차가운 기체와 뜨거운 기체 */
function GasBox(l: L) {
  const cyl = (x: number, piston: number, hot: boolean) => (
    <g>
      <rect x={x} y={piston} width={140} height={200 - piston} className={hot ? "fill-hot/20" : "fill-cool/20"} />
      <Dots pts={grid(x + 6, piston + 6, 128, 200 - piston - 12, 4, 3)} />
      <rect x={x + 2} y={piston - 12} width={136} height={12} className={SOLID} strokeWidth={LINE} />
      <rect x={x + 50} y={piston - 34} width={40} height={22} rx={2} className={SOLID} strokeWidth={LINE} />
      <Arr x1={x + 70} y1={piston - 30} x2={x + 70} y2={piston - 4} tone="work" w={2} />
      <Wall x1={x} y1={46} x2={x} y2={200} />
      <Wall x1={x} y1={200} x2={x + 140} y2={200} />
      <Wall x1={x + 140} y1={200} x2={x + 140} y2={46} />
      <DimV x={x + 160} y1={piston} y2={200} />
      <Tx x={x + 168} y={(piston + 200) / 2 + 4} a="start" tone="mute" size={FONT.note}>
        {l.v}
      </Tx>
      <Tx x={x + 70} y={226} bold size={FONT.title}>
        {hot ? l.hot : l.cold}
      </Tx>
    </g>
  );
  return (
    <Svg w={560} h={236} label={`${l.cold}, ${l.hot}`}>
      {cyl(60, 136, false)}
      {cyl(320, 84, true)}
      <Tx x={270} y={18} tone="work" bold>
        {l.p}
      </Tx>
      <Tx x={270} y={36} tone="mass">
        {l.m}
      </Tx>
    </Svg>
  );
}

/** 물방울을 반으로 자른 자유물체도 */
function DropletHalf(l: L) {
  const c: P = [270, 176];
  const R = 110;
  const on = (deg: number, d: number): P => [c[0] + (R + d) * Math.cos((deg * Math.PI) / 180), c[1] - (R + d) * Math.sin((deg * Math.PI) / 180)];
  return (
    <Svg w={540} h={244} label={l.pin}>
      <path d={`M${c[0] - R},${c[1]}A${R},${R} 0 0 1 ${c[0] + R},${c[1]}Z`} className={`${LIQUID} stroke-cool`} strokeWidth={LINE} />
      {[40, 90, 140].map((a) => {
        const [x1, y1] = on(a, 30);
        const [x2, y2] = on(a, 3);
        return <Arr key={a} x1={x1} y1={y1} x2={x2} y2={y2} tone="heat" w={FINE} />;
      })}
      <Tx x={on(40, 34)[0] + 6} y={on(40, 34)[1] - 4} a="start" tone="heat" bold>
        {l.pout}
      </Tx>
      {[210, 240, 300, 330].map((x) => (
        <Arr key={x} x1={x} y1={206} x2={x} y2={180} tone="heat" w={FINE} />
      ))}
      <Tx x={318} y={140} tone="heat" bold size={FONT.title}>
        {l.pin}
      </Tx>
      <Arr x1={c[0] - R} y1={c[1] + 2} x2={c[0] - R} y2={c[1] + 50} tone="work" w={ARROW.main} />
      <Arr x1={c[0] + R} y1={c[1] + 2} x2={c[0] + R} y2={c[1] + 50} tone="work" w={ARROW.main} />
      <Tx x={c[0] + R + 10} y={c[1] + 44} a="start" tone="work" bold>
        {l.sigma}
      </Tx>
      <Aux d={`M${c[0]},${c[1]}L${on(135, 0)[0]},${on(135, 0)[1]}`} />
      <Tx x={c[0] - 46} y={c[1] - 50} a="end" tone="mute" size={FONT.note}>
        {l.r}
      </Tx>
    </Svg>
  );
}

/** 같은 압력을 더 걸 때 액체와 기체가 줄어드는 정도 */
function CompressCylinder(l: L) {
  const cyl = (x: number, piston: number, gas: boolean) => (
    <g>
      <rect x={x} y={piston} width={140} height={200 - piston} className={gas ? "fill-cool/10" : LIQUID} />
      {gas && <Dots pts={grid(x + 6, piston + 6, 128, 200 - piston - 12, 4, 2)} />}
      <rect x={x + 2} y={78} width={136} height={12} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <rect x={x + 2} y={piston - 12} width={136} height={12} className={SOLID} strokeWidth={LINE} />
      {[40, 70, 100].map((d) => (
        <Arr key={d} x1={x + d} y1={piston - 46} x2={x + d} y2={piston - 14} tone="heat" w={FINE} />
      ))}
      <Wall x1={x} y1={30} x2={x} y2={200} />
      <Wall x1={x} y1={200} x2={x + 140} y2={200} />
      <Wall x1={x + 140} y1={200} x2={x + 140} y2={30} />
      <Tx x={x + 70} y={226} bold size={FONT.title}>
        {gas ? l.gas : l.liquid}
      </Tx>
    </g>
  );
  return (
    <Svg w={560} h={236} label={`${l.liquid}, ${l.gas}`}>
      {cyl(60, 92, false)}
      {cyl(320, 140, true)}
      <Tx x={280} y={22} tone="heat" bold>
        {l.dp}
      </Tx>
      <Aux d="M462,90H490M462,128H490" />
      <DimV x={484} y1={90} y2={128} />
      <Tx x={494} y={113} a="start" tone="mute" size={FONT.note}>
        {l.dv}
      </Tx>
    </Svg>
  );
}

// ── 2장 ────────────────────────────────────────────────

/** 유압기: 작은 피스톤을 누르면 큰 피스톤이 들어 올려집니다 */
function HydraulicPress(l: L) {
  return (
    <Svg w={580} h={236} label={`${l.f1}, ${l.f2}`}>
      <rect x={82} y={100} width={56} height={100} className={LIQUID} />
      <rect x={138} y={170} width={164} height={30} className={LIQUID} />
      <rect x={300} y={100} width={178} height={100} className={LIQUID} />
      <rect x={82} y={88} width={56} height={12} className={SOLID} strokeWidth={LINE} />
      <rect x={302} y={88} width={176} height={12} className={SOLID} strokeWidth={LINE} />
      <Wall x1={80} y1={40} x2={80} y2={200} />
      <Wall x1={80} y1={200} x2={480} y2={200} />
      <Wall x1={480} y1={200} x2={480} y2={40} />
      <Wall x1={140} y1={40} x2={140} y2={170} side={-1} />
      <Wall x1={140} y1={170} x2={300} y2={170} side={-1} />
      <Wall x1={300} y1={170} x2={300} y2={40} side={-1} />
      <Arr x1={110} y1={30} x2={110} y2={86} tone="work" w={ARROW.main} />
      <Tx x={70} y={50} a="end" tone="work" bold size={FONT.title}>
        {l.f1}
      </Tx>
      <Arr x1={390} y1={86} x2={390} y2={22} tone="work" w={ARROW.main} />
      <Tx x={402} y={36} a="start" tone="work" bold size={FONT.title}>
        {l.f2}
      </Tx>
      <DimH y={122} x1={84} x2={136} />
      <Tx x={110} y={144} tone="mute" size={FONT.note}>
        {l.d1}
      </Tx>
      <DimH y={122} x1={304} x2={476} />
      <Tx x={390} y={144} tone="mute" size={FONT.note}>
        {l.d2}
      </Tx>
      <Tx x={220} y={190} tone="heat" bold>
        {l.p}
      </Tx>
    </Svg>
  );
}

/** 정지한 유체 속 작은 요소에 걸리는 압력과 무게 */
function StaticElement(l: L) {
  return (
    <Svg w={600} h={236} label={l.w}>
      <rect x={30} y={20} width={540} height={204} className={LIQUID} />
      <Arr x1={70} y1={206} x2={70} y2={50} w={1.6} />
      <Tx x={70} y={40}>
        {l.y}
      </Tx>
      <rect x={200} y={80} width={140} height={100} className={BOX} strokeWidth={LINE} />
      {[230, 270, 310].map((x) => (
        <g key={x}>
          <Arr x1={x} y1={44} x2={x} y2={78} tone="heat" w={FINE} />
          <Arr x1={x} y1={216} x2={x} y2={182} tone="heat" w={FINE} />
        </g>
      ))}
      <Arr x1={158} y1={130} x2={198} y2={130} tone="heat" w={FINE} />
      <Arr x1={382} y1={130} x2={342} y2={130} tone="heat" w={FINE} />
      <Tx x={352} y={60} a="start" tone="heat" bold>
        {l.top}
      </Tx>
      <Tx x={352} y={208} a="start" tone="heat" bold>
        {l.bottom}
      </Tx>
      <Arr x1={280} y1={112} x2={280} y2={164} tone="work" w={ARROW.main} />
      <circle cx={280} cy={112} r={3} className="fill-ink" />
      <Tx x={290} y={156} a="start" tone="work" bold>
        {l.w}
      </Tx>
      <DimV x={216} y1={80} y2={180} />
      <Tx x={224} y={134} a="start" tone="mute" size={FONT.note}>
        {l.dy}
      </Tx>
    </Svg>
  );
}

/** 지표에서 위로 갈수록 성기어지는 공기 기둥 */
function Atmosphere(l: L) {
  const pts: P[] = [];
  // 줄마다 개수는 높이에 따라 줄고, 가로 위치는 황금비 수열로 고르게 흩뿌립니다
  let seq = 0;
  for (let y = 200; y >= 40; y -= 16) {
    const n = Math.max(1, Math.round(13 * Math.exp(-(200 - y) / 85)));
    for (let k = 0; k < n; k++) {
      seq += 1;
      pts.push([172 + ((seq * 0.618034) % 1) * 196, y + ((seq * 0.414) % 1) * 8 - 4]);
    }
  }
  return (
    <Svg w={560} h={244} label={l.note}>
      <rect x={160} y={30} width={220} height={180} className="fill-cool/10" />
      <Dots pts={pts} />
      <Wall x1={40} y1={210} x2={520} y2={210} />
      <Arr x1={110} y1={210} x2={110} y2={36} w={1.6} />
      <Tx x={100} y={44} a="end">
        {l.z}
      </Tx>
      <Aux d="M110,104H400" />
      <Tx x={396} y={108} a="start" tone="heat" bold>
        {l.p}
      </Tx>
      <Tx x={396} y={204} a="start" tone="heat" bold>
        {l.p0}
      </Tx>
      <Tx x={270} y={238} tone="mute" size={FONT.note}>
        {l.note}
      </Tx>
    </Svg>
  );
}

/** 수은 기압계: 거꾸로 세운 관 속의 수은 기둥 */
function Barometer(l: L) {
  return (
    <Svg w={540} h={244} label={l.h}>
      <rect x={150} y={170} width={240} height={50} className={HEAVY} />
      <rect x={256} y={74} width={28} height={146} className={HEAVY} />
      <path d="M150,130V220H390V130" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M150,170H256M284,170H390" className="stroke-ink" strokeWidth={1.4} />
      <path d="M256,206V24H284V206" className="fill-none stroke-ink" strokeWidth={2.4} />
      <path d="M256,74H284" className="stroke-ink" strokeWidth={1.4} />
      <Tx x={292} y={46} a="start" tone="mute">
        {l.vacuum}
      </Tx>
      {[176, 206, 336, 366].map((x) => (
        <Arr key={x} x1={x} y1={120} x2={x} y2={166} tone="heat" w={FINE} />
      ))}
      <Tx x={191} y={110} tone="heat" bold>
        {l.patm}
      </Tx>
      <Tx x={351} y={110} tone="heat" bold>
        {l.patm}
      </Tx>
      <Aux d="M284,74H448M390,170H448" />
      <DimV x={440} y1={74} y2={170} />
      <Tx x={450} y={126} a="start" tone="mute" size={FONT.note}>
        {l.h}
      </Tx>
      <Tx x={200} y={204}>{l.liquid}</Tx>
    </Svg>
  );
}

/** 기름 관 A에 이은 U자관 수은 액주계 */
function UManometer(l: L) {
  return (
    <Svg w={560} h={252} label={l.a}>
      <rect x={40} y={40} width={130} height={50} className="fill-hot/15" />
      <rect x={150} y={90} width={16} height={70} className="fill-hot/15" />
      <rect x={150} y={160} width={16} height={66} className={HEAVY} />
      <rect x={166} y={210} width={150} height={16} className={HEAVY} />
      <rect x={300} y={110} width={16} height={100} className={HEAVY} />
      <Wall x1={40} y1={40} x2={170} y2={40} side={-1} />
      <path d="M40,90H150M166,90H170V40" className="fill-none stroke-ink" strokeWidth={2.4} />
      <path d="M40,40V90" className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <path d="M150,90V226H316V28M166,90V210H300V28" className="fill-none stroke-ink" strokeWidth={LINE} strokeLinejoin="round" />
      <path d="M150,160H166M300,110H316" className="stroke-ink" strokeWidth={1.4} />
      <StateDot x={100} y={65} n={l.a} dx={-12} dy={4} a="end" />
      <Tx x={95} y={120}>{l.oil}</Tx>
      <Tx x={233} y={246}>{l.hg}</Tx>
      <Tx x={308} y={20} tone="mute" size={FONT.note}>
        {l.atm}
      </Tx>
      <Aux d="M106,65H200M166,160H350M316,110H350" />
      <DimV x={192} y1={65} y2={160} />
      <Tx x={200} y={116} a="start" tone="mute" size={FONT.note}>
        {l.h1}
      </Tx>
      <DimV x={342} y1={110} y2={160} />
      <Tx x={352} y={139} a="start" tone="mute" size={FONT.note}>
        {l.h2}
      </Tx>
    </Svg>
  );
}

/** 수직 벽에 달린 잠긴 수문: 도심과 압력 중심 */
function SubmergedPlate(l: L) {
  const s = 50;
  const t = 120;
  const b = 200;
  const k = 0.45;
  return (
    <Svg w={600} h={240} label={l.fr}>
      <rect x={40} y={s} width={260} height={180} className={LIQUID} />
      <path d={`M300,${t}L${300 - (t - s) * k},${t}L${300 - (b - s) * k},${b}H300Z`} className="fill-hot/20" />
      {[0, 0.33, 0.66, 1].map((f) => {
        const y = t + (b - t) * f - (f === 1 ? 3 : 0);
        return <Arr key={f} x1={300 - (y - s) * k} y1={y} x2={298} y2={y} tone="heat" w={FINE} />;
      })}
      <path d={`M40,${s}H300`} className="stroke-ink" strokeWidth={1.6} />
      <Wall x1={300} y1={230} x2={300} y2={20} />
      <rect x={300} y={t} width={12} height={b - t} className={SOLID} strokeWidth={LINE} />
      <FreeSurface x={80} y={s} />
      <Tx x={96} y={s - 8} a="start">
        {l.surface}
      </Tx>
      <Tx x={322} y={t + 12} a="start" bold>
        {l.plate}
      </Tx>
      <Aux d={`M196,${t}H300M196,${b}H300`} />
      <DimV x={202} y1={t} y2={b} />
      <Tx x={194} y={164} a="end" tone="mute" size={FONT.note}>
        {l.a}
      </Tx>
      <Aux d={`M312,${s}H520M312,160H440M400,172H520`} />
      <circle cx={306} cy={160} r={3.5} className="fill-ink" />
      <DimV x={432} y1={s} y2={160} />
      <Tx x={424} y={100} a="end" tone="mute" size={FONT.note}>
        {l.yc}
      </Tx>
      <DimV x={512} y1={s} y2={172} />
      <Tx x={520} y={112} a="start" tone="mute" size={FONT.note}>
        {l.yr}
      </Tx>
      <Arr x1={314} y1={172} x2={396} y2={172} tone="work" w={ARROW.main} />
      <Tx x={356} y={194} tone="work" bold size={FONT.title}>
        {l.fr}
      </Tx>
    </Svg>
  );
}

/** 물이 벽을 바닥 축 둘레로 넘어뜨리려는 모멘트 */
function WallMoment(l: L) {
  const s = 60;
  const b = 200;
  const yr = b - (b - s) / 3;
  return (
    <Svg w={560} h={240} label={l.m}>
      <rect x={90} y={s} width={210} height={b - s} className={LIQUID} />
      <path d={`M300,${s}L212,${b}H300Z`} className="fill-hot/20" />
      {[0.25, 0.5, 0.75, 1].map((f) => {
        const y = s + (b - s) * f - (f === 1 ? 4 : 0);
        return <Arr key={f} x1={300 - 88 * f} y1={y} x2={298} y2={y} tone="heat" w={FINE} />;
      })}
      <path d={`M90,${s}H300`} className="stroke-ink" strokeWidth={1.6} />
      <rect x={300} y={30} width={16} height={b - 30} className={SOLID} strokeWidth={LINE} />
      <Wall x1={70} y1={b} x2={500} y2={b} />
      <FreeSurface x={120} y={s} />
      <Tx x={136} y={s - 8} a="start">
        {l.surface}
      </Tx>
      <Aux d={`M70,${s}H90`} />
      <DimV x={76} y1={s} y2={b} />
      <Tx x={70} y={136} a="end" tone="mute" size={FONT.note}>
        {l.h}
      </Tx>
      <Arr x1={318} y1={yr} x2={404} y2={yr} tone="work" w={ARROW.main} />
      <Tx x={362} y={yr - 10} tone="work" bold size={FONT.title}>
        {l.fr}
      </Tx>
      <circle cx={316} cy={b} r={5} className="fill-page stroke-ink" strokeWidth={2} />
      <Tx x={324} y={b + 24} a="start" tone="mute" size={FONT.note}>
        {l.pivot}
      </Tx>
      <path d={`M344,${b - 40}A44,44 0 0 1 358,${b - 14}`} className="fill-none stroke-k-equation" strokeWidth={2} />
      <path d={`M360,${b - 6}L352,${b - 16}L364,${b - 18}Z`} className="fill-k-equation" />
      <Tx x={370} y={b - 22} a="start" tone="work">
        {l.m}
      </Tx>
      <Aux d={`M404,${yr}H470`} />
      <DimV x={462} y1={yr} y2={b} />
      <Tx x={472} y={(yr + b) / 2 + 4} a="start" tone="mute" size={FONT.note}>
        {l.arm}
      </Tx>
    </Svg>
  );
}

// ── 3장 ────────────────────────────────────────────────

/** 유선 위의 두 점: 높이·압력·속도 */
function StreamlineTwoPoints(l: L) {
  const pts: P[] = [
    [40, 190],
    [140, 178],
    [260, 140],
    [380, 92],
    [500, 74],
  ];
  return (
    <Svg w={560} h={240} label={`${l.p1}, ${l.p2}`}>
      <Stream pts={pts} arrow={0.6} />
      <Stream pts={pts.map(([x, y]) => [x, y - 26] as P)} dash={DASH.aux} w={1.3} />
      <Stream pts={pts.map(([x, y]) => [x, y + 26] as P)} dash={DASH.aux} w={1.3} />
      <StateDot x={140} y={178} n="1" dx={-10} dy={-10} />
      <StateDot x={430} y={84} n="2" dx={-10} dy={-10} />
      <Arr x1={144} y1={178} x2={184} y2={172} tone="mass" w={ARROW.main} />
      <Arr x1={434} y1={84} x2={500} y2={72} tone="mass" w={ARROW.main} />
      <Tx x={150} y={206} a="start" tone="heat" bold>
        {l.p1}
      </Tx>
      <Tx x={392} y={40} a="start" tone="heat" bold>
        {l.p2}
      </Tx>
      <Aux d="M30,228H540" />
      <Tx x={536} y={222} a="end" tone="mute" size={FONT.note}>
        {l.datum}
      </Tx>
      <DimV x={90} y1={178} y2={228} />
      <Tx x={82} y={208} a="end" tone="mute" size={FONT.note}>
        {l.z1}
      </Tx>
      <Aux d="M430,90V228" />
      <DimV x={460} y1={84} y2={228} />
      <Tx x={468} y={160} a="start" tone="mute" size={FONT.note}>
        {l.z2}
      </Tx>
      <Tx x={300} y={110} tone="mass">
        {l.s}
      </Tx>
    </Svg>
  );
}

/** 회전 중심 둘레의 굽은 유선 */
function CurvedStreamlines(l: L) {
  const c: P = [270, 226];
  const radii = [55, 100, 145, 190];
  const at = (r: number, deg: number): P => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];
  return (
    <Svg w={560} h={252} label={l.u}>
      {radii.map((r) => (
        <g key={r}>
          <path d={`M${c[0] - r},${c[1]}A${r},${r} 0 0 1 ${c[0] + r},${c[1]}`} className="fill-none stroke-cool" strokeWidth={1.8} />
          <path d={`M${c[0] + 6},${c[1] - r}l-10,-5v10Z`} className="fill-cool" />
        </g>
      ))}
      <path d={`M${c[0] - 200},${c[1]}H${c[0] + 200}`} className="stroke-ink" strokeWidth={1.2} />
      <circle cx={c[0]} cy={c[1]} r={4} className="fill-ink" />
      <Tx x={c[0]} y={c[1] + 20} tone="mute" size={FONT.note}>
        {l.center}
      </Tx>
      <Arr x1={c[0]} y1={c[1] - 145} x2={c[0] + 60} y2={c[1] - 145} tone="mass" w={ARROW.main} />
      <Tx x={c[0] + 66} y={c[1] - 150} a="start" tone="mass" bold>
        {l.u}
      </Tx>
      <Arr x1={at(55, 38)[0]} y1={at(55, 38)[1]} x2={at(195, 38)[0]} y2={at(195, 38)[1]} tone="heat" />
      <Tx x={at(200, 38)[0] + 4} y={at(200, 38)[1]} a="start" tone="heat" bold>
        {l.p}
      </Tx>
      <Arr x1={c[0]} y1={c[1]} x2={at(100, 140)[0]} y2={at(100, 140)[1]} w={1.6} />
      <Tx x={at(70, 150)[0] - 4} y={at(70, 150)[1] - 4} a="end">
        {l.r}
      </Tx>
    </Svg>
  );
}

/** 오리피스 유량계: 판 앞뒤 압력 탭의 압력 차 */
function OrificeMeter(l: L) {
  const up: P[] = [
    [36, 112],
    [200, 114],
    [262, 129],
    [300, 133],
    [360, 124],
    [524, 113],
  ];
  return (
    <Svg w={560} h={216} label={l.q}>
      <rect x={30} y={100} width={500} height={80} className={LIQUID} />
      <rect x={163} y={46} width={14} height={54} className={LIQUID} />
      <rect x={333} y={80} width={14} height={20} className={LIQUID} />
      <Wall x1={30} y1={100} x2={163} y2={100} side={-1} />
      <Wall x1={177} y1={100} x2={333} y2={100} side={-1} />
      <Wall x1={347} y1={100} x2={530} y2={100} side={-1} />
      <Wall x1={30} y1={180} x2={530} y2={180} />
      <path d="M163,100V28M177,100V28M333,100V28M347,100V28" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M163,46H177M333,80H347" className="stroke-ink" strokeWidth={1.4} />
      <rect x={266} y={100} width={8} height={25} className={SOLID} strokeWidth={1.6} />
      <rect x={266} y={155} width={8} height={25} className={SOLID} strokeWidth={1.6} />
      <Stream pts={up} arrow={0.93} w={1.4} />
      <Stream pts={up.map(([x, y]) => [x, 280 - y] as P)} arrow={0.93} w={1.4} />
      <Stream pts={[[110, 140], [524, 140]]} arrow={0.93} w={1.4} />
      <Arr x1={40} y1={140} x2={96} y2={140} tone="mass" w={ARROW.main} />
      <Tx x={66} y={128} tone="mass" bold>
        {l.q}
      </Tx>
      <Tx x={156} y={56} a="end" tone="heat" bold>
        {l.p1}
      </Tx>
      <Tx x={326} y={76} a="end" tone="heat" bold>
        {l.p2}
      </Tx>
      <Aux d="M177,46H384M347,80H384" />
      <DimV x={376} y1={46} y2={80} />
      <Tx x={386} y={67} a="start" tone="heat">
        {l.dp}
      </Tx>
      <Tx x={270} y={206} bold>
        {l.plate}
      </Tx>
    </Svg>
  );
}

/** 좁아지며 올라가는 관과 에너지선·수력구배선 */
function RisingPipe(l: L) {
  const cy = (x: number) => 190 - ((x - 60) * 60) / 420;
  const r = (x: number) => 20 - ((x - 60) * 10) / 420;
  const el = 40;
  const hgl = (x: number) => el + 10 * (20 / r(x)) ** 2;
  const xs = Array.from({ length: 22 }, (_, k) => 60 + k * 20);
  const line = (f: (x: number) => number, a: number, b: number) =>
    xs
      .filter((x) => x >= a && x <= b)
      .map((x, k) => `${k ? "L" : "M"}${x},${f(x)}`)
      .join("");
  const tubes = [140, 400];
  return (
    <Svg w={580} h={252} label={`${l.el}, ${l.hgl}`}>
      <path d={`${line((x) => cy(x) - r(x), 60, 480)}${[...xs].reverse().map((x) => `L${x},${cy(x) + r(x)}`).join("")}Z`} className={LIQUID} />
      {tubes.map((x) => (
        <rect key={x} x={x - 7} y={hgl(x)} width={14} height={cy(x) - r(x) - hgl(x)} className={LIQUID} />
      ))}
      <path d={line((x) => cy(x) - r(x), 60, 480)} className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d={line((x) => cy(x) + r(x), 60, 480)} className="fill-none stroke-ink" strokeWidth={LINE} />
      {tubes.map((x) => (
        <path key={x} d={`M${x - 7},${cy(x - 7) - r(x - 7)}V28M${x + 7},${cy(x + 7) - r(x + 7)}V28`} className="fill-none stroke-ink" strokeWidth={1.8} />
      ))}
      <Stream pts={[[70, cy(70)], [270, cy(270)], [470, cy(470)]]} arrow={0.5} w={1.4} />
      <path d={`M60,${el}H480`} className="stroke-k-equation" strokeWidth={LINE} />
      <path d={line(hgl, 60, 480)} className="fill-none stroke-hot" strokeWidth={LINE} strokeDasharray={DASH.cv} />
      <Tx x={64} y={el - 8} a="start" tone="work" bold>
        {l.el}
      </Tx>
      <Tx x={200} y={hgl(200) + 18} a="start" tone="heat" bold>
        {l.hgl}
      </Tx>
      <Aux d="M40,228H540" />
      <Tx x={60} y={244} a="start" tone="mute" size={FONT.note}>
        {l.datum}
      </Tx>
      <Aux d={`M480,${cy(480)}H520M480,${hgl(480)}H520M480,${el}H520`} />
      <DimV x={510} y1={cy(480)} y2={228} />
      <Tx x={518} y={(cy(480) + 228) / 2 + 4} a="start" tone="mute" size={FONT.note}>
        {l.z}
      </Tx>
      <DimV x={510} y1={hgl(480)} y2={cy(480)} />
      <Tx x={518} y={(hgl(480) + cy(480)) / 2 + 4} a="start" tone="heat" size={FONT.note}>
        {l.p}
      </Tx>
      <DimV x={510} y1={el} y2={hgl(480)} />
      <Tx x={518} y={(el + hgl(480)) / 2 + 4} a="start" tone="work" size={FONT.note}>
        {l.v}
      </Tx>
    </Svg>
  );
}

/** 물체 앞 정체점으로 다가오는 공기 */
function AirStagnation(l: L) {
  const upper: P[] = [
    [30, 85],
    [180, 84],
    [250, 72],
    [300, 50],
    [360, 42],
    [520, 42],
  ];
  const outer: P[] = [
    [30, 50],
    [220, 49],
    [300, 30],
    [380, 22],
    [520, 22],
  ];
  return (
    <Svg w={540} h={230} label={l.stag}>
      <path d="M330,60A55,55 0 0 0 330,170H520V60Z" className={SOLID} strokeWidth={LINE} />
      <Tx x={440} y={120} bold size={FONT.title}>
        {l.body}
      </Tx>
      <Stream pts={upper} arrow={0.2} w={1.6} />
      <Stream pts={upper.map(([x, y]) => [x, 230 - y] as P)} arrow={0.2} w={1.6} />
      <Stream pts={outer} w={1.4} />
      <Stream pts={outer.map(([x, y]) => [x, 230 - y] as P)} w={1.4} />
      <Stream pts={[[30, 115], [266, 115]]} arrow={0.3} w={1.6} />
      <StateDot x={275} y={115} />
      <Tx x={268} y={140} a="end" tone="heat" bold>
        {l.stag}
      </Tx>
      <Arr x1={40} y1={135} x2={100} y2={135} tone="mass" w={ARROW.main} />
      <Tx x={44} y={156} a="start" tone="mass" bold>
        {l.flow}
      </Tx>
      <Tx x={150} y={104} tone="heat">
        {l.p}
      </Tx>
      <Tx x={270} y={222} tone="mute" size={FONT.note}>
        {l.note}
      </Tx>
    </Svg>
  );
}

// ── 4장 ────────────────────────────────────────────────

/** 벽을 향해 내려와 양옆으로 갈라지는 흐름(정체점 유동) */
function CornerFlow(l: L) {
  const X = (x: number) => 280 + 40 * x;
  const Y = (y: number) => 200 - 40 * y;
  const branch = (C: number, sgn: 1 | -1): P[] =>
    [4.4, 3.2, 2.2, 1.5, 1.0, 0.7, 0.5].map((y) => [X((sgn * C) / y), Y(y)] as P).filter(([x]) => x > 30 && x < 530);
  return (
    <Svg w={560} h={232} label={l.pt}>
      <rect x={30} y={20} width={500} height={180} className="fill-cool/10" />
      {[1, 3, 6].map((C) => (
        <g key={C}>
          <Stream pts={branch(C, 1)} arrow={0.55} w={1.6} />
          <Stream pts={branch(C, -1)} arrow={0.55} w={1.6} />
        </g>
      ))}
      <Wall x1={30} y1={200} x2={530} y2={200} />
      <Aux d="M280,200V22" />
      <Arr x1={280} y1={60} x2={280} y2={120} tone="mass" />
      <circle cx={280} cy={200} r={4} className="fill-ink" />
      <StateDot x={X(1)} y={Y(3)} n={l.pt} dx={10} dy={4} a="start" />
      <Tx x={520} y={190} a="end">
        {l.x}
      </Tx>
      <Tx x={290} y={34} a="start">
        {l.y}
      </Tx>
      <Tx x={60} y={224} a="start" tone="mute" size={FONT.note}>
        {l.wall}
      </Tx>
      <Tx x={150} y={50} tone="mass">
        {l.flow}
      </Tx>
    </Svg>
  );
}

/** 좁아지는 노즐을 지나는 입자: 같은 시간 간격의 위치 */
function NozzleParticle(l: L) {
  const h = (x: number) => 70 / (1 + (x - 60) / 400);
  const xs = Array.from({ length: 21 }, (_, k) => 60 + k * 20);
  const top = xs.map((x, k) => `${k ? "L" : "M"}${x},${140 - h(x)}`).join("");
  const bot = xs.map((x, k) => `${k ? "L" : "M"}${x},${140 + h(x)}`).join("");
  const pos = [0, 0.15, 0.35, 0.6, 0.9];
  return (
    <Svg w={540} h={250} label={l.particle}>
      <path d={`${top}L460,${140 + h(460)}${[...xs].reverse().map((x) => `L${x},${140 + h(x)}`).join("")}Z`} className={LIQUID} />
      <path d={top} className="fill-none stroke-ink" strokeWidth={2.4} />
      <path d={bot} className="fill-none stroke-ink" strokeWidth={2.4} />
      {pos.map((f, k) => {
        const x = 60 + 400 * f;
        const len = 30 * (1 + f);
        return (
          <g key={f}>
            <Arr x1={x} y1={140} x2={x + len} y2={140} tone="mass" w={k === pos.length - 1 ? ARROW.main : 2} />
            {k === pos.length - 1 ? <StateDot x={x} y={140} /> : <circle cx={x} cy={140} r={4.5} className="fill-page stroke-cool" strokeWidth={1.6} />}
          </g>
        );
      })}
      <Tx x={420} y={124} tone="mass" bold>
        {l.u}
      </Tx>
      <Tx x={150} y={170}>{l.particle}</Tx>
      <Tx x={60} y={56} bold>
        {l.inlet}
      </Tx>
      <Arr x1={60} y1={232} x2={500} y2={232} w={1.6} />
      <Tx x={508} y={236} a="start">
        {l.x}
      </Tx>
      <path d="M60,226v12M460,226v12" className="stroke-ink" strokeWidth={1.4} />
      <Tx x={60} y={222} tone="mute" size={FONT.note}>
        0
      </Tx>
      <Tx x={460} y={222} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
    </Svg>
  );
}

/** 원기둥 정면의 정체점으로 다가오는 유선과 느려지는 입자 */
function CylinderStagnation(l: L) {
  const c: P = [420, 120];
  const R = 50;
  const lines = [
    [
      [30, 80],
      [250, 79],
      [330, 70],
      [420, 58],
      [500, 68],
      [550, 76],
    ],
    [
      [30, 40],
      [300, 39],
      [420, 28],
      [550, 37],
    ],
  ] as P[][];
  const parts = [
    [70, 44],
    [180, 40],
    [260, 32],
    [320, 22],
    [352, 14],
  ];
  return (
    <Svg w={560} h={244} label={l.stag}>
      <circle cx={c[0]} cy={c[1]} r={R} className={SOLID} strokeWidth={LINE} />
      <Tx x={c[0] + 6} y={c[1] + 5} bold>
        {l.cyl}
      </Tx>
      {lines.map((p, k) => (
        <g key={k}>
          <Stream pts={p} arrow={0.15} w={1.5} />
          <Stream pts={p.map(([x, y]) => [x, 240 - y] as P)} arrow={0.15} w={1.5} />
        </g>
      ))}
      <path d={`M30,120H${c[0] - R}`} className="stroke-cool" strokeWidth={1.5} />
      {parts.map(([x, len], k) => (
        <g key={x}>
          <Arr x1={x} y1={120} x2={x + len} y2={120} tone="mass" w={k ? 2 : ARROW.main} />
          <circle cx={x} cy={120} r={4} className="fill-page stroke-cool" strokeWidth={1.6} />
        </g>
      ))}
      <StateDot x={c[0] - R} y={120} />
      <Tx x={c[0] - R - 6} y={100} a="end" tone="heat" bold>
        {l.stag}
      </Tx>
      <Tx x={70} y={106} tone="mass" bold>
        {l.flow}
      </Tx>
      <Tx x={300} y={146} tone="mass">
        {l.slow}
      </Tx>
      <path d="M30,226H380" className="stroke-ink" strokeWidth={1.2} />
      {[-4, -3, -2, -1].map((k) => (
        <g key={k}>
          <path d={`M${c[0] + k * R},221v10`} className="stroke-ink" strokeWidth={1.2} />
          <Tx x={c[0] + k * R} y={216} tone="mute" size={FONT.note}>
            {String(k)}
          </Tx>
        </g>
      ))}
      <Tx x={386} y={230} a="start">
        {l.x}
      </Tx>
    </Svg>
  );
}

/** 밸브를 연 탱크: 고정된 검사체적과 빠져나가는 계 */
function TankBlowdown(l: L) {
  return (
    <Svg w={560} h={226} label={`${l.tank}, ${l.sys}`}>
      <rect x={80} y={50} width={200} height={140} rx={14} className="fill-cool/15 stroke-ink" strokeWidth={LINE} />
      <Dots pts={grid(90, 62, 180, 116, 6, 4)} />
      <rect x={70} y={40} width={220} height={160} rx={18} className="fill-none stroke-ink" strokeWidth={1.6} strokeDasharray={DASH.cv} />
      <Tx x={180} y={28} bold size={FONT.title}>
        {l.tank}
      </Tx>
      <rect x={130} y={110} width={100} height={22} rx={3} className="fill-page/80" />
      <Tx x={180} y={126}>{l.sys}</Tx>
      <path d="M280,112H330M280,128H330M350,112H372M350,128H372" className="fill-none stroke-ink" strokeWidth={LINE} />
      <path d="M330,108L350,132V108L330,132Z" className="fill-soft stroke-ink" strokeWidth={1.6} />
      <Tx x={340} y={96}>{l.valve}</Tx>
      <ellipse cx={470} cy={120} rx={62} ry={42} className="fill-cool/15 stroke-cool" strokeWidth={1.6} />
      <Dots pts={grid(424, 94, 92, 52, 4, 2)} />
      <Arr x1={376} y1={120} x2={418} y2={120} tone="mass" w={ARROW.main} />
      <Tx x={396} y={150} tone="mass" bold>
        {l.mdot}
      </Tx>
      <Tx x={470} y={184}>{l.out}</Tx>
    </Svg>
  );
}

// ── 5장 ────────────────────────────────────────────────

/** 노즐 분류를 받으며 달아나는 날개와 함께 움직이는 검사체적 */
function MovingVane(l: L) {
  return (
    <Svg w={520} h={214} label={`${l.vane}, ${l.ucv}`}>
      <path d="M40,104L110,118V132L40,146Z" className={LIQUID} />
      <Wall x1={40} y1={104} x2={110} y2={118} side={-1} />
      <Wall x1={40} y1={146} x2={110} y2={132} />
      <Tx x={75} y={170}>{l.nozzle}</Tx>
      <rect x={110} y={119} width={192} height={12} className={LIQUID} />
      <path d="M110,119H300M110,131H300" className="fill-none stroke-cool" strokeWidth={1.4} />
      <path d="M300,125Q342,125 356,84" className="fill-none stroke-cool/40" strokeWidth={11} />
      <path d="M296,146Q356,146 370,84" className="fill-none stroke-ink" strokeWidth={6} strokeLinecap="round" />
      <Arr x1={356} y1={80} x2={378} y2={36} tone="mass" w={ARROW.main} />
      <Tx x={390} y={84} a="start">
        {l.theta}
      </Tx>
      <Arr x1={130} y1={100} x2={200} y2={100} tone="mass" w={ARROW.main} />
      <Tx x={165} y={88} tone="mass" bold>
        {l.jet}
      </Tx>
      <Tx x={200} y={152} tone="mute" size={FONT.note}>
        {l.rel}
      </Tx>
      <rect x={282} y={58} width={118} height={108} className="fill-none stroke-ink" strokeWidth={1.6} strokeDasharray={DASH.cv} />
      <Tx x={276} y={66} a="end" tone="mute" size={FONT.note}>
        {l.cv}
      </Tx>
      <Arr x1={320} y1={186} x2={400} y2={186} w={2} />
      <Tx x={408} y={190} a="start" bold>
        {l.ucv}
      </Tx>
      <Tx x={350} y={44} a="end" bold>
        {l.vane}
      </Tx>
    </Svg>
  );
}

/** 관 끝에 볼트로 이은 노즐: 압력 힘·운동량·고정력 */
function NozzleAnchor(l: L) {
  return (
    <Svg w={540} h={226} label={`${l.nozzle}, ${l.fa}`}>
      <path d="M30,80H200V160H30ZM208,80L340,105V135L208,160Z" className={LIQUID} />
      <rect x={340} y={105} width={130} height={30} className={LIQUID} />
      <Wall x1={30} y1={80} x2={196} y2={80} side={-1} />
      <Wall x1={30} y1={160} x2={196} y2={160} />
      <Wall x1={208} y1={80} x2={340} y2={105} side={-1} />
      <Wall x1={208} y1={160} x2={340} y2={135} />
      <rect x={196} y={64} width={12} height={112} className={SOLID} strokeWidth={1.8} />
      {[70, 170].map((y) => (
        <path key={y} d={`M190,${y}H214`} className="stroke-ink" strokeWidth={3} />
      ))}
      <path d="M340,105H470M340,135H470" className="fill-none stroke-cool" strokeWidth={1.4} />
      <rect x={180} y={50} width={180} height={140} className="fill-none stroke-ink" strokeWidth={1.6} strokeDasharray={DASH.cv} />
      {[96, 120, 144].map((y) => (
        <Arr key={y} x1={148} y1={y} x2={178} y2={y} tone="heat" w={FINE} />
      ))}
      <Tx x={120} y={62} tone="heat" bold>
        {l.p1}
      </Tx>
      <Arr x1={372} y1={120} x2={444} y2={120} tone="mass" w={ARROW.main} />
      <Tx x={408} y={100} tone="mass" bold>
        {l.u2}
      </Tx>
      <Arr x1={280} y1={34} x2={206} y2={34} tone="work" w={ARROW.main} />
      <Tx x={288} y={38} a="start" tone="work" bold>
        {l.fa}
      </Tx>
      <Tx x={80} y={182}>{l.pipe}</Tx>
      <Tx x={280} y={180}>{l.nozzle}</Tx>
      <Tx x={202} y={212} tone="mute" size={FONT.note}>
        {l.flange}
      </Tx>
      <Tx x={364} y={206} a="start" tone="mute" size={FONT.note}>
        {l.cv}
      </Tx>
    </Svg>
  );
}

/** 같은 물 1 kg이 가질 수 있는 세 가지 역학적 에너지 */
function ThreeForms(l: L) {
  return (
    <Svg w={590} h={222} label={`${l.kin}, ${l.pot}, ${l.pres}`}>
      <Tx x={100} y={22} bold size={FONT.title}>
        {l.kin}
      </Tx>
      <rect x={60} y={120} width={50} height={50} rx={3} className={`${LIQUID} stroke-cool`} strokeWidth={1.6} />
      <Arr x1={114} y1={145} x2={172} y2={145} tone="mass" w={ARROW.main} />
      <Tx x={144} y={132} tone="mass" bold>
        {l.u}
      </Tx>
      <Wall x1={30} y1={170} x2={180} y2={170} />

      <path d="M200,14V190M390,14V190" className="stroke-mute/50" strokeWidth={1} />

      <Tx x={295} y={22} bold size={FONT.title}>
        {l.pot}
      </Tx>
      <rect x={250} y={120} width={50} height={50} rx={3} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <rect x={250} y={42} width={50} height={50} rx={3} className={`${LIQUID} stroke-cool`} strokeWidth={1.6} />
      <Arr x1={275} y1={116} x2={275} y2={98} tone="mute" w={1.6} />
      <Aux d="M300,92H336M300,170H336" />
      <DimV x={328} y1={92} y2={170} />
      <Tx x={338} y={136} a="start" tone="mute">
        {l.dz}
      </Tx>
      <Wall x1={220} y1={170} x2={370} y2={170} />

      <Tx x={485} y={22} bold size={FONT.title}>
        {l.pres}
      </Tx>
      <rect x={432} y={100} width={96} height={70} className={LIQUID} />
      <rect x={432} y={88} width={96} height={12} className={SOLID} strokeWidth={LINE} />
      {[456, 480, 504].map((x) => (
        <Arr key={x} x1={x} y1={50} x2={x} y2={86} tone="heat" w={FINE} />
      ))}
      <Tx x={480} y={142} tone="heat" bold>
        {l.dp}
      </Tx>
      <Wall x1={430} y1={40} x2={430} y2={170} />
      <Wall x1={430} y1={170} x2={530} y2={170} />
      <Wall x1={530} y1={170} x2={530} y2={40} />

      <Tx x={295} y={212} tone="mute">
        {l.mass}
      </Tx>
    </Svg>
  );
}

export const FIGURES: Record<keyof typeof LABELS, (l: L) => ReactNode> = {
  "f1-solid-fluid-shear": SolidFluidShear,
  "f1-drop-scale": DropScale,
  "f1-gas-box": GasBox,
  "f1-droplet-half": DropletHalf,
  "f1-compress-cylinder": CompressCylinder,
  "f1-hydraulic-press": HydraulicPress,
  "f1-static-element": StaticElement,
  "f1-atmosphere": Atmosphere,
  "f1-barometer": Barometer,
  "f1-u-manometer": UManometer,
  "f1-submerged-plate": SubmergedPlate,
  "f1-wall-moment": WallMoment,
  "f1-streamline-two-points": StreamlineTwoPoints,
  "f1-curved-streamlines": CurvedStreamlines,
  "f1-orifice-meter": OrificeMeter,
  "f1-rising-pipe": RisingPipe,
  "f1-air-stagnation": AirStagnation,
  "f1-corner-flow": CornerFlow,
  "f1-nozzle-particle": NozzleParticle,
  "f1-cylinder-stagnation": CylinderStagnation,
  "f1-tank-blowdown": TankBlowdown,
  "f1-moving-vane": MovingVane,
  "f1-nozzle-anchor": NozzleAnchor,
  "f1-three-forms": ThreeForms,
};
