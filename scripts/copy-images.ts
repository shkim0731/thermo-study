// content/<모듈>/chNN/img/ 의 도식 파일을 public/img/<모듈>/chNN/ 으로 복사합니다.
// 콘텐츠 폴더만 고치면 되도록 dev·build 전에 자동으로 실행됩니다(public/img는 저장소에 올리지 않음).
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const src = path.join(root, "content");
const out = path.join(root, "public", "img");

fs.rmSync(out, { recursive: true, force: true });
let n = 0;
for (const m of fs.readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const ch of fs.readdirSync(path.join(src, m.name)).filter((d) => /^ch\d{2}$/.test(d))) {
    const img = path.join(src, m.name, ch, "img");
    if (!fs.existsSync(img)) continue;
    const dest = path.join(out, m.name, ch);
    fs.mkdirSync(dest, { recursive: true });
    for (const f of fs.readdirSync(img)) {
      fs.copyFileSync(path.join(img, f), path.join(dest, f));
      n++;
    }
  }
}
console.log(`도식 이미지 ${n}개 복사`);
