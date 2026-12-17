import type { ReactNode } from "react";
import type { VisualView } from "@/lib/view";
import { rich } from "./rich";

type Props = Extract<VisualView, { kind: "schematic" }>;
type L = Record<string, string>;
type Tone = "heat" | "work" | "mass" | "ink" | "mute" | "bad";

/** 색: 열 = 주황, 일 = 보라, 질량(유체) = 파랑 */
const TONE: Record<Tone, [string, string]> = {
  heat: ["stroke-hot", "fill-hot"],
  work: ["stroke-k-equation", "fill-k-equation"],
  mass: ["stroke-cool", "fill-cool"],
  ink: ["stroke-ink", "fill-ink"],
  mute: ["stroke-mute", "fill-mute"],
  bad: ["stroke-bad", "fill-bad"],
};

/** 화살표(머리는 직접 그려 색을 맞춥니다) */
function Arr({ x1, y1, x2, y2, tone = "ink", w = 2.6, dash }: { x1: number; y1: number; x2: number; y2: number; tone?: Tone; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 9;
  const bx = x2 - h * Math.cos(a);
  const by = y2 - h * Math.sin(a);
  const nx = 4.5 * Math.sin(a);
  const ny = -4.5 * Math.cos(a);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} className={TONE[tone][0]} strokeWidth={w} strokeDasharray={dash} />
      <path d={`M${x2},${y2}L${bx + nx},${by + ny}L${bx - nx},${by - ny}Z`} className={TONE[tone][1]} />
    </g>
  );
}

function Tx({ x, y, children, a = "middle", tone = "ink", bold, size = 12 }: { x: number; y: number; children: string; a?: "start" | "middle" | "end"; tone?: Tone; bold?: boolean; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={a} className={TONE[tone][1]} style={{ fontSize: size, fontWeight: bold ? 700 : 400 }}>
      {rich(children, size)}
    </text>
  );
}

function Svg({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full justify-self-center" style={{ maxWidth: w * 1.25, minWidth: Math.min(w, 520) * 0.82 }} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

const box = "fill-cool/15 stroke-ink";

// ── 1장 ────────────────────────────────────────────────
function SystemTypes(l: L) {
  const bx = [40, 215, 390];
  const by = 50;
  const bw = 130;
  const bh = 95;
  const names = [l.isolated, l.closed, l.open];
  // [질량, 열, 일] 통과 여부
  const pass = [
    [false, false, false],
    [false, true, true],
    [true, true, true],
  ];
  return (
    <Svg w={570} h={215} label={names.join(", ")}>
      {bx.map((x, k) => (
        <g key={k}>
          <Tx x={x + bw / 2} y={34} bold size={13}>
            {names[k]}
          </Tx>
          {k === 0 && <rect x={x - 5} y={by - 5} width={bw + 10} height={bh + 10} rx={6} className="fill-none stroke-mute/50" strokeWidth={5} />}
          <rect x={x} y={by} width={bw} height={bh} rx={4} className={box} strokeWidth={2} strokeDasharray={k === 2 ? "7 5" : undefined} />
          {/* 질량 */}
          {pass[k][0] ? (
            <>
              <Arr x1={x - 34} y1={by + 26} x2={x + 24} y2={by + 26} tone="mass" />
              <Arr x1={x + bw - 24} y1={by + 26} x2={x + bw + 34} y2={by + 26} tone="mass" />
            </>
          ) : (
            <>
              <Arr x1={x - 36} y1={by + 26} x2={x - 10} y2={by + 26} tone="mass" />
              <Tx x={x} y={by + 31} tone="bad" bold size={14}>
                ✕
              </Tx>
            </>
          )}
          {/* 열 */}
          {pass[k][1] ? (
            <Arr x1={x + 40} y1={by + bh + 34} x2={x + 40} y2={by + bh - 22} tone="heat" />
          ) : (
            <>
              <Arr x1={x + 40} y1={by + bh + 36} x2={x + 40} y2={by + bh + 12} tone="heat" />
              <Tx x={x + 40} y={by + bh + 5} tone="bad" bold size={14}>
                ✕
              </Tx>
            </>
          )}
          {/* 일 */}
          {pass[k][2] ? (
            <Arr x1={x + bw - 24} y1={by + 70} x2={x + bw + 34} y2={by + 70} tone="work" />
          ) : (
            <>
              <Arr x1={x + bw - 38} y1={by + 70} x2={x + bw - 12} y2={by + 70} tone="work" />
              <Tx x={x + bw} y={by + 75} tone="bad" bold size={14}>
                ✕
              </Tx>
            </>
          )}
        </g>
      ))}
      {(
        [
          ["mass", l.mass],
          ["heat", l.heat],
          ["work", l.work],
        ] as [Tone, string][]
      ).map(([t, s], k) => (
        <g key={t}>
          <rect x={150 + k * 110} y={198} width={14} height={4} className={TONE[t][1]} />
          <Tx x={170 + k * 110} y={205} a="start" tone={t} bold>
            {s}
          </Tx>
        </g>
      ))}
    </Svg>
  );
}

function SplitProperties(l: L) {
  return (
    <Svg w={400} h={172} label={`${l.extensive} / ${l.intensive}`}>
      <rect x={10} y={24} width={110} height={90} rx={4} className={box} strokeWidth={2} />
      <Tx x={65} y={64} tone="mass" bold>
        {l.whole}
      </Tx>
      <Tx x={65} y={86} tone="heat" bold>
        {l.same}
      </Tx>
      <Tx x={158} y={60} tone="mute" size={11}>
        {l.split}
      </Tx>
      <Arr x1={132} y1={70} x2={186} y2={70} tone="mute" />
      {[196, 296].map((x) => (
        <g key={x}>
          <rect x={x} y={24} width={94} height={90} rx={4} className={box} strokeWidth={2} />
          <Tx x={x + 47} y={64} tone="mass" bold size={11}>
            {l.half}
          </Tx>
          <Tx x={x + 47} y={86} tone="heat" bold size={11}>
            {l.same}
          </Tx>
        </g>
      ))}
      <Tx x={200} y={142} tone="mass">
        {l.extensive}
      </Tx>
      <Tx x={200} y={162} tone="heat">
        {l.intensive}
      </Tx>
    </Svg>
  );
}

function PvCycle(l: L) {
  const a = "M100,70 Q210,60 290,150";
  return (
    <Svg w={370} h={225} label={`${l.p}–${l.v}`}>
      {l.area && <path d={`${a} Q130,160 100,70Z`} className="fill-hot/15" />}
      <path d="M50,18V190H345" className="fill-none stroke-mute" strokeWidth={1.5} />
      <Tx x={44} y={24} a="end" bold>
        {l.p}
      </Tx>
      <Tx x={345} y={207} a="end" bold>
        {l.v}
      </Tx>
      <path d={a} className="fill-none stroke-hot" strokeWidth={2.6} />
      <Arr x1={196} y1={82.3} x2={209} y2={87.7} tone="heat" w={0} />
      <path d="M290,150 Q130,160 100,70" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={169} y1={137.7} x2={156} y2={132.3} tone="mass" w={0} />
      {l.c && (
        <>
          <path d="M290,150 Q90,190 100,70" className="fill-none stroke-k-equation" strokeWidth={2.2} strokeDasharray="6 4" />
          <Arr x1={149} y1={152.7} x2={136} y2={147.3} tone="work" w={0} />
          <Tx x={150} y={178} tone="work" bold>
            {l.c}
          </Tx>
        </>
      )}
      <Tx x={222} y={66} tone="heat" bold>
        {l.a}
      </Tx>
      <Tx x={222} y={140} tone="mass" bold>
        {l.b}
      </Tx>
      {l.area && (
        <Tx x={185} y={112} size={11}>
          {l.area}
        </Tx>
      )}
      {(
        [
          [100, 70, "1", -10],
          [290, 150, "2", 14],
        ] as [number, number, string, number][]
      ).map(([x, y, s, dx]) => (
        <g key={s}>
          <circle cx={x} cy={y} r={5} className="fill-page stroke-ink" strokeWidth={2} />
          <Tx x={x + dx} y={y - 8} bold size={13}>
            {s}
          </Tx>
        </g>
      ))}
    </Svg>
  );
}

function EnergyForms(l: L) {
  const dots = [
    [150, 80], [172, 100], [195, 76], [215, 108], [160, 116], [188, 118], [226, 84], [205, 92], [142, 100],
  ];
  return (
    <Svg w={390} h={212} label={`${l.internal}, ${l.kinetic}, ${l.potential}`}>
      <line x1={20} x2={370} y1={186} y2={186} className="stroke-ink" strokeWidth={2} />
      {Array.from({ length: 18 }, (_, k) => (
        <line key={k} x1={24 + k * 20} x2={14 + k * 20} y1={186} y2={196} className="stroke-mute" />
      ))}
      <Tx x={368} y={208} a="end" tone="mute" size={11}>
        {l.ground}
      </Tx>
      <rect x={130} y={62} width={110} height={70} rx={4} className={box} strokeWidth={2} />
      {dots.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={3} className="fill-hot" />
      ))}
      <Tx x={185} y={50} tone="heat" bold>
        {l.internal}
      </Tx>
      <Arr x1={246} y1={97} x2={312} y2={97} tone="mass" />
      <Tx x={250} y={84} a="start" tone="mass" bold>
        {l.kinetic}
      </Tx>
      <Arr x1={112} y1={160} x2={112} y2={134} tone="work" />
      <Arr x1={112} y1={160} x2={112} y2={185} tone="work" />
      <Tx x={104} y={164} a="end" tone="work" bold>
        {l.potential}
      </Tx>
    </Svg>
  );
}

function ZerothLaw(l: L) {
  const blk = (x: number, w: number, s: string, hot?: boolean) => (
    <g>
      <rect x={x} y={48} width={w} height={50} rx={3} className={hot ? "fill-hot/25 stroke-ink" : box} strokeWidth={2} />
      <Tx x={x + w / 2} y={78} bold size={14}>
        {s}
      </Tx>
    </g>
  );
  return (
    <Svg w={430} h={150} label={l.result}>
      <Tx x={215} y={26} tone="mute" size={11}>
        {l.c}
      </Tx>
      {blk(20, 50, "A")}
      {blk(70, 30, "C", true)}
      <Tx x={60} y={122} size={11}>
        {l.eq1}
      </Tx>
      <Tx x={128} y={80} bold size={16}>
        +
      </Tx>
      {blk(156, 50, "B")}
      {blk(206, 30, "C", true)}
      <Tx x={196} y={122} size={11}>
        {l.eq2}
      </Tx>
      <Arr x1={252} y1={73} x2={290} y2={73} tone="mute" />
      {blk(306, 50, "A")}
      {blk(356, 50, "B")}
      <Tx x={356} y={122} tone="heat" bold>
        {l.result}
      </Tx>
    </Svg>
  );
}

// ── 2장 ────────────────────────────────────────────────
function PhaseCheck(l: L) {
  const zones: [number, number, string, string, string][] = [
    [30, 180, "fill-cool/30", l.liquid, l.cond1],
    [180, 340, "fill-k-application/30", l.mix, l.cond2],
    [340, 490, "fill-hot/25", l.vapor, l.cond3],
  ];
  return (
    <Svg w={520} h={150} label={l.axis}>
      {zones.map(([x0, x1, cls, name, cond]) => (
        <g key={x0}>
          <rect x={x0} y={40} width={x1 - x0} height={36} className={cls} />
          <Tx x={(x0 + x1) / 2} y={63} bold>
            {name}
          </Tx>
          <Tx x={(x0 + x1) / 2} y={112} size={11}>
            {cond}
          </Tx>
        </g>
      ))}
      <rect x={30} y={40} width={460} height={36} className="fill-none stroke-ink" strokeWidth={1.5} />
      {(
        [
          [180, l.vf],
          [340, l.vg],
        ] as [number, string][]
      ).map(([x, s]) => (
        <g key={x}>
          <line x1={x} x2={x} y1={32} y2={84} className="stroke-ink" strokeWidth={2} />
          <Tx x={x} y={24} bold>
            {s}
          </Tx>
        </g>
      ))}
      <Arr x1={30} y1={92} x2={496} y2={92} tone="mute" w={1.5} />
      <Tx x={260} y={140} tone="mute" size={11}>
        {l.axis}
      </Tx>
    </Svg>
  );
}

// ── 3장 ────────────────────────────────────────────────
function EnergyBalance(l: L) {
  return (
    <Svg w={410} h={170} label={l.de}>
      <Tx x={205} y={34} tone="mute" size={11}>
        {l.system}
      </Tx>
      <rect x={135} y={42} width={140} height={96} rx={18} className="fill-cool/15 stroke-ink" strokeWidth={2} strokeDasharray="7 5" />
      <Tx x={205} y={95} bold size={13}>
        {l.de}
      </Tx>
      <Arr x1={30} y1={90} x2={130} y2={90} tone="heat" w={3.4} />
      <Tx x={78} y={78} tone="heat" bold size={14}>
        {l.q}
      </Tx>
      <Tx x={78} y={110} tone="mute" size={11}>
        {l.qNote}
      </Tx>
      <Arr x1={280} y1={90} x2={380} y2={90} tone="work" w={3.4} />
      <Tx x={328} y={78} tone="work" bold size={14}>
        {l.w}
      </Tx>
      <Tx x={328} y={110} tone="mute" size={11}>
        {l.wNote}
      </Tx>
    </Svg>
  );
}

function WorkForms(l: L) {
  const px = (k: number) => 8 + k * 138;
  const cap = (k: number, name: string, eq: string) => (
    <>
      <Tx x={px(k) + 65} y={128} bold>
        {name}
      </Tx>
      <Tx x={px(k) + 65} y={148} tone="work">
        {eq}
      </Tx>
    </>
  );
  return (
    <Svg w={560} h={158} label={[l.boundary, l.shaft, l.electric, l.spring].join(", ")}>
      {/* 경계 이동 */}
      <g>
        <path d={`M${px(0) + 28},34V100H${px(0) + 102}V34`} className="fill-none stroke-ink" strokeWidth={2} />
        <rect x={px(0) + 30} y={66} width={70} height={33} className="fill-cool/20" />
        <rect x={px(0) + 30} y={56} width={70} height={10} className="fill-mute" />
        <rect x={px(0) + 62} y={34} width={6} height={22} className="fill-mute" />
        <Arr x1={px(0) + 86} y1={52} x2={px(0) + 86} y2={22} tone="work" />
        {cap(0, l.boundary, l.boundaryEq)}
      </g>
      {/* 축 */}
      <g>
        <rect x={px(1) + 18} y={42} width={52} height={48} rx={4} className={box} strokeWidth={2} />
        <rect x={px(1) + 70} y={62} width={48} height={8} className="fill-mute" />
        <path d={`M${px(1) + 98},50A8,16 0 1 1 ${px(1) + 92},81`} className="fill-none stroke-k-equation" strokeWidth={2.4} />
        <path d={`M${px(1) + 86},78l9,-3l-1,9Z`} className="fill-k-equation" />
        {cap(1, l.shaft, l.shaftEq)}
      </g>
      {/* 전기 */}
      <g>
        <rect x={px(2) + 48} y={40} width={64} height={52} rx={4} className={box} strokeWidth={2} />
        <path
          d={`M${px(2) + 12},54H${px(2) + 62}l4,-7l7,14l7,-14l7,14l4,-7v24H${px(2) + 12}`}
          className="fill-none stroke-k-equation"
          strokeWidth={2.2}
        />
        <Tx x={px(2) + 10} y={50} a="start" tone="work" bold>
          +
        </Tx>
        <Tx x={px(2) + 10} y={92} a="start" tone="work" bold>
          −
        </Tx>
        {cap(2, l.electric, l.electricEq)}
      </g>
      {/* 스프링 */}
      <g>
        <line x1={px(3) + 16} x2={px(3) + 16} y1={38} y2={96} className="stroke-ink" strokeWidth={3} />
        <path
          d={`M${px(3) + 16},67h8l5,-10l9,20l9,-20l9,20l9,-20l5,10h8`}
          className="fill-none stroke-k-equation"
          strokeWidth={2.2}
        />
        <rect x={px(3) + 86} y={50} width={32} height={34} rx={3} className={box} strokeWidth={2} />
        {cap(3, l.spring, l.springEq)}
      </g>
    </Svg>
  );
}

function HeatModes(l: L) {
  const px = (k: number) => 8 + k * 186;
  const cap = (k: number, name: string, note: string) => (
    <>
      <Tx x={px(k) + 87} y={140} bold>
        {name}
      </Tx>
      <Tx x={px(k) + 87} y={158} tone="mute" size={11}>
        {note}
      </Tx>
    </>
  );
  return (
    <Svg w={566} h={166} label={[l.conduction, l.convection, l.radiation].join(", ")}>
      <g>
        <rect x={px(0) + 62} y={28} width={50} height={84} className="fill-mute/30 stroke-ink" strokeWidth={2} />
        <Tx x={px(0) + 34} y={62} tone="heat" bold>
          {l.hot}
        </Tx>
        <Tx x={px(0) + 142} y={62} tone="mass" bold>
          {l.cold}
        </Tx>
        <Arr x1={px(0) + 30} y1={84} x2={px(0) + 146} y2={84} tone="heat" w={3} />
        {cap(0, l.conduction, l.conductionNote)}
      </g>
      <g>
        {[36, 52, 68].map((y) => (
          <Arr key={y} x1={px(1) + 18} y1={y} x2={px(1) + 156} y2={y} tone="mass" w={1.6} />
        ))}
        <Tx x={px(1) + 87} y={24} tone="mass" size={11}>
          {l.flow}
        </Tx>
        <rect x={px(1) + 18} y={98} width={138} height={14} className="fill-hot/40 stroke-ink" strokeWidth={1.5} />
        <Arr x1={px(1) + 60} y1={96} x2={px(1) + 60} y2={74} tone="heat" w={3} />
        <Arr x1={px(1) + 112} y1={96} x2={px(1) + 112} y2={74} tone="heat" w={3} />
        {cap(1, l.convection, l.convectionNote)}
      </g>
      <g>
        <rect x={px(2) + 22} y={28} width={14} height={84} className="fill-hot/60 stroke-ink" strokeWidth={1.5} />
        <rect x={px(2) + 138} y={28} width={14} height={84} className="fill-cool/40 stroke-ink" strokeWidth={1.5} />
        {[46, 70, 94].map((y) => (
          <g key={y}>
            <path d={`M${px(2) + 40},${y}q8,-9 16,0t16,0t16,0t16,0t16,0`} className="fill-none stroke-hot" strokeWidth={2} />
            <path d={`M${px(2) + 134},${y}l-9,-5v10Z`} className="fill-hot" />
          </g>
        ))}
        {cap(2, l.radiation, l.radiationNote)}
      </g>
    </Svg>
  );
}

function CvCp(l: L) {
  return (
    <Svg w={440} h={228} label={`${l.cv} / ${l.cp}`}>
      <Tx x={105} y={22} bold size={13}>
        {l.cv}
      </Tx>
      <rect x={50} y={62} width={110} height={90} rx={4} className={box} strokeWidth={4} />
      <Arr x1={105} y1={196} x2={105} y2={158} tone="heat" w={3.4} />
      <Tx x={116} y={184} a="start" tone="heat" bold>
        {l.heat}
      </Tx>
      <Tx x={105} y={218} size={11}>
        {l.cvNote}
      </Tx>

      <Tx x={335} y={22} bold size={13}>
        {l.cp}
      </Tx>
      <path d="M280,38V152H390V38" className="fill-none stroke-ink" strokeWidth={2.5} />
      <rect x={282} y={88} width={106} height={63} className="fill-cool/20" />
      <rect x={282} y={56} width={106} height={12} className="fill-none stroke-mute" strokeDasharray="4 3" />
      <rect x={282} y={76} width={106} height={12} className="fill-mute" />
      <Arr x1={335} y1={74} x2={335} y2={40} tone="work" />
      <Tx x={346} y={52} a="start" tone="work" bold>
        {l.work}
      </Tx>
      <Arr x1={335} y1={196} x2={335} y2={158} tone="heat" w={3.4} />
      <Tx x={346} y={184} a="start" tone="heat" bold>
        {l.heat}
      </Tx>
      <Tx x={335} y={218} size={11}>
        {l.cpNote}
      </Tx>
    </Svg>
  );
}

// ── 4장 ────────────────────────────────────────────────
function FlowWork(l: L) {
  return (
    <Svg w={470} h={218} label={l.work}>
      <rect x={300} y={36} width={150} height={128} rx={6} className="fill-cool/10 stroke-ink" strokeWidth={2} strokeDasharray="7 5" />
      <Tx x={375} y={58} tone="mute" size={11}>
        {l.cv}
      </Tx>
      <path d="M20,78H300M20,128H300" className="fill-none stroke-ink" strokeWidth={2} />
      <rect x={200} y={79} width={100} height={48} className="fill-cool/40" />
      <Tx x={250} y={107} bold size={11}>
        {l.plug}
      </Tx>
      <line x1={200} x2={200} y1={74} y2={132} className="stroke-k-equation" strokeWidth={4} />
      <Arr x1={110} y1={103} x2={194} y2={103} tone="work" w={3.4} />
      <Tx x={120} y={64} tone="work" bold>
        {l.push}
      </Tx>
      <Arr x1={306} y1={103} x2={352} y2={103} tone="mass" />
      <path d="M200,140v12M300,140v12M200,146H300" className="fill-none stroke-mute" strokeWidth={1.5} />
      <Tx x={250} y={164} tone="mute" size={11}>
        {l.dx}
      </Tx>
      <Tx x={235} y={190} tone="work" bold>
        {l.work}
      </Tx>
      <Tx x={235} y={210} bold>
        {l.carry}
      </Tx>
    </Svg>
  );
}

function SfeeCv(l: L) {
  return (
    <Svg w={580} h={240} label={l.inside}>
      <Tx x={290} y={50} tone="mute" size={11}>
        {l.cv}
      </Tx>
      <rect x={200} y={58} width={180} height={120} rx={8} className="fill-cool/10 stroke-ink" strokeWidth={2} strokeDasharray="7 5" />
      <Tx x={290} y={122} bold>
        {l.inside}
      </Tx>
      <path d="M16,84H200M16,106H200M380,134H564M380,156H564" className="fill-none stroke-ink" strokeWidth={2} />
      <Arr x1={40} y1={95} x2={194} y2={95} tone="mass" w={3} />
      <Tx x={16} y={72} a="start" tone="mass" bold>
        {l.inlet}
      </Tx>
      <Arr x1={386} y1={145} x2={540} y2={145} tone="mass" w={3} />
      <Tx x={564} y={180} a="end" tone="mass" bold>
        {l.exit}
      </Tx>
      <Arr x1={255} y1={228} x2={255} y2={184} tone="heat" w={3.4} />
      <Tx x={267} y={216} a="start" tone="heat" bold>
        {l.q}
      </Tx>
      <Arr x1={330} y1={40} x2={330} y2={8} tone="work" w={3.4} />
      <Tx x={342} y={24} a="start" tone="work" bold>
        {l.w}
      </Tx>
    </Svg>
  );
}

function MultiCv(l: L) {
  return (
    <Svg w={470} h={232} label={l.turbine}>
      <Tx x={225} y={26} tone="mute" size={11}>
        {l.cv}
      </Tx>
      <rect x={128} y={34} width={194} height={152} rx={8} className="fill-none stroke-mute" strokeWidth={2} strokeDasharray="7 5" />
      <path d="M150,82L300,50V170L150,138Z" className={box} strokeWidth={2} />
      <Tx x={228} y={114} bold>
        {l.turbine}
      </Tx>
      <Arr x1={40} y1={110} x2={146} y2={110} tone="mass" w={3} />
      <Tx x={40} y={98} a="start" tone="mass" bold>
        {l.s1}
      </Tx>
      <Arr x1={220} y1={156} x2={220} y2={220} tone="mass" w={3} />
      <Tx x={232} y={216} a="start" tone="mass" bold>
        {l.s2}
      </Tx>
      <Arr x1={304} y1={148} x2={420} y2={148} tone="mass" w={3} />
      <Tx x={372} y={168} tone="mass" bold>
        {l.s3}
      </Tx>
      <Arr x1={304} y1={78} x2={420} y2={78} tone="work" w={3.4} />
      <Tx x={372} y={66} tone="work" bold>
        {l.w}
      </Tx>
    </Svg>
  );
}

function PowerPlant(l: L) {
  return (
    <Svg w={480} h={288} label={[l.boiler, l.turbine, l.condenser, l.pump].join(" → ")}>
      {/* 배관 */}
      <path d="M100,90V70M172,215H100" className="fill-none stroke-cool" strokeWidth={2.6} />
      <Arr x1={100} y1={70} x2={298} y2={70} tone="mass" />
      <Arr x1={345} y1={106} x2={345} y2={188} tone="mass" />
      <Arr x1={290} y1={215} x2={210} y2={215} tone="mass" />
      <Arr x1={100} y1={215} x2={100} y2={182} tone="mass" />
      {/* 장치 */}
      <rect x={60} y={90} width={80} height={90} rx={4} className="fill-hot/15 stroke-ink" strokeWidth={2} />
      <Tx x={100} y={140} bold>
        {l.boiler}
      </Tx>
      <path d="M300,52L362,30V112L300,90Z" className={box} strokeWidth={2} />
      <Tx x={331} y={22} bold>
        {l.turbine}
      </Tx>
      <rect x={290} y={190} width={96} height={50} rx={4} className={box} strokeWidth={2} />
      <Tx x={338} y={219} bold>
        {l.condenser}
      </Tx>
      <circle cx={191} cy={215} r={19} className={box} strokeWidth={2} />
      <Tx x={191} y={188} bold>
        {l.pump}
      </Tx>
      {/* 에너지 출입 */}
      <Arr x1={8} y1={135} x2={56} y2={135} tone="heat" w={3.4} />
      <Tx x={32} y={122} tone="heat" bold>
        {l.qh}
      </Tx>
      <Arr x1={366} y1={70} x2={436} y2={70} tone="work" w={3.4} />
      <Tx x={402} y={58} tone="work" bold>
        {l.wt}
      </Tx>
      <Arr x1={338} y1={244} x2={338} y2={282} tone="heat" w={3.4} />
      <Tx x={350} y={274} a="start" tone="heat" bold>
        {l.ql}
      </Tx>
      <Arr x1={191} y1={282} x2={191} y2={238} tone="work" w={3.4} />
      <Tx x={203} y={274} a="start" tone="work" bold>
        {l.wp}
      </Tx>
    </Svg>
  );
}

function TankFill(l: L) {
  return (
    <Svg w={420} h={222} label={l.tank}>
      <path d="M20,30H400M20,50H200M216,50H400M200,50V112M216,50V112" className="fill-none stroke-ink" strokeWidth={2} />
      <Arr x1={30} y1={40} x2={130} y2={40} tone="mass" w={3} />
      <Tx x={270} y={20} tone="mass" bold>
        {l.line}
      </Tx>
      <path d="M196,66H220L196,88H220Z" className="fill-ink" />
      <Tx x={230} y={82} a="start" size={11}>
        {l.valve}
      </Tx>
      <rect x={120} y={112} width={180} height={96} rx={14} className={box} strokeWidth={2.5} />
      <Arr x1={208} y1={94} x2={208} y2={128} tone="mass" w={3} />
      <Tx x={210} y={158} bold size={13}>
        {l.tank}
      </Tx>
      <Tx x={210} y={182} tone="heat" bold>
        {l.result}
      </Tx>
    </Svg>
  );
}

const FIGURES: Record<Props["figure"], (l: L) => ReactNode> = {
  "system-types": SystemTypes,
  "split-properties": SplitProperties,
  "pv-cycle": PvCycle,
  "energy-forms": EnergyForms,
  "zeroth-law": ZerothLaw,
  "phase-check": PhaseCheck,
  "energy-balance": EnergyBalance,
  "work-forms": WorkForms,
  "heat-modes": HeatModes,
  "cv-cp": CvCp,
  "flow-work": FlowWork,
  "sfee-cv": SfeeCv,
  "multi-cv": MultiCv,
  "power-plant": PowerPlant,
  "tank-fill": TankFill,
};

/** 개념 도식: 모양은 여기서 그리고, 그림 속 글자는 YAML의 labels에서 받습니다. */
export default function Schematic({ figure, labels }: Props) {
  // 좁은 화면에서는 글자가 너무 작아지지 않게 가로로 밀어 봅니다
  return <div className="grid overflow-x-auto">{FIGURES[figure](labels)}</div>;
}
