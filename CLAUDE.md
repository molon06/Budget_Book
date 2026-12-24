# 가계부 (Budget_Book)

개인용 가계부 웹앱(PWA). GitHub Pages(`https://molon06.github.io/Budget_Book/`)로 배포하고, 아이폰·갤럭시 홈 화면에 추가해서 앱처럼 쓴다. 서버·가입·광고 없음. 기록은 각자 기기의 IndexedDB에만 저장된다. 만든 사람 본인과 친구 몇 명이 실제로 쓰는 중이다.

자세한 개발 이력과 결정 이유는 `docs/HISTORY.md`, 다음 작업 후보는 `docs/BACKLOG.md`에 있다. 작업 범위를 정할 때 두 파일을 먼저 읽는다.

## 작업 규칙 (꼭 지킬 것)

- **수정 요청을 받으면 바로 만들지 않는다.** 요청한 수정과 Claude가 제안하는 수정을 정리해서 이번 버전에 넣을 내용을 사용자와 확정한 다음에 작업한다. 버전 번호가 너무 빨리 커지는 것과 토큰 낭비를 피하려는 규칙이다.
- 답변은 한국어로, 이유와 근거를 포함한다. 긴 답변 끝에는 빠짐없는 핵심 요약을 붙인다. 아부·과한 칭찬 금지. 계획이나 아이디어에 허점이 있으면 돌려 말하지 말고 지적한 뒤 수정 방향을 제시한다.
- 화면 디자인 판단이 필요하면 `apple-design` 스킬(Apple HIG 점검)을 쓴다.
- **이 저장소는 공개 저장소다.** 사용자의 실제 금액, 계좌 잔액, 소득, 가족 관련 금전 정보를 코드·문서·커밋 메시지·테스트 데이터에 넣지 않는다. 테스트 데이터는 지어낸 값(학식 9,500원 등)만 쓴다.

## 배포 절차

1. 바뀐 파일을 커밋해서 `main`에 올리면 GitHub Pages가 1~2분 뒤 반영한다.
2. **`sw.js` 맨 위 `CACHE` 이름의 숫자를 반드시 올린다** (현재 `gagyebu-v16`). 안 올리면 폰에 새 버전이 전혀 반영되지 않는다.
3. 폰에서는 앱을 열면 새 버전을 받고 "새 버전이 있어요 · 적용하기"가 뜬다(`watchUpdate`). 누르지 않아도 다음에 앱을 완전히 껐다 켜면 적용된다. v1.8.4 이하에서 올라올 때는 알림이 없어 껐다 켜기를 두 번 해야 한다.
4. **저장소 이름·경로를 바꾸지 않는다.** 주소가 바뀌면 모든 사용자의 앱이 새 앱으로 취급되어 기록을 옮겨야 한다.
5. 처음 열 때 기존 기록을 바꾸는 업데이트(마이그레이션)가 있으면, 올리기 전에 사용자에게 "친구들에게 백업 먼저 하라고 알릴 것"을 안내한다.

## 데이터 호환 (깨뜨리면 안 됨)

- IndexedDB 이름 `gagyebu`, 저장소 `records`(기록)와 `kv`(설정). 시작할 때 `navigator.storage.persist()` 요청.
- 기록: `{ id, type: 'expense'|'income'|'saving', date: 'YYYY-MM-DD', amount, categoryId, methodId, memo, createdAt }`. 저축 기록은 `dir: 'in'|'out'`이 있고 `methodId`는 `null`.
- 설정 `version: 2`. 카테고리 `{ id, type, name, icon, hidden?, special? }`. 저축 계좌는 `type: 'saving'`이고 `showTotal`(지금까지 넣은 돈 표시 여부), `base: { amount, until: 'YYYY-MM' }`(앱 쓰기 전에 넣은 돈)를 가질 수 있다.
- 백업 JSON `version: 2`. 불러오기는 **전체 교체**(합치기 아님).
- `migrateSaving()`: 예전 지출 탭 '저축' 카테고리 기록을 저축 탭 '이전 저축 기록' 계좌로 옮긴다. 여러 번 실행해도 결과가 같아야 한다(멱등). 새 마이그레이션도 같은 원칙을 지킨다.
- 친구들 기기에는 오래된 버전의 데이터가 남아 있을 수 있다. 새 필드는 없을 때의 기본값을 항상 처리한다.

## 파일 구조

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체. CSS와 JS가 한 파일 안에 있다 (약 1,400줄) |
| `tokens.css` | 색·글자 크기·간격 토큰, 밝은/어두운 모드 |
| `base.css` | 기본 스타일 (포커스 링, 동작 줄이기 등) |
| `manifest.webmanifest` | 홈 화면 앱 이름·아이콘 |
| `sw.js` | 오프라인 캐시 (캐시 먼저, 새 버전은 `CACHE` 숫자가 바뀔 때 한꺼번에 받음) |
| `icons/` | 파란 그라데이션 ₩ 아이콘 (180, 192, 512 maskable) |
| `fonts/` | Pretendard 가변 글꼴 (애플 기기가 아닌 곳에서만 쓰임, OFL) |

`index.html` 주요 함수: `defaultSettings`, `openDB`, `migrateSaving`, `ensureIcons`, `runRecurring`, `sums`, `accountTotal`, `render`, `recordForm`, `viewInput`, `openSheet`/`leavePage`(사람이 닫을 때, 변경 확인)/`closePage`(코드가 닫을 때), `keepFocus`, `editRecord`, `drillSheet`, `viewHistory`/`histBody`/`calendar`, `viewStats`, `viewSettings`/`listEditor`/`itemSheet`/`recurringSheet`/`totalSheet`, `exportBackup`/`importBackup`/`exportCSV`. DOM은 `h(tag, props, ...children)` 도우미로 만든다 (null 자식은 무시됨).

## 디자인 시스템

- 톤: 아이폰 건강 앱. 회색 바탕(`--color-paper`) 위 흰 타일, 큰 제목, 떠 있는 유리 탭 막대(입력·내역·통계·설정).
- 색: 포인트 파랑 한 가지를 채움·글자·연한 바탕 세 단계로(`--color-accent`, `--color-accent-text`, `--color-accent-soft`). 수입 초록, 저축 남색, 위험 빨강. 카테고리는 색이 아니라 **모양 아이콘**(24px 선 아이콘 30개)으로 구분.
- 글꼴: 시스템 글꼴 스택(-apple-system, SF Pro, Apple SD Gothic Neo) → Pretendard 대체.
- 글자 크기: **1rem = 본문 17px**. 아이폰의 글자 크기 설정(Dynamic Type)을 따라 커진다(`base.css`). 글자 크기를 px로 고정하지 않는다. 큰 글자에서는 `index.html` CSS의 `@container` 규칙이 가로 배치를 세로로 쌓는다.
- 시트는 한 번에 하나만 띄운다. 열린 채로 `openSheet`를 부르면 같은 시트 안에서 다음 화면으로 넘어가고 "‹ 앞 화면" 버튼이 생긴다. 입력이 있는 시트는 `openSheet`에 `dirty` 함수를 넘겨, 저장하지 않고 닫을 때 확인을 받는다.
- 보이스오버: `render`는 누른 버튼으로 포커스를 돌려준다. 화면 전체에 `aria-live`를 걸지 말고, 알릴 말은 `say()`로 짧게 알린다. 구역 제목은 제목 태그나 `role="heading"`으로 만든다.
- `:hover` 색은 `@media (hover: hover) and (pointer: fine)` 안에만 쓴다. 밖에 쓰면 아이폰에서 손을 떼도 색이 남는다. 터치 반응은 `:active`로.
- 대비 4.5:1 이상, 터치 영역 44pt 목표, `prefers-reduced-motion` 존중, 어두운 모드는 시스템 설정을 따름(앱 내 토글 없음).

## 테스트 방법

- `python3 -m http.server`로 띄우고 Playwright로 390×844(아이폰) 화면에서 확인. 밝은/어두운 모드 둘 다.
- 기능을 바꾸면 기존 흐름(입력 → 내역 → 통계 → 설정 → 백업·불러오기 → 반복 거래)이 그대로 되는지 회귀 확인.
- 마이그레이션은 옛 형식 백업으로 불러오기 테스트, 두 번 실행해도 같은지 확인.
- 콘솔 오류 0건 확인. 컴퓨터 테스트로 끝내지 말고, 사용자가 실제 아이폰에서 확인하도록 안내한다.
