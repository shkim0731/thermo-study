import type { VisualView } from "@/lib/view";
import Balance from "./Balance";
import Compressibility from "./Compressibility";
import FlowSteps from "./FlowSteps";
import PhaseDiagram from "./PhaseDiagram";
import PistonProcess from "./PistonProcess";
import Plot from "./Plot";
import PredictGate from "./PredictGate";
import PressureGauge from "./PressureGauge";
import PvWork from "./PvWork";
import Schematic from "./Schematic";
import SteadyFlow from "./SteadyFlow";

const html = (s: string) => ({ __html: s });

/** 시각화 하나: 제목 + 조작 그림 + 설명. 종류(kind)에 맞는 컴포넌트를 고릅니다. */
export default function Visual({ v }: { v: VisualView }) {
  const body = (
    <>
      {v.kind === "pressure" && <PressureGauge {...v} />}
      {v.kind === "phase" && <PhaseDiagram {...v} />}
      {v.kind === "piston" && <PistonProcess {...v} />}
      {v.kind === "pv-work" && <PvWork {...v} />}
      {v.kind === "steady-flow" && <SteadyFlow {...v} />}
      {v.kind === "compressibility" && <Compressibility {...v} />}
      {v.kind === "schematic" && <Schematic {...v} />}
      {v.kind === "flow" && <FlowSteps {...v} />}
      {v.kind === "balance" && <Balance {...v} />}
      {v.kind === "plot" && <Plot {...v} />}
      {v.caption && <figcaption className="prose text-[15px] text-mute [&>p]:my-1" dangerouslySetInnerHTML={html(v.caption)} />}
    </>
  );
  return (
    <figure id={`fig-${v.id}`} className="m-0 grid scroll-mt-20 gap-3 rounded-xl border border-line bg-page p-[clamp(12px,2vw,18px)]">
      <p className="m-0 font-bold">
        <span className="mr-1.5 text-hot" aria-hidden="true">
          ◆
        </span>
        <span dangerouslySetInnerHTML={html(v.title)} />
      </p>
      {v.predict ? <PredictGate predict={v.predict}>{body}</PredictGate> : body}
    </figure>
  );

}
