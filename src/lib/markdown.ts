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
  .use(rehypeKatex)
  .use(rehypeStringify);

/** 여러 문단의 Markdown 본문 */
export const md = (s: string): string => String(processor.processSync(s));

/** 한 줄짜리 YAML 문자열: 바깥 <p>를 벗겨 인라인으로 씁니다. */
export function mdInline(s: string): string {
  const html = md(s).trim();
  const m = /^<p>([\s\S]*)<\/p>$/.exec(html);
  return m && !m[1].includes("</p>") ? m[1] : html;
}

/** $ 없이 적은 TeX (eq, tex 필드) */
export const tex = (s: string, display = false): string =>
  katex.renderToString(s, { displayMode: display, throwOnError: false });
