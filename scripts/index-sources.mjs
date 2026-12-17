// sources/ 의 강의자료 PDF에서 텍스트를 뽑아 장별 쪽 색인(sources/_index.md)을 만듭니다.
// 작성 중 참조용: 필요한 장·쪽만 골라 읽어 토큰을 아끼기 위한 것입니다. 결과물은 sources/ 안에만 둡니다(비공개).
// 실행: node scripts/index-sources.mjs   (Git Bash의 pdftotext 필요: C:\Program Files\Git\ucrt64\bin)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "sources");
const textDir = path.join(root, "_text");
fs.mkdirSync(textDir, { recursive: true });

const pdftotext = "C:/Program Files/Git/ucrt64/bin/pdftotext.exe";
if (!fs.existsSync(pdftotext)) throw new Error(`pdftotext를 찾을 수 없습니다: ${pdftotext}`);

const pdfs = [];
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith("_")) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.pdf$/i.test(e.name)) pdfs.push(p);
  }
};
walk(root);

const chapterOf = (name) => Number(/Chap\s*(\d+)/i.exec(name)?.[1] ?? NaN);
const out = ["# 강의자료 쪽 색인 (자동 생성, 비공개)", "", "수식은 텍스트로 뽑히지 않으므로 해당 쪽을 PDF로 확인합니다. 강의자료에는 오탈자가 있으니 참조만 합니다.", ""];

for (const pdf of pdfs.sort()) {
  const rel = path.relative(root, pdf).replaceAll("\\", "/");
  const txt = path.join(textDir, rel.replaceAll("/", "__").replace(/\.pdf$/i, ".txt"));
  execFileSync(pdftotext, ["-layout", pdf, txt]);
  const pages = fs.readFileSync(txt, "utf8").split("\f").filter((p, i, a) => i < a.length - 1 || p.trim());
  const chars = pages.reduce((n, p) => n + p.replace(/\s/g, "").length, 0);
  const ch = chapterOf(rel);
  out.push(`## ${rel}`, "", `${pages.length}쪽${Number.isNaN(ch) ? "" : ` · ${ch}장`}${chars < pages.length * 20 ? " · **스캔본(텍스트 없음)**: 필요한 쪽만 화면으로 확인" : ""}`, "");
  if (chars < pages.length * 20) continue;
  pages.forEach((p, i) => {
    const heads = p
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => /^(�|Practice|Example|Q\.)/.test(l))
      .map((l) => l.replace(/^�\s*/, "").replace(/\s{2,}.*/, "").slice(0, 80))
      .filter(Boolean);
    if (heads.length) out.push(`- p${i + 1}: ${[...new Set(heads)].join(" / ")}`);
  });
  out.push("");
}

fs.writeFileSync(path.join(root, "_index.md"), out.join("\n"));
console.log(`PDF ${pdfs.length}개 → sources/_index.md`);
