import type { VisualView } from "@/lib/view";

type Props = Extract<VisualView, { kind: "flow" }>;

const html = (s: string) => ({ __html: s });

/** 순서도: 단계 상자를 화살표로 잇습니다. 좁은 화면에서는 줄바꿈됩니다. */
export default function FlowSteps({ steps }: Props) {
  return (
    <ol className="m-0 flex list-none flex-wrap items-stretch gap-x-1.5 gap-y-2 p-0">
      {steps.map((s, k) => (
        <li key={k} className="flex min-w-[120px] flex-1 items-stretch gap-1.5">
          <div className="flex-1 rounded-lg border border-line bg-soft px-3 py-2">
            <p className="m-0 text-[15px] font-bold">
              <span className="mr-1.5 text-hot">{k + 1}</span>
              <span dangerouslySetInnerHTML={html(s.title)} />
            </p>
            {/* text는 Markdown이라 목록(<ul>)이 될 수 있어 <p> 대신 <div>로 감쌉니다 */}
            {s.text && <div className="m-0 mt-0.5 text-[13px] text-mute" dangerouslySetInnerHTML={html(s.text)} />}
          </div>
          {k < steps.length - 1 && (
            <span className="self-center text-mute" aria-hidden="true">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
