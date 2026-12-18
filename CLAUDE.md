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
- 열전달 기호를 임의로 정하지 않는다(강의노트 확인 전 미확정). 유체역학 기호는 `content/fluid/notation.yaml`(강의노트 기준)을 따른다.
- 여러 모듈을 잇는 문제를 만들지 않는다(복합형도 모듈 안에서만).

## 챕터·표기
- 챕터 = 교재 장 번호. 폴더·URL은 두 자리 `ch04`. 열역학은 1·2로 나누지 않는다.
- 교재 이름은 화면에 표기하지 않는다(내부 참고용). 열역학 Borgnakke·Sonntag 10판(1~10장), 유체역학 Munson 9판(1~9장), 열전달 Incropera 8판(1~12장, 5장은 집중용량법만).
- 열역학 표기(강의노트): I·i = (비)내부에너지, H·h = (비)엔탈피, U = 속도. 모듈별 기호표는 `content/<module>/notation.yaml`.
- 유체역학 표기(강의노트): 속도 U(성분 u·v·w, 국소 분포 u(y)), 압력은 대문자 P, 항력·양력 F_D·F_L(D·L은 지름·길이), 평균 속도 U_ave, 자유흐름 U_∞, 손실수두 h_L. 큰 그림: F = ma → N–S 방정식 → 속도장 → 관내 압력손실 / 관외 항력·양력. 장 연결은 "ma = ΣF = F_P + F_μ + F_g에서 어떤 항을 살리고 버렸는가".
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
- 키워드: `id, term, en, kind(concept|law|equation|condition|application), desc, eq?, image?`. `desc`는 개괄식 목록(짧은 구절 2~4줄, 문장 금지). 한 줄이면 문자열도 가능.
  - `image`: `chNN/img/` 안의 파일 이름. `npm run images`(dev·build 전에 자동)가 `public/img/<module>/chNN/`로 복사한다(`public/img`는 gitignore).
  - `sections?`: 관련 섹션(concepts.md `##` 제목). 없으면 제목→본문 순으로 용어를 찾아 자동 연결. 관련 문제는 문항 `keywords` 태그로 자동 연결.
- 맵(계층형 마인드맵): `nodes[{k, row, col, note?}]` — `row` 0이 맨 위(상위 개념), `col`은 왼쪽부터 칸(0~4 권장, 1.5처럼 칸 사이 가능), `note`는 상자에 적는 짧은 식·말. `edges[[상위, 하위, label, 'condition'?]]`는 위 → 아래(또는 같은 row의 옆 칸) 방향. 좌표 계산은 `src/lib/mapLayout.ts`, 틀은 `MapDiagram.tsx`(학습 맵·빈칸 맵 공용).
- 과목 흐름 `module.yaml › flow`: `headline, tagline, given/want/waste{label,note}, system, sink, stages[{id,title,question,part(system|balance|limit|cycle),chapters}], roles[{chapter,question,takes,gives}], legend[{mark,label,note}]`. 그림은 `CourseFlow.tsx` 하나가 모듈 홈(크게)·모든 장 페이지 위(작게, 이 장의 단계만 진하게)에 그린다. 범위의 모든 장이 stages와 roles에 있어야 한다(검증). 그림 모양은 두 가지: 열역학형(`given/want/waste/system/sink` + 단계 `part`)과 사슬형(`chain{nodes[{id,label,note}], ends[…]}` + 단계 `on`(켤 상자 id), 유체역학). 그림 색 규칙: 열 = 주황, 일 = 보라, 유체 흐름 = 파랑, 드나드는 경계 = 점선.
- 예측 질문 `visuals[].predict{q, options(2~4), answer(0부터), explain}`: 그림을 가린 채 먼저 묻고, 고르면 그림이 열려 직접 확인한 뒤 풀이를 연다(`PredictGate.tsx`, 점수 없음). 조작할 수 있는 그림에만 넣는다. 키워드 `role`: 과목 흐름에서의 역할 한 구절(뜻풀이 아님).
- 그림 부품과 규칙 상수는 `src/components/visual/kit.tsx`(`Arr, Tx, Svg, Reservoir, StateDot, CurDot, BOX, DASH…`). 유체역학용 부품: `Wall`(빗금 벽), `Stream`(유선), `Profile`(속도 분포), `FreeSurface`, `LIQUID`; 색은 속도·흐름 = 파랑, 힘 = 보라, 압력 = 주황. 유체역학 도식은 `SchematicFluidA.tsx`(1~5장)·`SchematicFluidB.tsx`(6~9장). 새 그림은 이 부품으로만 그린다: 과정선 = hot, 포화선·임계점 = k-equation, 단열선 = ink, 기준선 = mute 점선, 선 굵기 2 / 화살표 2.6·3.4, 글자 12·13·11px.
- 소챕터: `concepts.md`의 `##` 섹션 하나가 한 페이지(`/[module]/chNN/s3`). 섹션마다 그림(visual)이 하나 이상 있어야 하고 본문은 빈 줄 제외 30줄 이하(검증에서 확인). 챕터 차례는 개요·키워드 맵 → 섹션들 → 공식 모음(`formulas`) → 예제(`examples`) → 개념 문제(`quiz`). 목록은 `src/lib/chapterNav.ts`, 틀은 `ChapterShell.tsx`.
- 본문 문체: `concepts.md`와 키워드 `desc`는 개괄식(굵은 머리말 불릿·하위 불릿·표·블록 수식). `lead`·`summary`·예제 풀이·문항 해설은 문장.
- 시각화 `visuals[{id, kind, title, section?, caption?, …}]`: kind = `pressure`(절대·게이지압·액주계) · `phase`(P-T 상평형도) · `piston`(피스톤-실린더 + T-v/P-v 선도, 상태점·멈춤쇠) · `pv-work`(P-V 면적=일, 경로 비교) · `steady-flow`(정상유동 장치 에너지 수지) · `compressibility`(Z–Pr 선도) · `schematic`(개념 도식: `figure` + 그림 속 글자 `labels`, 필요한 키는 schema.ts `SCHEMATIC_LABELS`) · `flow`(순서도 `steps`) · `balance`(검사체적 수지 슬라이더) · `plot`(함수 그래프: mathjs 식 `curves`, 슬라이더 `param`, 읽기 값 `readouts`. 값은 서버에서 미리 계산). schematic·flow·balance·plot은 본문 위에, 나머지는 본문 아래에 놓인다. `section`(concepts.md `##` 제목)을 주면 그 소챕터 페이지에, 없으면 챕터 개요의 '그래프로 보기'에 놓인다. 그리는 방법은 `src/components/visual/`, 상태값·설명은 YAML에.
  - 물성 숫자표는 `content/<module>/data/<이름>.yaml`(`title, source, columns, rows`). phase·piston이 `table`로 참조한다(예: `water-sat`: T, P, vf, vg).
  - 그래프는 강의노트 그림을 옮기지 않고 이 컴포넌트로 새로 그린다.
- 한 줄에 `$…$`만 있으면 블록 수식으로 렌더링된다(`src/lib/markdown.ts`).
- 챕터 선택 블록: `objectives, formulas[{name, tex, when}], derivations[{id, title, steps}], examples[{id, source, question, solution, answer}]`. 없는 블록은 화면에서 숨김.
- 문항 공통: `id(모듈-챕터-유형-번호), type(ox|mc|derive|calc|case), chapters, difficulty(1~3), keywords, source, inChapter, q, explain`. `blank`는 저장하지 않고 맵에서 생성.
- ox: `answer: true|false` / mc: `options` 4개, `answer` 0부터 / calc: `params, answer(mathjs 식 또는 숫자), unit, tol` / derive: `derivation, mode(order|fill|assume), step?(fill에서 가릴 단계), distractors?`.
  - calc·case의 `q`·`explain`에서 `{변수}`는 매개변수 값, `{answer}`는 정답으로 바뀐다. **수식(`$…@AGENTS.md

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
- 교재: 열역학 Borgnakke·Sonntag 10판(1~10장), 유체역학 Munson 9판(1~9장), 열전달 Incropera 8판(1~12장, 5장은 집중용량법만).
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
- 키워드: `id, term, en, kind(concept|law|equation|condition|application), desc, eq?, image?`. `desc`는 개괄식 목록(짧은 구절 2~4줄, 문장 금지). 한 줄이면 문자열도 가능.
  - `image`: `chNN/img/` 안의 파일 이름. `npm run images`(dev·build 전에 자동)가 `public/img/<module>/chNN/`로 복사한다(`public/img`는 gitignore).
  - `sections?`: 관련 섹션(concepts.md `##` 제목). 없으면 제목→본문 순으로 용어를 찾아 자동 연결. 관련 문제는 문항 `keywords` 태그로 자동 연결.
- 맵(계층형 마인드맵): `nodes[{k, row, col, note?}]` — `row` 0이 맨 위(상위 개념), `col`은 왼쪽부터 칸(0~4 권장, 1.5처럼 칸 사이 가능), `note`는 상자에 적는 짧은 식·말. `edges[[상위, 하위, label, 'condition'?]]`는 위 → 아래(또는 같은 row의 옆 칸) 방향. 좌표 계산은 `src/lib/mapLayout.ts`, 틀은 `MapDiagram.tsx`(학습 맵·빈칸 맵 공용).
- 소챕터: `concepts.md`의 `##` 섹션 하나가 한 페이지(`/[module]/chNN/s3`). 섹션마다 그림(visual)이 하나 이상 있어야 하고 본문은 빈 줄 제외 30줄 이하(검증에서 확인). 챕터 차례는 개요·키워드 맵 → 섹션들 → 공식 모음(`formulas`) → 예제(`examples`) → 개념 문제(`quiz`). 목록은 `src/lib/chapterNav.ts`, 틀은 `ChapterShell.tsx`.
- 본문 문체: `concepts.md`와 키워드 `desc`는 개괄식(굵은 머리말 불릿·하위 불릿·표·블록 수식). `lead`·`summary`·예제 풀이·문항 해설은 문장.
- 챕터 선택 블록: `objectives, formulas[{name, tex, when}], derivations[{id, title, steps}], examples[{id, source, question, solution, answer}]`. 없는 블록은 화면에서 숨김.
- 문항 공통: `id(모듈-챕터-유형-번호), type(ox|mc|derive|calc|case), chapters, difficulty(1~3), keywords, source, inChapter, q, explain`. `blank`는 저장하지 않고 맵에서 생성.
) 밖에만** 쓴다(검증에서 확인).
  - assume 모드는 label에 '가정'이 들어간 단계가 있어야 하고, 오답 선지가 모자라면 같은 모듈의 다른 유도에서 채운다.
  - case 단계 `key`는 식에서 변수로 쓰므로 영문 소문자·숫자만. 앞 단계의 매개변수·답을 이어 쓸 수 있다.

## 테스트 (`src/lib/quiz/`)
- `bank.ts`(서버): 문제은행 빌드. calc·case는 매개변수 조합(최대 24개)을 미리 뽑아 정답까지 계산해 둔다 → 브라우저에 mathjs 없음.
- `instance.ts`·`select.ts`·`rng.ts`(브라우저): 출제 인스턴스(선지 섞기·변형·빈칸)·채점·조건. 선택형은 주소의 `seed`로 같은 세트를 재현.
- blank(키워드맵 빈칸)는 저장하지 않고 챕터 맵에서 노드 2~4개를 가려 만든다. 난이도는 1로 본다.
- 결과는 문항별 정답 여부·정답·해설만. 점수·정답률 합계를 만들지 않는다.

## 참조 자료 (`sources/`, 비공개·gitignore)
- `sources/<module>/lecture/*.pdf`: 강의노트(영문, 장별). `sources/<module>/*.pdf`: 한글 수험서형 자료(스캔본) — 한글 문제 문체 참조용.
- 강의노트는 **참조만** 한다. 오탈자가 많으므로 그대로 옮기지 말고 교재·물리적으로 맞는지 확인해 다시 쓴다. 문장·문제·그림을 복사하지 않는다.
- 그래프·도식은 PDF 그림을 가져오지 않고 사이트 스타일에 맞는 SVG로 새로 그린다.
- 토큰 절약: 먼저 `sources/_index.md`(장별 쪽 색인)와 `sources/_text/`(추출 텍스트)를 보고, 수식·그림이 필요한 쪽만 PDF로 확인한다. 색인 갱신: `node scripts/index-sources.mjs`.

## 스타일 (Tailwind CSS v4)
- `@tailwindcss/turbopack` 로더(next.config.mjs). PostCSS 설정은 쓰지 않는다.
- 색·글꼴 토큰은 `src/app/globals.css`의 `@theme`에만 정의한다(`bg-page`, `text-ink`, `text-mute`, `border-line`, `bg-soft`, `text-hot`, `stroke-k-law` 등). 색은 `light-dark()`라서 `dark:` 변형이 거의 필요 없다.
- 여러 화면에서 반복되는 클래스 묶음은 `src/lib/ui.ts`에 둔다. 클래스 이름은 완성된 문자열로 쓴다(문자열 조합 금지).
- Markdown·YAML에서 만든 HTML은 클래스를 붙일 수 없으므로 감싸는 요소에 `prose`를 주고, 그 안의 요소 스타일만 globals.css `@layer components`에 둔다.
- 활성 링크는 `aria-current="page"`를 붙이고 `aria-[current=page]:` 변형으로 꾸민다.

## 라우트 (설계서 3절)
`/`, `/notation`, `/[module]`, `/[module]/chNN`(개요), `/[module]/chNN/[sub]`(소챕터), `/[module]/formulas`, `/[module]/glossary`, `/[module]/test`, `/[module]/test/random`, `/[module]/test/custom?ch=4,5&type=mc,calc&n=10`, `/[module]/test/case/[id]`.

## 명령
- 개발 서버는 요청마다 content/를 다시 읽으므로 YAML·MD 수정은 새로고침으로 반영된다(오류는 화면에 목록으로 뜸).
- `npm run dev` / `npm run build`(빌드 전에 validate 자동 실행) / `npm run validate`.
- 이 PC에서는 Node·Git이 PATH에 없을 수 있다: `C:\Program Files\nodejs`, `C:\Program Files\Git\cmd`.

## 진행 단계 (설계서 11절)
1 골격 → 2 학습 페이지 → 3 테스트(ox·mc·blank → calc·derive·case) → 4 배포 → 5 콘텐츠 확장 → 6 추후. 각 단계가 끝나면 멈추고 보고한다.
