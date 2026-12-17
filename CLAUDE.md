@AGENTS.md

# 열유체공학 학습사이트 — Claude Code 규칙

설계서 원문: `docs/architecture.md` (작업 인계: `docs/HANDOFF.md`). 아래는 요점이며, 충돌하면 설계서가 우선합니다.

## 무엇을 만드는가
- 열역학(thermo)·유체역학(fluid)·열전달(heat) 세 모듈이 **같은 페이지 틀과 같은 데이터 스키마**를 쓰는 학습사이트.
- 모듈 → 챕터 → [학습 | 테스트]. 새 과목은 `content/` 아래 폴더 하나만 추가하면 메뉴·라우트에 자동 반영.
- 1단계는 로그인·DB 없는 정적 사이트(Next.js App Router + TypeScript, Vercel). `output: 'export'`가 가능한 상태를 유지한다(동적 서버 함수 쓰지 않기).

## 금지사항
- 로그인·DB를 만들지 않는다(추후 Supabase, 구조만 열어 둠).
- 정답률·점수·통계 화면이나 집계를 만들지 않는다. 문항별 정답과 해설만 보여 준다.
- '자주 하는 실수' 같은 항목을 두지 않는다.
- 학습 내용·문제를 코드(TS/TSX)에 넣지 않는다. 콘텐츠는 `content/`의 YAML·Markdown으로만.
- 유체역학·열전달 기호를 임의로 정하지 않는다(강의노트 확인 전 미확정).
- 여러 모듈을 잇는 문제를 만들지 않는다(복합형도 모듈 안에서만).

## 챕터·표기
- 챕터 = 교재 장 번호. 폴더·URL은 두 자리 `ch04`. 열역학은 1·2로 나누지 않는다.
- 교재: 열역학 Borgnakke·Sonntag 10판(1~10, 12, 14장), 유체역학 Munson 9판(1~9장), 열전달 Incropera 8판(1~12장, 5장은 집중용량법만).
- 열역학 표기(강의노트): I·i = (비)내부에너지, H·h = (비)엔탈피, U = 속도. 모듈별 기호표는 `content/<module>/notation.yaml`.
- 수식: 본문·YAML 모두 `$...$`(인라인), `$$...$$`(블록). YAML에서는 작은따옴표로 감싸 백슬래시를 그대로 쓴다. `eq`·`tex` 필드는 `$` 없이 TeX만.

## 폴더 구조
```
content/<module>/          콘텐츠(코드 없음, 교수·조교 편집)
  module.yaml              id, title, en, textbook, order, chapters(공개 범위 장 번호), overview?, map?
  overview.md              모듈 전체 요약(선택)
  notation.yaml            기호표(선택)
  chNN/chapter.yaml        챕터 데이터
  chNN/concepts.md         핵심 개념 본문, `##` 제목 하나 = 섹션 하나
  questions/chNN.yaml      문제 배열
  cases/<id>.yaml          복합형 문제
sources/                   숙제·시험 원본(비공개, .gitignore)
src/app/                   라우트
src/components/            KeywordMap, QuestionCard 등
src/lib/content/           zod 스키마(schema.ts) + 로더(load.ts) + 교차 검사(check.ts)
src/lib/quiz/              출제·채점·빈칸 생성(3단계)
scripts/validate.ts        `npm run validate`
```

## 스키마 요점 (`src/lib/content/schema.ts`가 기준)
- id는 영문 소문자·숫자·하이픈. 키워드 id는 모듈 안에서 유일.
- 키워드: `id, term, en, kind(concept|law|equation|condition|application), desc, eq?, image?`.
- 맵: `nodes[{k, x?, y?}]`(좌표 0~1, 없으면 자동 배치), `edges[[from, to, label, 'condition'?]]`.
- 챕터 선택 블록: `objectives, formulas[{name, tex, when}], derivations[{id, title, steps}], examples[{id, source, question, solution, answer}]`. 없는 블록은 화면에서 숨김.
- 문항 공통: `id(모듈-챕터-유형-번호), type(ox|mc|derive|calc|case), chapters, difficulty(1~3), keywords, source, inChapter, q, explain`. `blank`는 저장하지 않고 맵에서 생성.
  - ox: `answer: true|false` / mc: `options` 4개, `answer` 0부터 / calc: `params, answer(mathjs 식 또는 숫자), unit, tol` / derive: `derivation, mode(order|fill|assume)`.

## 라우트 (설계서 3절)
`/`, `/notation`, `/[module]`, `/[module]/chNN`, `/[module]/formulas`, `/[module]/glossary`, `/[module]/test`, `/[module]/test/random`, `/[module]/test/custom?ch=4,5&type=mc,calc&n=10`, `/[module]/test/case/[id]`.

## 명령
- `npm run dev` / `npm run build`(빌드 전에 validate 자동 실행) / `npm run validate`.
- 이 PC에서는 Node·Git이 PATH에 없을 수 있다: `C:\Program Files\nodejs`, `C:\Program Files\Git\cmd`.

## 진행 단계 (설계서 11절)
1 골격 → 2 학습 페이지 → 3 테스트(ox·mc·blank → calc·derive·case) → 4 배포 → 5 콘텐츠 확장 → 6 추후. 각 단계가 끝나면 멈추고 보고한다.
