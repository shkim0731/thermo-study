# 열유체공학 학습 사이트 (thermo-study)

열유체공학 학습 사이트입니다. 지금은 열역학 모듈(강의노트 TM.pdf 1~3장)만 들어 있습니다.
Next.js(App Router) + TypeScript로 만들었고, 수식은 KaTeX로 빌드할 때 서버에서 렌더링합니다.

## 실행

```powershell
npm install
npm run dev        # http://localhost:3000
npm run build      # 정적 페이지 생성 + 타입 검사
```

## 주소

- `/` : 과목 목록
- `/thermo` → `/thermo/ch1`로 이동
- `/thermo/ch1` ~ `/thermo/ch3` : 챕터 페이지(요약, 키워드 맵, 핵심 개념, 확인문제). `#quiz`를 붙이면 확인문제로 바로 갑니다.

## 폴더 구성

- `content/` : 콘텐츠 데이터
  - `types.ts` : 데이터 형식(Module, Chapter, Keyword, Question 등)
  - `thermo.ts` : 열역학 모듈 데이터(시제품의 `content.js`를 옮긴 것)
  - `index.ts` : 과목 등록(`modules` 배열)
  - `catalog.ts` : 상단 메뉴·첫 화면에 쓰는 과목 목록(준비 중 과목 포함)
- `app/` : 페이지(`[subject]/[chapter]`)와 전역 스타일 `globals.css`
- `components/` : 키워드 맵, 확인문제, 챕터 이동, 상단 바, 히어로 그림
- `lib/math.ts` : 문자열 안의 `\( \)`, `\[ \]` 수식을 KaTeX HTML로 변환
- `prototype/` : 처음 만든 단일 HTML 시제품(참고용)

## 표기 규칙

- 강의노트 표기를 따릅니다: I·i = 내부에너지, U = 속도.
- 수식 안의 `<` `>`는 `\lt` `\gt`, `·`은 `\cdot`, `℃`는 `^\circ\text{C}`로 씁니다.
- 수식이 들어간 문자열은 ``r`...` ``(String.raw)로 써서 백슬래시를 그대로 둡니다.

## 새 과목 추가하기

1. `content/fluid.ts`처럼 `Module` 형식으로 데이터를 만듭니다.
2. `content/index.ts`의 `modules`에 추가합니다.
3. `content/catalog.ts`에서 해당 과목의 `ready`를 `true`로 바꿉니다.

## 다음 단계

1. GitHub 저장소를 만들어 올립니다.
2. Vercel에 연결해 배포합니다.
3. 유체역학, 열전달 과목과 기능(진도 저장, 검색 등)을 확장합니다.
