# 열유체공학 학습 사이트 (thermo-study)

열역학·유체역학·열전달 세 모듈을 같은 구조로 담는 학습 사이트입니다.
설계서는 [docs/architecture.md](docs/architecture.md), Claude Code 작업 규칙은 [CLAUDE.md](CLAUDE.md)에 있습니다.

## 실행

```powershell
npm install
npm run dev        # http://localhost:3000
npm run validate   # content/ 검사 (build 전에 자동 실행)
npm run build      # 정적 페이지 생성
```

정적 export(설계서 2절)는 `STATIC_EXPORT=1`을 주고 빌드하면 `out/`에 만들어집니다.

## 폴더

- `content/<module>/` : 콘텐츠(YAML·Markdown). 코드 없이 이 폴더만 고치면 됩니다.
  - `module.yaml`, `overview.md`, `notation.yaml`
  - `chNN/chapter.yaml`, `chNN/concepts.md` (`##` 제목 하나 = 섹션 하나)
  - `questions/chNN.yaml`, `cases/<id>.yaml`
- `src/app/` : 라우트, `src/components/` : 화면 부품, `src/lib/content/` : zod 스키마·로더·교차 검사
- `scripts/validate.ts` : 콘텐츠 검사
- `prototype/` : 처음 만든 단일 HTML 시제품(참고용)
- `sources/` : 숙제·시험 원본(저장소에 올리지 않음)

## 현재 상태

1단계(골격) 완료: 열역학 1~3장 콘텐츠, 모든 라우트. 유체역학·열전달은 모듈 정보만 있습니다.
테스트 기능(랜덤형·선택형·복합형)은 3단계에서 구현합니다.
