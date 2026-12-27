---
title: GRAVIT
type: team            # team(팀 프로젝트) 또는 personal(개인 프로젝트)
order: 2
start: 2026-11-02           # 시작일 (홈 「최근 프로젝트」 정렬 기준)
summary: 팀 레포의 이슈·PR·회의·도움 요청을 3D 우주정거장 사무실로 보여 주는 팀 프로젝트용 LMS
period: 2026.11.02 – 11.12
team: 삼도류 · 4명
role: 프론트엔드 — 데이터 계층 · 진입 화면 · HUD
logo: /assets/images/projects/logos/gravit.svg
thumbnail: /assets/images/projects/gravit-cover.jpg
accent: "#7B6CF6"
blog_color: "#C93D82"   # Projects 목록 · Tech Blog 목록에서 쓰는 프로젝트 색
tint: "#EFEDFF"
stack: [React 19, TypeScript, Vite, Three.js (R3F), Zustand, Spring Boot 4.1, Java 21, MySQL 8.4, Flyway, SSE]
links:
  - label: 쇼케이스 사이트
    url: https://gravit-showcase.vercel.app/
    kind: live
  - label: GitHub 저장소
    url: https://github.com/SamdoRyu/GRAVIT
    kind: code
files:
  - label: 개인 발표 자료
    url: /assets/files/gravit-personal.pdf
  - label: 팀 발표 자료
    url: /assets/files/gravit-team.pdf
stack_flow:
  caption: 수강생 팀과 강사가 3D 우주정거장 화면에서 팀의 이슈 · PR · 회의를 보면, 서버가 GitHub 저장소를 읽어 와 정리하고 데이터베이스에 저장한다. 서비스는 배포하지 않고 로컬에서 실행한다.
  nodes:
    - kind: 사용자
      en: User
      user: true
      name: 수강생 팀 · 강사
      sub: GitHub 계정으로 로그인
    - kind: 화면
      en: Frontend
      icons: [react, typescript, threedotjs]
      name: React 19 · TypeScript · Vite
      sub: 3D 우주정거장 · 진입 화면 · HUD
      host: 로컬 실행
      mine: true
    - kind: 서버
      en: Backend
      icons: [springboot, openjdk]
      name: Spring Boot 4.1 · Java 21
      sub: GitHub 동기화 · 회의 · 도움 요청 · 회고
      host: 로컬 실행
    - kind: 데이터베이스
      en: Database
      icons: [mysql, docker]
      name: MySQL 8.4
      sub: Docker Compose로 실행
  links: [브라우저, "REST API · 실시간 알림(SSE)", "Spring Data JPA"]
  support:
    - icon: github
      name: GitHub App
      sub: 팀 저장소를 읽기 전용으로 동기화
    - icon: githubactions
      name: GitHub Actions
      sub: 프론트 · 백엔드 자동 검사
    - icon: flyway
      name: Flyway
      sub: DB 구조 변경 이력 관리
architecture:
  caption: 프론트는 3D 장면과 HUD, 데이터 계층으로 나누고, 서버는 GitHub를 읽기 전용으로 동기화한다. 서비스는 배포하지 않고 로컬에서 실행한다.
  repo: https://github.com/SamdoRyu/GRAVIT
  layers:
    - name: 사용자
      nodes:
        - label: 수강생 팀
          note: GitHub 로그인
        - label: 강사
          note: 요청함 · 컨벤션 관리
      link: 브라우저
    - name: 화면
      host: React 19 · TypeScript · Vite
      cols: 3
      nodes:
        - label: 3D 우주정거장
          note: Three.js(R3F) · 장면 · 배치
        - id: entry
          label: 진입 화면
          note: 로그인 · 사무실 고르기 · 열기
          mine: full
        - id: hud
          label: HUD
          note: 상단 바 · 관리 패널 · 대화상자
          mine: full
        - id: ds
          label: 데이터 계층
          note: DataSource · 타입 · Zustand store
          mine: full
        - id: ds
          label: mock / API 구현
          note: "?source=mock 이면 서버 없이 실행"
          mine: full
        - id: report
          label: 회고 리포트 · 오류 화면
          note: 작성 흐름 · 오류 4가지
          mine: full
      link: /api/** 요청 (Vite 프록시) · 실시간 알림은 SSE
    - name: 서버
      host: Spring Boot 4.1 · Java 21
      cols: 4
      nodes:
        - label: 인증 · 인가
          note: GitHub App OAuth · 세션 · CSRF
        - label: 사무실 · Snapshot
          note: 화면 데이터 조립
        - label: GitHub 동기화
          note: 5분 폴링 · 수동 동기화
        - label: 회의 · 안건
          note: 스탠드업
        - label: 도움 요청
          note: 질문 · 안건 연결
        - label: 회고 리포트
          note: 기술 결정 카드
        - label: 강사
          note: 요청함 · 컨벤션
        - label: PR 평가 · 작업 마감
          note: 익명 평가
      link: Spring Data JPA · Flyway · GitHub API
    - name: 데이터 · 외부
      cols: 2
      nodes:
        - label: MySQL 8.4
          note: Docker Compose · Flyway V1 ~ V8
        - label: GitHub
          note: GitHub App · 읽기 전용
    - name: 협업
      cols: 2
      nodes:
        - id: contract
          label: 공통 API 계약
          note: 계약 문서 · Java DTO · TS 타입 · 예시 JSON
          mine: part
        - label: GitHub Actions CI
          note: 프론트 · 백엔드 검사, 승인 1명
  mine:
    - id: ds
      title: 데이터 계층 (DataSource)
      did:
        - 화면과 서버 사이에 DataSource 창구를 두어 서버 없이 mock으로 먼저 개발
        - 서버가 생긴 뒤 같은 규칙으로 Spring API 연결, 화면 코드는 그대로
        - 초기 DataSource 핵심 메서드 **10개**
      prs: [75, 113, 161]
    - id: entry
      title: 진입 화면
      did:
        - GitHub 로그인, 사무실 고르기, 사무실 열기
        - 동기화 진행 상태와 마지막 성공 시각 표시
      prs: [161, 170, 95]
    - id: hud
      title: HUD
      did:
        - 상단 바에 저장소 이름을 보여 지금 어느 레포의 사무실인지 바로 알게 함
        - 관리 메뉴를 기록 · 강사 · 계정 세 묶음으로 정리
      prs: [266]
    - id: report
      title: 회고 리포트 · 오류 화면
      did:
        - 내보내기 한 번으로 목록 저장과 파일 다운로드가 같이 되는 회고 작성 흐름
        - 실패 범위에 맞춘 오류 화면 **4가지**
      prs: [343, 284]
    - id: contract
      title: 안건 철회 규칙
      part: true
      did:
        - 안건을 철회해도 도움 요청 카드가 남던 문제를 서버 상태 기준으로 고침
        - 프론트와 서버가 함께 따를 철회 규칙을 계약 문서로 정리
      prs: [323, 319]
fix_notes:
  - tab: 서버 연결
    before: 서버를 기다림
    after: 먼저 개발
    c: "#5b46c9"
    c2: "#8f7df0"
    bg: "#ebe6ff"
    q: 서버가 다 될 때까지
    mark: 화면은 기다려야 할까?
    chart: 화면이 서버를 직접 부른다면
    cols: [상황, 화면 개발]
    table:
      - {k: 서버가 아직 없음, v: 시작할 수 없음}
      - {k: 서버 응답이 바뀜, v: 화면마다 고침}
      - {k: 오류가 남, v: 화면마다 따로 처리}
    why: 화면과 서버를 4명이 동시에 시작했습니다. 서버를 기다리면 열흘 남짓한 기간의 앞부분을 그냥 보내게 됩니다.
    cause: 화면과 서버가 바로 붙는 구조
    cause_text: 화면이 서버 주소를 직접 알면, 서버가 없을 때는 아무것도 띄울 수 없습니다.
    fix: 둘 사이에 DataSource 창구 하나
    fix_text: 화면은 창구에만 데이터를 부탁합니다. 처음에는 창구 뒤에 연습용 데이터를 두고, 서버가 생긴 뒤 Spring API로 바꿨습니다.
    result: 서버가 없을 때 화면 개발
    result_text: 주소에 ?source=mock을 붙이면 지금도 서버 없이 같은 화면이 열립니다.
    options:
      - {name: 서버가 될 때까지 기다리기, note: 화면 작업이 뒤로 몰림}
      - {name: 화면마다 가짜 데이터 넣기, note: 나중에 화면을 하나씩 다시 고쳐야 함}
      - {name: 창구를 하나 두기, note: 창구 뒤만 바꾸면 됨, pick: true}
    scope: 핵심 기능 10개를 같은 규칙으로 두 번 만들고 테스트로 맞춤
    left: 서버 기능이 늘면 연습용 데이터도 함께 고쳐야 함
    mine: 설계 · 구현 · 테스트
    prs: [75, 113, 161]
  - tab: 안건 취소
    before: 회의 안건
    after: 원래 상태
    c: "#14715a"
    c2: "#4bb892"
    bg: "#daf2e7"
    q: 안건을 취소했는데
    mark: 왜 카드는 그대로일까?
    chart: 안건을 취소한 직후 화면
    cols: [보이는 것, 상태]
    table:
      - {k: 회의 안건, v: 사라짐, ok: true}
      - {k: 도움 요청 카드, v: 아직 「회의 안건」}
    why: 카드가 안건으로 남아 있으면 팀원은 이미 회의에서 다룬다고 생각합니다. 도움이 필요한 사람이 답을 못 받게 됩니다.
    cause: 취소한 답에 안건 정보만 있음
    cause_text: 안건을 취소하면 도움 요청도 함께 바뀌어야 합니다. 서버의 답에는 안건만 있어서 카드는 바뀐 줄 몰랐습니다.
    fix: 취소하면 사무실 데이터를 다시 읽기
    fix_text: 화면이 상태를 짐작하지 않고 서버가 되돌린 값을 그대로 보여 줍니다. 되돌리는 규칙은 계약 문서에 적어 서버 담당자와 맞췄습니다.
    result: 취소한 뒤 도움 요청 카드
    result_text: 취소하고 다시 올리기를 세 번 되풀이하는 테스트로 확인했습니다.
    options:
      - {name: 화면에서 상태 계산하기, note: 서버와 다르게 계산하면 또 어긋남}
      - {name: 서버 알림을 기다리기, note: 알림이 올 때까지 예전 상태가 보임}
      - {name: 바로 다시 읽기, note: 항상 서버와 같은 값, pick: true}
    scope: 테스트 4개와 브라우저 테스트 추가. 서버 쪽 복구는 팀원이 구현 (PR 320)
    left: 당시에는 연습용 데이터로만 확인. 실제 서버 화면은 확인하지 못함
    mine: 화면 수정 · 규칙 문서 · 테스트
    prs: [323, 319]
  - tab: 회고 저장
    before: 2번
    after: 1번
    c: "#b03a72"
    c2: "#e487b2"
    bg: "#fde4ef"
    q: 회고를 고쳐 썼는데
    mark: 저장을 잊으면 어떻게 될까?
    chart: 고친 회고를 파일로 받기까지
    rows:
      - {k: 예전, v: 버튼 2번, w: 100}
      - {k: 지금, v: 버튼 1번, w: 50}
    why: 회고는 프로젝트가 끝난 뒤 남는 기록입니다. 버튼 하나를 잊었다고 고친 내용이 빠지면 안 된다고 봤습니다.
    cause: 따로 있던 저장과 내보내기
    cause_text: 느낀 점을 고친 뒤 「저장」을 누르고, 파일은 「내보내기」로 따로 받아야 했습니다.
    fix: 내보내기가 저장까지
    fix_text: 저장 버튼을 없앴습니다. 내보내기를 누르면 목록에 먼저 저장하고 파일을 받습니다. 저장될 모습도 미리 보여 줍니다.
    result: 저장하고 파일로 받기까지 누르는 횟수
    result_text: 파일 받기만 실패하면 저장은 됐다고 따로 알려 줍니다.
    options:
      - {name: 저장하라고 알려 주기, note: 알림을 놓치면 똑같이 빠짐}
      - {name: 내보내기에 저장 합치기, note: 잊을 버튼이 없어짐, pick: true}
    scope: 회고 화면과 브라우저 테스트. 서버 API는 그대로
    left: 내보내지 않고 나가면 고친 내용은 저장되지 않음
    mine: 화면 설계 · 구현 · 테스트
    prs: [343]
highlights:
  - 화면과 서버 사이에 DataSource 창구를 두어 서버 없이도 화면을 먼저 개발
  - 로그인 → 사무실 선택 → 사무실 열기 진입 화면과 상단 바 · 관리 패널 구현
  - 회고 리포트 작성 흐름과 상황별 오류 화면 설계
gallery:
  - src: /assets/images/projects/gravit-me-5.jpg
    caption: 진입 화면과 상단 바 · 관리 패널
  - src: /assets/images/projects/gravit-me-6.jpg
    caption: 상단 바와 관리 패널의 변화 (PR #266)
  - src: /assets/images/projects/gravit-me-7.jpg
    caption: 두 단계로 바꾼 회고 리포트 작성 흐름 (PR #343)
  - src: /assets/images/projects/gravit-me-8.jpg
    caption: 실패 범위에 맞춰 네 가지로 나뉜 오류 화면 (PR #284)
---

## 어떤 서비스인가요

팀 프로젝트를 하면서 우리가 직접 겪은 불편에서 시작했다. GitHub는 다루기 어려웠고, 팀 레포에서 지금 무슨 일이 일어나는지 한눈에 보기 어려웠다. 누가 리뷰를 기다리는지, 어떤 이슈가 멈췄는지 알려면 목록을 하나씩 열어야 했다.

GRAVIT은 팀 레포를 3D 우주정거장 사무실로 바꿔 보여 준다. 이슈와 PR은 정거장 안의 상자로 움직이고, 토론과 질문은 회의실 안건으로 모인다. 프로젝트가 끝나면 기술 결정과 배운 점이 회고 리포트로 남는다.

> 일은 GitHub에서, 학습은 GRAVIT에서.

## 내가 맡은 일

4명 중 **프론트엔드의 데이터 계층과 HUD 화면**을 맡았다. DataSource · 타입 · store · 상단 바 · 패널 · 인증 화면이 내 범위였다. 서비스 캐릭터(마스코트 스페이, 강사 역할 라쿤 라코) 디자인도 맡았다.

## 처음 만나는 화면과 매일 보는 화면

- **진입 화면** — GitHub 로그인부터 사무실 고르기, 새 사무실 열기까지 ([#161](https://github.com/SamdoRyu/GRAVIT/pull/161), [#170](https://github.com/SamdoRyu/GRAVIT/pull/170))
- **동기화 상태** — 진행 상태와 마지막 성공 시각 표시 ([#95](https://github.com/SamdoRyu/GRAVIT/pull/95))
- **상단 바와 관리 패널** — "팀 오피스" 대신 저장소 이름을 보여 줘서 지금 어느 레포의 사무실인지 바로 알게 했다. 메뉴는 기록 · 강사 · 계정 세 묶음으로 나눴다. ([#266](https://github.com/SamdoRyu/GRAVIT/pull/266))
- **회고 리포트** — 제목과 넣을 카드를 고르고, 저장될 리포트를 미리 보면서 느낀 점을 쓰게 했다. 마크다운 내보내기 한 번으로 목록 저장과 파일 다운로드가 같이 되도록 해서, 저장을 잊어 리포트가 사라지는 일을 막았다. ([#343](https://github.com/SamdoRyu/GRAVIT/pull/343))
- **오류 화면** — 실패한 범위에 맞게 네 가지로 나눴다. 동기화 실패는 상단 배너, 세션 만료는 전체 화면, 폼 오류는 입력을 남긴 채로, 패널 오류는 그 칸만 표시한다. ([#284](https://github.com/SamdoRyu/GRAVIT/pull/284))

## 팀이 일한 방식

- 프론트(React · Three.js)와 백엔드(Spring Boot)를 한 모노레포에서 관리하고, API 계약은 Java DTO · TS 타입 · 예시 JSON을 한 PR에서 함께 검토했다.
- main 직접 push를 막고, 승인 1명과 CI 2개를 통과해야 squash merge했다. 팀 전체에서 PR 203개가 병합됐다.
- AI는 규칙 안에서만 썼다. `CLAUDE.md`와 규칙 5종, 구현 · 버그 수정 · PR 리뷰 Skill을 두고, 커밋 · 승인 · 머지는 사람 4명이 했다.

## 한계

서비스 자체는 배포하지 않고 로컬 실행 기준으로 완성했다. 결과물은 [쇼케이스 사이트](https://gravit-showcase.vercel.app/)에서 볼 수 있다. 화면 E2E 테스트는 CI에 넣지 못했고, 실제 레포를 동기화한 상태의 부하도 검증하지 못했다.
