# Claude Code 작업 인계 (2026-12-17)

교수님 프로젝트에서 세 모듈(열역학·유체역학·열전달) 공통 아키텍처 설계서를 만들었습니다.
- 설계서: docs/architecture.md (원본 Claude Doc: https://claude.ai/artifact/LeqcgxhBHo1VoCsLWKDX8p)
- 이 저장소에는 이미 Next.js 골격(app/, components/, lib/, content/thermo.ts·types.ts·catalog.ts)이 있습니다. 처음부터 다시 만들지 말고, 설계서에 맞게 옮기고 넓히는 방향으로 진행해 주세요.

## 지금 할 일 (설계서 11절 1단계에 해당)
1. docs/architecture.md 를 끝까지 읽고, 현재 코드와 다른 점을 짧게 정리해 보고한다.
2. 설계서 요점을 AGENTS.md(또는 CLAUDE.md)에 반영한다: 폴더 구조, 스키마, 금지사항.
3. 콘텐츠를 코드에서 분리한다.
   - 9절 폴더 구조: content/thermo/, content/fluid/, content/heat/ (module.yaml, chNN/chapter.yaml, chNN/concepts.md, questions/chNN.yaml, notation.yaml).
   - 지금의 content/thermo.ts(열역학 1~3장) 데이터를 6·7절 스키마의 YAML/MD로 변환한다. 변환 후 화면이 이전과 같게 나오는지 확인한다.
   - 유체역학·열전달은 module.yaml 만 넣어 메뉴에 보이게 한다 (챕터 목록은 설계서 1절 범위).
   - 6·7절 스키마를 zod 로 정의하고 `npm run validate` 를 만든다.
4. 3절의 라우트를 갖춘다 (없는 페이지는 빈 페이지라도). 테스트 기능 구현은 다음 단계.
5. `npm run dev` 로 확인할 수 있게 한 뒤, 2단계로 넘어가기 전에 멈추고 결과를 보고한다.

## 지켜야 할 것
- 로그인·DB 만들지 않음. 정답률·점수 통계 화면 만들지 않음. '자주 하는 실수' 항목 없음.
- 챕터 = 교재 장 번호 (ch01 형식). 열역학은 1·2로 나누지 않음.
- 콘텐츠는 content/ 의 YAML·Markdown 으로만, 코드와 분리.
- 열역학 표기: I·i = 내부에너지, U = 속도 (강의노트 기준). 유체·열전달 기호는 미확정이므로 임의로 정하지 않음.
