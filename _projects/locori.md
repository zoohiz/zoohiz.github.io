---
title: LOCORI
type: team            # team(팀 프로젝트) 또는 personal(개인 프로젝트)
order: 3
start: 2026-11-20           # 시작일 (홈 「최근 프로젝트」 정렬 기준)
summary: 한 골목의 가게들이 함께 쓰는 예약 CRM. 예약한 손님에게 골목의 다음 가게를 이어서 추천한다
period: 2026.11.20 – 12.09
team: 퇴근하겠어 · 5명
role: PM · 백엔드 — 코스 추천 · 쿠폰 · 시드 데이터 · API 계약
logo: /assets/images/projects/logos/locori.png
thumbnail: /assets/images/projects/locori-cover.jpg
accent: "#9B5DE5"
blog_color: "#0E9F77"   # Tech Blog 목록에서 프로젝트 이름 · 썸네일 대체 배경에 쓰는 색
tint: "#F6F0FD"
stack: [Java 21, Spring Boot 4.1, JPA, MySQL 8.4 · TiDB, Flyway, JUnit · Testcontainers, React 19, Vite, SSE]
links:
  - label: 서비스 바로가기
    url: https://alley-crm.vercel.app
    kind: live
  - label: GitHub 저장소
    url: https://github.com/Leave-421/alley-crm
    kind: code
files:
  - label: 개인 발표 자료
    url: /assets/files/locori-personal.pdf
  - label: 행사 알림 개선 스터디
    url: /assets/files/locori-notification-study.pdf
  - label: 팀 발표 자료
    url: /assets/files/locori-team.pdf
stack_flow:
  caption: 손님 · 사장님 · 상인회가 쓰는 웹 화면이 서버에 요청을 보내면, 서버가 예약 · 쿠폰 · 알림을 처리해 데이터베이스에 저장한다. 새 알림은 서버가 화면으로 바로 보내 준다.
  nodes:
    - kind: 사용자
      en: User
      user: true
      name: 손님 · 사장님 · 상인회
      sub: 웹 브라우저로 접속
    - kind: 화면
      en: Frontend
      icons: [react, vite]
      name: React 19 · Vite
      sub: 역할별 화면 · 3D 골목 지도
      host: Vercel 배포
      host_icon: vercel
    - kind: 서버
      en: Backend
      icons: [springboot, openjdk]
      name: Spring Boot 4.1 · Java 21
      sub: 예약 · 코스 추천 · 쿠폰 · 알림 · 정산
      host: Render 배포
      host_icon: render
      mine: true
    - kind: 데이터베이스
      en: Database
      icons: [tidb, mysql]
      name: TiDB Cloud
      sub: MySQL과 호환되는 클라우드 DB
  links: [HTTPS, "REST API · 실시간 알림(SSE)", "Spring Data JPA"]
  support:
    - icon: githubactions
      name: GitHub Actions
      sub: PR마다 테스트 · 빌드 자동 검사
    - icon: flyway
      name: Flyway
      sub: DB 구조 변경 이력 관리
    - icon: mysql
      name: MySQL 8.4 · Testcontainers
      sub: 실제 DB로 테스트
architecture:
  caption: 데이터는 하나, 화면은 역할마다 다르다. 서버는 예약 · 쿠폰 · 잔액을 한 트랜잭션으로 묶기 위해 도메인별 모듈로 나눈 모놀리스다.
  repo: https://github.com/Leave-421/alley-crm
  layers:
    - name: 사용자
      nodes:
        - label: 손님
          note: 회원 · 비회원 예약
        - label: 사장님
          note: 예약 관리 · 방문 기록
        - label: 상인회
          note: 대시보드 · 공동 기금
      link: HTTPS
    - name: 화면
      host: Vercel
      nodes:
        - label: React 19 · Vite
          note: 역할별 화면 · 3D 골목 지도
      link: /api/* 요청을 서버로 전달 · 실시간 알림은 SSE
    - name: 서버
      host: Render · Spring Boot 4 · Java 21
      cols: 3
      nodes:
        - label: 예약
          note: 정원 · 변경 · 취소
        - id: recommend
          label: 코스 추천
          note: 방문 흐름 · 지역 인기
          mine: full
        - id: coupon
          label: 쿠폰
          note: 가게 · 상인회 쿠폰
          mine: full
        - id: notify
          label: 알림 · SSE
          note: 행사 알림 저장
          mine: part
        - label: 정산
          note: 소개 수수료 · 월 정산
        - label: 잔액 · 공동 기금
          note: 가상 잔액
        - label: 분석
          note: 방문 흐름 · 재방문 지표
        - label: 계정 · 가게 · 고객
          note: 로그인 · 권한
        - id: seed
          label: 시연 데이터
          note: 대표 메뉴 · 이미지
          mine: full
      link: Spring Data JPA · Flyway
    - name: 데이터
      cols: 2
      nodes:
        - label: TiDB Cloud
          note: 운영 DB (MySQL 호환)
        - label: MySQL 8.4
          note: 로컬 · CI 테스트 (Testcontainers)
    - name: 협업
      cols: 2
      nodes:
        - id: contract
          label: 기획 · API 계약 문서
          note: 요청 · 응답 · 에러 코드 기준
          mine: part
        - label: GitHub Actions CI
          note: 프론트 lint · build, 백엔드 test · bootJar
  mine:
    - id: recommend
      title: 코스 추천
      did:
        - 추천 세 칸 중 두 칸은 방문 흐름, 한 칸은 지역 인기로 먼저 배치
        - 방문 흐름 추천이 노출되는 가게 15곳 중 **1곳 → 12곳**
      prs: [360]
    - id: coupon
      title: 쿠폰
      did:
        - 선착순 쿠폰은 남은 수량이 있을 때만 발급하는 조건부 UPDATE로, 3장 한정 · 8명 동시 요청에서 **초과 발급 0건**
        - 가게 탈퇴 · 운영 중단과 겹치면 가게 행을 먼저 잠가 잘못된 발급과 복원을 막음
        - 예약이 취소돼도 지표에서 빠지지 않는 쿠폰 적용 이력
      prs: [254, 367, 541, 535]
    - id: notify
      title: 행사 알림 저장
      part: true
      did:
        - 회원 1만 명 알림 저장 SQL **20,001회 → 1회** (INSERT … SELECT)
        - 행사가 커밋된 뒤 별도 트랜잭션으로 저장, 알림 완료 p95 **7.8초 → 0.12초**
      prs: [470, 478]
    - id: seed
      title: 시연 데이터
      did:
        - 대표 메뉴 · 이미지 시드로 메뉴 API와 지도 화면을 같은 데이터로 검증
      prs: [533]
    - id: contract
      title: 기획 · API 계약
      part: true
      did:
        - 코스 제안 API 계약을 정하고, 팀원이 그 계약대로 추천 화면을 구현
        - 기획 PR 18건
metrics:
  - value: "20,001 → 1"
    label: 알림 1만 건 저장에 쓴 SQL 실행 수
  - value: "7.8초 → 0.12초"
    label: 행사 알림 완료 시간 (p95)
  - value: "1 → 12곳"
    label: 방문 흐름 추천이 노출되는 가게 (15곳 중)
highlights:
  - 회원 1만 명의 알림을 한 번에 저장하게 바꿔, 7.4초 걸리던 작업을 0.1초로 단축
  - 여러 명이 동시에 눌러도 선착순 쿠폰이 준비한 수량까지만 나가게 처리
  - 한쪽으로 쏠리던 추천을 종류별로 나눠, 방문 기록 기반 추천이 보이는 가게를 1곳에서 12곳으로 확대
gallery:
  - src: /assets/images/projects/locori-me-6.jpg
    caption: 행사 알림 저장 구조와 개선 결과
  - src: /assets/images/projects/locori-study-7.jpg
    caption: 설계를 하나씩 더하며 측정한 단계별 결과
  - src: /assets/images/projects/locori-me-3.jpg
    caption: 추천 3칸을 유형별로 우선 배치한 결과
  - src: /assets/images/projects/locori-assoc.jpg
    caption: 상인회 대시보드 (시연 데이터)
fix_notes:
  - tab: 행사 알림
    before: 7.4초
    after: 0.1초
    c: "#5b46c9"
    c2: "#8f7df0"
    bg: "#ebe6ff"
    q: 알림이 늦어지면
    mark: 예약도 영향을 받을까?
    chart: 회원 수에 따른 알림 저장 시간
    rows:
      - {k: 100명, v: 0.12초, w: 1.62}
      - {k: "1,000명", v: 0.86초, w: 11.62}
      - {k: "10,000명", v: 7.4초, w: 100}
    why: 행사 알림과 예약은 같은 DB를 씁니다. 회원이 늘수록 알림 저장이 길어져, 그동안 들어오는 예약이 걱정됐습니다.
    cause: 회원 1만 명에 SQL 20,001회
    cause_text: 회원마다 알림을 한 건씩 저장하고, 그때마다 새 알림 번호를 다시 조회했습니다.
    fix: 회원 조회와 저장을 SQL 한 번에
    fix_text: 알림 번호를 바로 쓸 일이 없어 개별 조회를 뺐습니다. DB가 회원을 읽고 곧바로 저장하도록 INSERT … SELECT를 썼습니다.
    result: 회원 1만 명 알림 저장
    result_text: 저장 도중 들어온 예약 60건도 모두 성공했습니다.
    options_note: 저장 방식만 따로 비교한 실험의 평균 응답 시간
    options:
      - {name: 한 명씩 저장, value: 14.2초, note: 회원 수만큼 요청이 늘어남}
      - {name: 묶음 저장, value: 0.36초, note: 회원 목록을 서버로 읽어 와야 함}
      - {name: 여러 명을 한 문장에, value: 0.29초, note: 몇 명씩 나눌지 관리해야 함}
      - {name: DB 안에서 한 번에, value: 0.13초, note: 읽어 오고 나누는 과정이 없음, pick: true}
    scope: 화면과 API는 그대로
    left: 서버가 도중에 꺼지면 알림이 빠질 수 있음
    mine: 비교 · 구현 · 테스트
    prs: [470, 478]
    post: /2026/12/26/locori-bulk-notification.html
    post_title: 회원 1만 명 알림 저장, SQL 20,001번을 1번으로
    thumb: /assets/images/blog/locori-bulk-notification.png
  - tab: 추천 기록
    before: 실패 105건
    after: 0건
    c: "#14715a"
    c2: "#4bb892"
    bg: "#daf2e7"
    q: 추천 기록이 빠지면
    mark: 방문 성과를 믿을 수 있을까?
    chart: 동시에 보낸 추천 기록 240건
    rows:
      - {k: 저장 성공, v: 135건, w: 56.25}
      - {k: 저장 실패, v: 105건, w: 43.75}
    why: 추천이 실제 방문으로 이어졌는지 확인하려면, 먼저 어떤 가게를 추천했는지 빠짐없이 기록해야 합니다.
    cause: 같은 가게를 서로 다른 순서로 저장
    cause_text: 동시에 들어온 요청이 서로 다른 가게를 먼저 잠그면, 상대가 잠금을 풀 때까지 서로 기다리게 됩니다.
    fix: 저장할 때만 가게 번호순으로 정렬
    fix_text: 모든 요청이 작은 가게 번호부터 저장하도록 맞췄습니다. 손님이 보는 추천 순서는 그대로입니다.
    result: 동시 요청 240건 중 저장 실패
    result_text: 같은 조건에서 240건을 모두 저장했습니다.
    options:
      - {name: 실패하면 다시 시도, note: 부딪히는 원인이 그대로 남음}
      - {name: 예약까지 함께 잠그기, note: 예약 기능에도 영향을 줌}
      - {name: 저장 순서 맞추기, note: 서로 기다리는 상황 자체가 사라짐, pick: true}
    scope: 구현 파일 1개 수정, 테스트 5개 추가
    left: 서버 여러 대로 처리하는 환경은 검증하지 않음
    mine: 원인 분석 · 수정 · 테스트
    prs: [411]
    post: /2026/12/26/locori-recommendation-bundles.html#3-실제로-붙여-보니-나온-교착
    post_title: 실제로 붙여 보니 나온 교착
    thumb: /assets/images/blog/locori-recommendation-bundles.png
  - tab: 방문 추천
    before: 1곳
    after: 12곳
    c: "#a04f12"
    c2: "#e79a55"
    bg: "#ffebd6"
    q: 다음에 갈 곳을 추천하는데
    mark: 왜 인기 가게만 보일까?
    chart: 첫 화면에 방문 추천이 나온 가게
    rows:
      - {k: 전체, v: 15곳, w: 100}
      - {k: 추천 가능, v: 12곳, w: 80}
      - {k: 실제 노출, v: 1곳, w: 6.67}
    why: LOCORI는 다른 손님들이 이 가게 다음에 어디를 들렀는지 보여 주는 서비스입니다. 이 정보를 갖고도 11곳에서는 보여 주지 못했습니다.
    cause: 한 줄로 세운 두 종류의 추천
    cause_text: 방문 흐름과 지역 인기를 한 순위로 합치니, 인기 가게가 첫 화면 세 칸을 대부분 차지했습니다.
    fix: 방문 추천 두 칸, 인기 추천 한 칸
    fix_text: 점수 계산식은 유지하고, 두 종류의 추천에 자리를 먼저 나눠 줬습니다. 순위는 같은 종류 안에서 매깁니다.
    result: 첫 화면에 방문 추천이 나온 가게
    result_text: 방문 추천이 가능한 12곳 모두에 표시됐습니다.
    options:
      - {name: 점수 한 줄로 세우기, value: 1곳, note: 방문 추천이 뒤로 밀림}
      - {name: 방문 추천에 가산점, value: 11곳, note: 이번에는 인기 추천이 밀림}
      - {name: 종류별로 자리 나누기, value: 12곳, note: 점수를 계속 조정하지 않아도 됨, pick: true}
    scope: API 문서를 고치고 화면 담당자와 배포 순서를 맞춤
    left: 시연 데이터로 확인한 노출 변화. 예약이 늘었는지는 재지 않음
    mine: 분석 · 구현 · 검증
    prs: [360]
    post: /2026/12/26/locori-recommendation-bundles.html
    post_title: 한 줄 순위를 유형별 묶음으로
    thumb: /assets/images/blog/locori-recommendation-bundles.png
---

## 어떤 서비스인가요

골목에 놀러 가면 보통 한 가게에서 끝난다. 손님은 다음 가게를 또 따로 찾아야 하고, 사장님은 옆 가게 손님을 이어 받을 방법이 없다. 상인회는 공동마케팅이 실제 방문으로 이어졌는지 알 수 없다.

LOCORI는 한 골목의 가게들이 **함께 쓰는** 예약 서비스다. 식당을 예약한 손님에게 그 골목의 다음 가게를 추천하고, 실제 방문으로 이어진 소개만 성과로 센다. 소개 수수료는 상인회 공동 기금으로 모이고, 상인회는 이 기금으로 쿠폰을 발행해 다시 손님을 부른다.

| 손님 | 사장님 | 상인회 |
|---|---|---|
| 다음 가게를 추천받고 이어서 예약 | 예약을 받고 실제 방문을 기록 | 골목 전체 성과를 보고 쿠폰 발행 |

## 내가 맡은 일

5명 중 **PM과 백엔드 개발**을 맡았다. PM으로는 회의에서 기능 동결 전까지 구현할 범위와 우선순위를 조율했고, 백엔드에서는 **코스 추천, 쿠폰, 시드 데이터, API 계약**을 맡았다. 개발 PR 85건, 기획 PR 18건을 작성했다.

일을 나눌 때 기준을 하나 세웠다. **"사용자에게 응답하기 전에 반드시 끝나야 하는가?"** 쿠폰 발급, 예약 취소와 쿠폰 복원처럼 꼭 끝나야 하는 일은 요청 안에서 바로 확정했다. 행사 알림이나 다음 가게 추천처럼 나중에 해도 되는 일은 따로 처리했다. 그래서 추천이 실패해도 예약은 그대로 유지된다.

## 동시에 눌러도 안전한 쿠폰

모든 동시성 문제에 같은 잠금을 쓰지 않았다. 지켜야 하는 데이터에 맞춰 골랐다.

| 상황 | 막아야 하는 것 | 선택한 방법 | 결과 |
|---|---|---|---|
| 선착순 쿠폰 | 수량보다 많이 발급 | 남은 수량이 있을 때만 발급하는 조건부 `UPDATE` | 3장 한정 · 8명 동시 요청에서 초과 발급 0건 |
| 가게 탈퇴 × 쿠폰 발급 | 탈퇴한 가게의 쿠폰이 남음 | 가게 행을 먼저 잠그고 잠금 순서 통일 | 사용 가능한 잔여 쿠폰 0장 |
| 운영 중단 × 예약 취소 | 잘못된 쿠폰 복원 | 가게 행 우선 잠금으로 최신 상태 확인 | 동시 처리 테스트 2/2 통과 (MySQL · TiDB) |

관련 PR: [#254](https://github.com/Leave-421/alley-crm/pull/254) · [#367](https://github.com/Leave-421/alley-crm/pull/367) · [#541](https://github.com/Leave-421/alley-crm/pull/541)

## 팀에 남긴 것

팀이 회의에서 정한 내용을 기획 문서와 API 계약으로 정리하고, 실제 구현까지 이었다.

- **쿠폰 적용 이력** ([#535](https://github.com/Leave-421/alley-crm/pull/535)) — 예약이 취소돼 쿠폰이 복원돼도 과거 적용 기록이 지표에서 빠지지 않게 했다. 팀원이 쿠폰 지표 집계에 썼다.
- **대표 메뉴 · 이미지 시드 데이터** ([#533](https://github.com/Leave-421/alley-crm/pull/533)) — 같은 데이터로 메뉴 API와 지도 화면을 함께 검증했다.
- **코스 제안 API 계약** — 계약에 정한 요청 · 응답대로 팀원이 추천 화면을 구현했다.

팀 전체로는 3주 동안 PR 346개가 머지됐고, 백엔드 테스트는 1,067개였다. main 보호 규칙, 승인 1명 + CI 통과 후 squash merge, Testcontainers로 매번 새 MySQL에서 테스트하는 방식으로 협업했다.
