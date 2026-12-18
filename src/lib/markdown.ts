// Markdown + 수식($...$, $$...$$) → HTML. 빌드 시 서버에서만 실행됩니다.
import katex from "katex";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm, { singleTilde: false }) // '1~3장'의 ~가 취소선이 되지 않도록
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex, { strict: "ignore" })
  .use(rehypeStringify);

/**
 * 한 줄에 `$$…$$`만 있으면 블록 수식으로 바꿉니다. remark-math는 `$$`가 따로 줄에 있어야
 * 블록으로 보므로, 그대로 두면 문장 속 인라인 수식이 되어 가운데 정렬·가로 스크롤이 안 됩니다.
 */
const displayLines = (s: string) => s.replace(/^([ \t]*)\$\$(?!\$)(.+?)\$\$[ \t]*$/gm, (_m, ind: string, body: string) => `${ind}$$\n${ind}${body}\n${ind}$$`);

/** 여러 문단의 Markdown 본문 */
export const md = (s: string): string => String(processor.processSync(displayLines(s)));

/** 한 줄짜리 YAML 문자열: 바깥 <p>를 벗겨 인라인으로 씁니다. */
export function mdInline(s: string): string {
  const html = md(s).trim();
  const m = /^<p>([\s\S]*)<\/p>$/.exec(html);
  return m && !m[1].includes("</p>") ? m[1] : html;
}

/** $ 없이 적은 TeX (eq, tex 필드) */
export const tex = (s: string, display = false): string =>
  katex.renderToString(s, { displayMode: display, throwOnError: false, strict: "ignore" });
