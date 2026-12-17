// npm run validate — content/ 의 모든 YAML·Markdown을 스키마와 교차 검사로 확인합니다.
import { loadAll } from "../src/lib/content/load";

const { modules, problems } = loadAll();

for (const m of modules) {
  const written = m.chapterData.map((c) => c.no);
  const qs = m.chapterData.reduce((n, c) => n + c.questions.length, 0);
  console.log(
    `${m.id.padEnd(7)} 범위 ${m.chapters.length}개 장 · 작성 ${written.length}개 장${written.length ? ` (${written.join(", ")})` : ""} · 문항 ${qs}개 · 복합형 ${m.cases.length}개`,
  );
}

if (problems.length) {
  console.error(`\n콘텐츠 오류 ${problems.length}건:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("\n콘텐츠 검사 통과");
