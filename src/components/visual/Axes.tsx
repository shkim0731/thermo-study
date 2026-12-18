import { rich } from "./rich";
import { type Scale, tickLabel, ticks } from "@/lib/plot";

/** 좌표축·격자·눈금 글자. x·y 스케일의 화면 영역이 그림 틀이 됩니다. */
export default function Axes({ x, y, xLabel, yLabel, xTicks, yTicks }: { x: Scale; y: Scale; xLabel: string; yLabel: string; xTicks?: number[]; yTicks?: number[] }) {
  const [x0, x1] = x.r;
  const [y0, y1] = y.r; // y0: 아래, y1: 위
  const xt = xTicks ?? ticks(x);
  const yt = yTicks ?? ticks(y);
  return (
    <g className="text-[11px]">
      {xt.map((t) => (
        <g key={`x${t}`}>
          <line x1={x(t)} x2={x(t)} y1={y0} y2={y1} className="stroke-line" />
          <text x={x(t)} y={y0 + 15} textAnchor="middle" className="fill-mute">
            {tickLabel(t, x.log)}
          </text>
        </g>
      ))}
      {yt.map((t) => (
        <g key={`y${t}`}>
          <line x1={x0} x2={x1} y1={y(t)} y2={y(t)} className="stroke-line" />
          <text x={x0 - 6} y={y(t) + 4} textAnchor="end" className="fill-mute">
            {tickLabel(t, y.log)}
          </text>
        </g>
      ))}
      <path d={`M${x0},${y1}V${y0}H${x1}`} className="fill-none stroke-mute" />
      <text x={(x0 + x1) / 2} y={y0 + 32} textAnchor="middle" className="fill-ink text-[12px] font-medium">
        {rich(xLabel, 12)}
      </text>
      <text x={x0 - 44} y={(y0 + y1) / 2} textAnchor="middle" transform={`rotate(-90 ${x0 - 44} ${(y0 + y1) / 2})`} className="fill-ink text-[12px] font-medium">
        {rich(yLabel, 12)}
      </text>
    </g>
  );
}
