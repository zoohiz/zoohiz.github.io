---
title: IssuRO
type: personal            # team(팀 프로젝트) 또는 personal(개인 프로젝트)
order: 4
start: 2026-12-14           # 시작일 (홈 「최근 프로젝트」 정렬 기준)
summary: 팀의 GitHub 이슈를 담당자별 지하철 노선도로 보여 주는 웹 서비스. 누가 무엇을 맡았고, 어떤 이슈가 막혀 있고, 무엇부터 풀면 되는지 한눈에 본다
period: 2026.12.14 – 운영 중
role: 기획 · 디자인 · 개발 (1인)
logo: /assets/images/projects/logos/issuro.svg
thumbnail: /assets/images/projects/issuro-cover.jpg
accent: "#5835ED"
blog_color: "#6935ED"   # Tech Blog 목록에서 프로젝트 이름 · 썸네일 대체 배경에 쓰는 색
tint: "#F0EDFE"
stack: [JavaScript, HTML, CSS, Node.js, Vercel Functions, GitHub App, GitHub REST API, Upstash Redis, Web Push, iron-session, Playwright]
links:
  - label: 서비스 바로가기
    url: https://issuro.vercel.app
    kind: live
  - label: 예시 노선도
    url: /projects/issuro/demo/
    kind: live
  - label: GitHub 저장소
    url: https://github.com/zoohiz/IssuRO
    kind: code
stack_flow:
  caption: GitHub로 로그인해 저장소를 고르면, 서버가 내 계정으로 이슈 · PR · 브랜치를 읽기 전용으로 불러오고 화면이 담당자별 노선도로 그린다. 로그인하지 않아도 /owner/repo 링크로 공개 저장소를 볼 수 있다.
  nodes:
    - kind: 사용자
      en: User
      user: true
      name: 팀원
      sub: GitHub 로그인 · /owner/repo 링크 공유
    - kind: 화면
      en: Frontend
      icons: [html5, css, javascript]
      name: HTML · CSS · JavaScript
      sub: 빌드 없는 정적 웹 · 노선도 그리기
      host: Vercel 배포
      host_icon: vercel
    - kind: 서버
      en: Backend
      icons: [nodedotjs, vercel]
      name: Vercel Functions · Node.js
      sub: GitHub 로그인 · 조회 대행 · PR 알림
      host: Vercel 배포
      host_icon: vercel
    - kind: 외부 API
      en: External
      icons: [github]
      name: GitHub App · REST API
      sub: 로그인 · 이슈 · PR · 브랜치 조회 · 웹훅
  links: [HTTPS, "/api (로그인 시)", "로그인 · REST API"]
  support_label: 저장 · 보안 · 테스트
  support:
    - glyph: db
      name: Upstash Redis
      sub: 마감일 · 알림 받을 브라우저 저장
    - glyph: lock
      name: 암호화 쿠키 세션
      sub: 토큰은 서버만 읽음 (iron-session)
    - glyph: test
      name: 모의 GitHub 서버
      sub: 단위 · API · 브라우저 테스트
architecture:
  caption: 화면은 빌드 없는 정적 파일이고, GitHub 로그인 · 조회 대행 · 마감일 저장 · PR 알림만 Vercel Functions가 맡는다. 로그인하지 않으면 브라우저가 GitHub를 직접 부른다.
  repo: https://github.com/zoohiz/IssuRO
  solo: true
  layers:
    - name: 사용자
      cols: 2
      nodes:
        - label: GitHub 로그인
          note: 승차권 발급 · 내 저장소 · 조직 저장소 고르기 · 내 노선에 「나」 표시
        - label: 로그인 없이
          note: /owner/repo 링크로 공개 저장소 보기
      link: 브라우저
    - name: 화면
      host: Vercel · HTML · CSS · JavaScript
      cols: 3
      nodes:
        - id: ui
          label: home.js · main.js
          note: 첫 화면 승차권 · 저장소 고르기 · 마감일
        - id: ui
          label: render.js · layout.js
          note: 노선도 · 요약 카드 · 탭 · 가는 길
        - id: deps
          label: deps.js
          note: 선행 관계 읽기 · 상태 판단
        - id: proxy
          label: github.js
          note: 조회 · 1분마다 자동 확인 · 한도 처리
        - id: auth
          label: auth.js
          note: 로그인 · 프로필 메뉴 · 남은 조회 수
        - id: ui
          label: common.js
          note: 저장소 · 인증 방식 · 공통 상태
        - id: ui
          label: repo-tabs.js
          note: 띄워 둔 저장소 탭
        - id: push
          label: alerts.js
          note: PR 알림 켜고 끄기
        - id: push
          label: sw.js
          note: 서비스 워커 · 알림 띄우기와 지우기
      link: /api (로그인 시) · 로그인 안 하면 api.github.com 직접
    - name: 서버
      host: Vercel Functions · Node.js
      cols: 3
      nodes:
        - id: auth
          label: api/auth
          note: 로그인 · 저장소 연결 · 로그아웃 (state · PKCE)
        - id: proxy
          label: api/github
          note: 이슈 · 브랜치 · 저장소 · 조직 조회 대행
        - id: auth
          label: server/session
          note: 암호화 쿠키 · 토큰 자동 갱신
        - id: due
          label: api/due
          note: 마감일 읽기 · 쓰기 권한 확인 후 저장
        - id: push
          label: api/webhook
          note: GitHub의 PR 신호 받기 · 서명 확인 · 알림 보내기
        - id: push
          label: api/push
          note: 알림 받을 브라우저 등록 · 해제
      link: 로그인 · REST API (If-None-Match) · 웹훅 · 웹 푸시
    - name: 외부
      cols: 4
      nodes:
        - id: proxy
          label: GitHub
          note: GitHub App · REST API · 웹훅
        - id: due
          label: Upstash Redis
          note: 마감일 · 알림 받을 브라우저 저장
        - id: push
          label: 브라우저 푸시 서버
          note: 탭이 닫혀 있어도 알림 전달
        - id: proxy
          label: 브라우저 저장소
          note: 불러온 결과 기억
  mine:
    - id: deps
      title: 선행 관계와 상태 판단
      did:
        - 이슈 본문의 「선행」 · Depends on · Blocked by 표기를 읽어 대기 관계 계산
        - 브랜치 · PR · 라벨 흔적으로 이슈 상태 **6가지** 자동 판단, 서로 기다리는 이슈(순환) 찾기
    - id: auth
      title: GitHub 로그인
      did:
        - GitHub App 로그인에 state · PKCE(S256) 확인, 권한은 이슈 · PR · 코드 **읽기만** 받고 사용자가 고른 저장소에만 적용
        - 로그인 버튼 하나로 GitHub에서 조직 · 저장소 고르기까지 이어지는 흐름
        - 토큰은 iron-session 암호화 쿠키(HttpOnly · Secure · SameSite=Strict)에만 두고 만료 전 자동 갱신
    - id: proxy
      title: 조회 대행과 한도 관리
      did:
        - 로그인 사용자는 서버가 내 계정으로 대신 조회해, 같은 와이파이의 공용 한도(IP당 시간당 60번)를 피함
        - 노선도를 보는 동안 1분마다 바뀐 게 있는지만 확인하고, 바뀌었을 때만 새로 불러옴
        - 정해진 조회만 허용하고 입력값 · 요청 출처를 검사, ETag로 바뀐 게 없으면 한도를 쓰지 않음
    - id: due
      title: 마감일 저장
      did:
        - 링크와 브라우저에만 있던 마감일을 Redis에 저장해, 예전에 공유한 링크로 열어도 마지막으로 저장한 날짜가 보임
        - 그 저장소에 쓰기 권한이 있는 사람만 바꿀 수 있고, 비공개 저장소의 날짜는 볼 수 있는 사람에게만 보여 줌
    - id: push
      title: PR 알림
      did:
        - 승인해야 할 PR이 생기거나 내 PR이 승인되면, GitHub 웹훅을 받은 서버가 웹 푸시로 알려 **탭을 닫아도** 도착
        - 웹훅은 서명(HMAC-SHA256)을 확인하고, 같은 신호가 두 번 와도 한 번만 처리
        - 승인되거나 머지 · 닫힌 PR의 알림은 저절로 지우고, 비공개 저장소의 PR 제목은 알림에 넣지 않음
    - id: ui
      title: 노선도 화면
      did:
        - 승차권 모양 첫 화면, 담당자 한 명이 노선 하나 · 이슈 하나가 역 하나인 노선도와 가장 큰 병목 표시
        - 요약 카드 3개(가장 많이 기다리는 이슈 · 누가 먼저 끝내야 하나 · 고쳐야 할 이슈)와 탭 3개
        - 저장소를 탭으로 여러 개 띄우고, 자동 확인은 보고 있는 저장소만 해서 조회가 늘지 않음
    - id: test
      title: 테스트
      did:
        - 모의 GitHub 서버로 단위 · API 테스트와 Playwright 브라우저 테스트 작성, PR마다 GitHub Actions로 자동 실행
fix_notes:
  - tab: 읽기 권한
    before: 쓰기 포함
    after: 읽기 전용
    c: "#5b46c9"
    c2: "#8f7df0"
    bg: "#ebe6ff"
    q: 보여 주기만 하는데
    mark: 왜 쓰기 권한이 필요할까?
    chart: 비공개 저장소를 보려면 받는 권한
    cols: [로그인 방식, 권한]
    table:
      - {k: OAuth App, v: 모든 저장소 쓰기까지}
      - {k: GitHub App, v: 고른 저장소 읽기만, ok: true}
    why: IssuRO는 이슈를 보여 주기만 합니다. 남의 코드를 고칠 수 있는 권한까지 받으면 안 된다고 봤습니다.
    cause: 읽기만 고를 수 없는 OAuth App
    cause_text: 비공개 저장소를 읽으려면 repo 권한이 필요한데, 여기에는 쓰기가 함께 들어 있습니다.
    fix: 로그인 방식을 GitHub App으로
    fix_text: 사용자가 GitHub에서 저장소를 직접 고르고, IssuRO는 그 저장소의 이슈 · PR · 코드를 읽기만 합니다.
    result: IssuRO가 받는 저장소 권한
    result_text: 비공개 저장소도 볼 수 있지만 아무것도 바꿀 수 없습니다.
    options:
      - {name: OAuth App에 repo 권한, note: 모든 저장소를 고칠 수 있게 됨}
      - {name: 개인 토큰 직접 넣기, note: 만들기 어렵고 토큰이 브라우저에 남음}
      - {name: GitHub App, note: 고른 저장소만 읽음, pick: true}
    scope: 로그인 흐름과 저장소 고르기 화면
    left: 조직의 비공개 저장소는 관리자가 승인해야 보임
    mine: 1인 프로젝트
    prs: [7, 10, 11]
    post: /2026/12/26/issuro-github-app.html
    post_title: 권한을 줄이려다 구조를 바꿨다
    thumb: /assets/images/blog/issuro-github-app.png
  - tab: 조회 한도
    before: 60번
    after: 5,000번
    c: "#1f6bb0"
    c2: "#74aee0"
    bg: "#ddecf9"
    q: 같은 와이파이를 쓰면
    mark: 노선도가 안 열릴 수 있다?
    chart: 한 시간에 GitHub를 조회할 수 있는 횟수
    rows:
      - {k: 로그인 안 함, v: 60번, w: 1.2}
      - {k: 로그인, v: "5,000번", w: 100}
    why: 여러 팀이 한 공간에서 함께 열 수도 있습니다. 한 팀이 많이 열면 다른 팀은 아예 못 보게 됩니다.
    cause: 와이파이마다 나눠 쓰는 60번
    cause_text: GitHub는 로그인하지 않은 조회를 인터넷 주소마다 셉니다. 같은 와이파이를 쓰면 모두 한 사람처럼 세어집니다.
    fix: 로그인한 사람의 한도로 조회
    fix_text: 서버가 그 사람의 계정으로 대신 조회합니다. 토큰은 암호화한 쿠키에만 두어 브라우저 코드는 읽을 수 없습니다.
    result: 한 시간에 조회할 수 있는 횟수
    result_text: 이제 한도를 와이파이가 아니라 계정마다 따로 씁니다.
    options:
      - {name: 저장해 둔 결과 다시 쓰기, note: 조회는 줄지만 한도는 여전히 함께 씀}
      - {name: 개인 토큰 직접 넣기, note: 토큰을 만드는 과정이 어려움}
      - {name: GitHub 로그인, note: 버튼 하나로 각자 한도를 씀, pick: true}
    scope: 정적 사이트에 로그인과 조회용 서버를 더함
    left: 한 팀이 같은 저장소를 열면 여전히 각자 한 번씩 조회함
    mine: 1인 프로젝트
    prs: [1]
    post: /2026/12/26/issuro-github-app.html#같은-와이파이에서-나눠-쓰는-시간당-60번
    post_title: 같은 와이파이에서 나눠 쓰는 시간당 60번
    thumb: /assets/images/blog/issuro-github-app.png
  - tab: 배포 실패
    before: 13개
    after: 6개
    c: "#a04f12"
    c2: "#e79a55"
    bg: "#ffebd6"
    q: 코드는 그대로 도는데
    mark: 왜 배포가 멈췄을까?
    chart: 배포할 때 서버 함수 개수
    rows:
      - {k: 고치기 전, v: 13개, w: 100}
      - {k: 허용 한도, v: 12개, w: 92.3}
      - {k: 고친 뒤, v: 6개, w: 46.2}
    why: 기능을 합쳤는데 사이트에는 올라가지 않았습니다. 이번만 고치면 함수가 늘 때 또 멈출 수 있었습니다.
    cause: 무료 플랜의 함수 12개 한도
    cause_text: 파일 하나가 함수 하나로 세어집니다. 로그인 기능에 파일 하나를 더하면서 13개가 됐습니다.
    fix: 조회 함수 8개를 하나로
    fix_text: 비슷한 조회를 파일 하나로 합쳤습니다. 12개를 넘으면 배포하기 전에 테스트가 먼저 실패하게 했습니다.
    result: 배포하는 서버 함수
    result_text: 주소와 동작은 그대로라 화면 코드는 고치지 않았습니다.
    options:
      - {name: 유료 플랜 쓰기, note: 혼자 만든 서비스에 매달 비용이 듦}
      - {name: 기능 하나 빼기, note: 다음 기능에서 또 막힘}
      - {name: 비슷한 함수 합치기, note: 돈을 쓰지 않고 자리가 6개 남음, pick: true}
    scope: 조회 파일 8개를 1개로, 한도를 지키는 테스트 추가
    left: 기능이 더 늘면 플랜이나 서버 구조를 다시 정해야 함
    mine: 1인 프로젝트
    prs: [12]
    post: /2026/12/26/issuro-github-app.html#4-배포가-멈췄다--서버-함수-13개
    post_title: 배포가 멈췄다, 서버 함수 13개
    thumb: /assets/images/blog/issuro-github-app.png
  - tab: PR 알림
    before: 1분마다
    after: 바뀔 때만
    c: "#1f7a55"
    c2: "#6fc3a0"
    bg: "#dcf3e8"
    q: 탭을 닫아도
    mark: 알림이 오게 하려면?
    chart: 알림을 보내는 방식
    cols: [방식, 알림이 오는 때]
    table:
      - {k: 1분마다 확인, v: 탭을 열어 둔 동안만}
      - {k: 웹훅 + 웹 푸시, v: 탭을 닫아도, ok: true}
    why: 알림은 화면을 보고 있지 않을 때 더 필요합니다. 처음 만든 방식은 탭을 닫으면 알림이 오지 않았습니다.
    cause: 브라우저가 1분마다 직접 확인
    cause_text: 열려 있는 탭이 1분마다 PR을 물어봤습니다. 탭을 닫으면 멈추고, 바뀐 게 없어도 서버를 계속 불렀습니다.
    fix: GitHub가 먼저 알려 주는 웹훅으로
    fix_text: PR이 바뀌면 GitHub가 서버에 신호를 보내고, 서버는 웹 푸시로 브라우저에 알립니다. 노선도 화면은 볼 때만 1분마다 확인합니다.
    result: 알림 때문에 서버를 부르는 때
    result_text: 탭을 닫아도 알림이 오고, 알림을 위한 1분마다의 호출은 없어졌습니다.
    options:
      - {name: 1분마다 확인, note: 탭을 열어 둬야 하고 바뀐 게 없어도 부름}
      - {name: SSE로 연결 유지, note: 탭을 닫으면 끊기고 연결 내내 서버 메모리를 씀}
      - {name: 웹훅 + 웹 푸시, note: 바뀔 때만 부르고 탭을 닫아도 옴, pick: true}
    scope: 웹훅 · 알림 등록 함수 2개, 서비스 워커, Redis 저장
    left: GitHub App을 설치한 저장소에서만 되고, 실제 호출 수는 재지 않음
    mine: 1인 프로젝트
    prs: [89, 90, 91]
highlights:
  - 담당자 한 명이 노선 하나, 이슈 하나가 역 하나인 노선도로 팀의 이슈를 보여 줌
  - 이슈 본문의 선행 이슈를 읽어 누가 누구를 기다리는지, 무엇부터 풀면 되는지 계산
  - GitHub App 로그인으로 조회 한도 문제를 풀고, 사용자가 고른 저장소만 비공개까지 읽기 전용으로 조회
  - 승인해야 할 PR과 내 PR의 승인을 웹훅과 웹 푸시로 알려, 탭을 닫아도 알림이 옴
gallery:
  - src: /assets/images/projects/issuro-dash.jpg
    caption: 로그인한 화면 — 저장소 탭, 승인해야 할 PR, 담당자별 노선도 (예시 데이터)
  - src: /assets/images/projects/issuro-brief.jpg
    caption: 담당자 노선 순서 — 먼저 끝나야 하는 이슈와 다음에 할 일
  - src: /assets/images/projects/issuro-start.jpg
    caption: 승차권 모양의 첫 화면 — GitHub로 로그인하고 저장소를 고른다
---

## 어떤 서비스인가요

팀 프로젝트를 하다 보면 이슈가 금방 수십, 수백 개로 늘어난다. 목록만 봐서는 누가 무엇을 맡았는지, 어떤 이슈가 다른 이슈를 기다리느라 멈춰 있는지 알기 어렵다.

IssuRO(이슈로)는 GitHub 저장소를 고르면 이슈를 **지하철 노선도**로 바꿔 보여 준다. 담당자 한 명이 노선 하나, 이슈 하나가 역 하나다. 역 모양으로 상태를 구분해서, 노선만 훑어봐도 누가 얼마나 끝냈고 무엇이 남았는지 보인다.

```text
저장소 고르기 → 이슈 · PR · 브랜치 불러오기 → 선행 관계 읽기 → 담당자별 노선도
```

이름은 Issue + Route + 路(길 로)에서 왔다. 처음에는 「이슈 노선도」라는 정적 웹 도구로 시작해, GitHub 로그인과 서버 함수를 더하면서 IssuRO가 됐다.

## 볼 수 있는 것

- **첫 화면** — 아직 발급 전인 승차권 모양 카드에 GitHub 로그인 버튼 하나. 처음 로그인하면 GitHub에서 조직과 저장소를 고르고, 돌아오면 그 저장소를 바로 열거나 계정 · 조직별 목록에서 골라 연다
- **팀 현황** — 전체 이슈 수, 완료한 수, 남은 수와 노선처럼 그린 팀 진행률. 노선 끝에는 마감일을 넣는다. 위쪽에 마지막으로 업데이트한 시각과 GitHub 저장소 바로가기. 로그인하면 1분마다 자동으로 갱신된다
- **지금 확인할 것** — 가장 많이 기다리는 이슈 · 누가 먼저 끝내야 하나 · 고쳐야 할 이슈를 노선도 바로 위에 한 줄씩. 「전체 보기」를 누르면 5개까지 펼쳐지고, 옆에는 아직 승인 안 된 PR 개수가 나온다. 로그인하면 내가 올린 PR을 뺀 「승인해야 할 PR」로 바뀌고, 승인을 받아 이제 머지하면 되는 내 PR 개수도 나온다
- **담당자별 노선도** — 완료 → 진행 중 → 바로 시작 → 기다리는 중 순서로 역이 놓이고, 다른 이슈가 가장 많이 기다리는 이슈(가장 큰 병목)는 이중 원으로 표시. 역에 마우스를 올리면 상태 · 진행 중으로 본 근거 · 기다리는 이슈를 말풍선으로 보여 준다. 로그인한 본인의 노선에는 노선 색 「나」 표시가 붙고, 담당자 프로필에 마우스를 올리면 그 사람의 노선만 또렷하게 보여 준다. 이슈가 많은 노선은 한 번에 14개씩(휴대폰 7개) 보이고, 진행 중인 역부터 시작해 옆으로 넘겨 본다
- **담당자 노선 순서** — 남은 이슈마다 먼저 끝나야 하는 이슈와 다음에 할 일. 진행 중인 이슈에는 연결된 PR 번호가 나와 바로 열 수 있고, 이미 끝난 선행 이슈에는 초록색 「✓ 완료」 표시가 붙는다. 이슈를 모두 끝낸 사람을 고르면 끝낸 이슈 목록을 보여 준다
- **이슈 전체 보기** — 고른 이슈를 시작하기 전에 끝나야 하는 이슈를 단계별로
- **고쳐야 할 이슈** — 선행 번호를 못 찾은 이슈, 서로 기다리는 이슈, 담당자 없는 이슈, 선행보다 먼저 시작한 이슈를 모아 GitHub에서 바로 고치게 안내
- **저장소 탭** — 노선도를 연 저장소가 위쪽에 탭으로 남아(최대 20개), 누르면 저장해 둔 노선도가 바로 뜬다
- **PR 알림** — 프로필 메뉴에서 켜면, 탭에 띄워 둔 저장소에 승인해야 할 PR이 새로 생기거나 내 PR이 승인됐을 때 브라우저 알림이 온다. 누구의 몇 번 PR인지 나오고, 누르면 그 PR로 간다. 브라우저에서 알림을 차단했으면 허용하는 방법을 주소창 아래에 잠깐 알려 준다

주소가 GitHub처럼 `/owner/repo` 형태로 바뀌어서 그 링크를 보내면 팀원도 같은 노선도를 본다(공개 저장소는 로그인 없이). 마감일을 넣으면 D-day가 함께 보인다. 마감일은 사이트에 저장해서 예전에 공유한 링크로 열어도 마지막으로 저장한 날짜가 보이고, 그 저장소에 쓰기 권한이 있는 사람만 바꿀 수 있다.

## 어떻게 동작하나

### 선행 관계는 이슈 본문에서 읽는다

따로 설정 화면을 만들지 않고, 사람들이 이미 쓰는 이슈 본문을 그대로 읽게 했다.

```text
### 선행
- #12

Depends on #12
Blocked by #12, #15
선행: #12
```

### 진행 상태는 흔적을 보고 판단한다

라벨을 일일이 붙이지 않아도 되게 했다. 이슈 번호가 들어간 브랜치(`feat/12-login`), `Closes #12`가 적힌 열린 PR, 진행 중 라벨 중 하나가 있으면 진행 중으로 본다.

| 상태 | 판단 기준 |
|---|---|
| 바로 시작 | 선행 이슈가 없거나 모두 닫힘 |
| 진행 중 | 이슈 번호가 들어간 브랜치나 열린 PR, 또는 진행 중 라벨 |
| 목으로 시작 가능 | 선행이 남았지만 `mock ready` · `계약 확정` 라벨이 있음 |
| 기다리는 중 | 열린 선행 이슈가 남아 있음 |
| 선행 확인 필요 | 적힌 선행 번호가 이슈 목록에 없음 (잘못 적은 번호, PR 번호 등) |
| 완료 | 이슈가 닫힘 |

### 조회 한도 문제를 GitHub 로그인으로 풀었다

GitHub는 로그인하지 않은 조회를 **공인 IP마다 시간당 60번**으로 제한한다. 같은 와이파이를 쓰는 사람들은 이 한도를 함께 쓰기 때문에, 여러 팀이 한 공간에서 쓰면 금방 바닥날 수 있다.

그래서 GitHub 로그인을 더했다. 로그인하면 서버(Vercel Functions)가 그 사람의 계정으로 대신 조회해서, 각자 자기 한도(시간당 5,000번)를 쓴다. 로그인하지 않아도 `/owner/repo` 링크로 공개 저장소를 볼 수 있다. 한 번 로그인하면 약 6개월 동안 유지된다.

| | 로그인 안 함 | GitHub 로그인 |
|---|---|---|
| 조회 한도 | 공인 IP마다 시간당 60번 | 내 계정 한도 (시간당 5,000번) |
| 조회 경로 | 브라우저 → GitHub | 브라우저 → 서버 → GitHub |
| 볼 수 있는 저장소 | 공개 저장소 (`/owner/repo` 링크) | 공개 저장소 + 연결한 계정 · 조직에서 고른 비공개 저장소 |
| 토큰 위치 | 없음 | 서버의 암호화 쿠키 |

### 사용자가 고른 저장소만 읽는다

처음에는 OAuth App으로 만들었다. 그런데 OAuth App으로 비공개 저장소를 읽으려면 쓰기까지 포함된 `repo` 권한이 필요하고, 조직이 앱 접근을 제한해 두면 저장소 목록에 조직이 나오지 않았다.

그래서 **GitHub App**으로 바꿨다. 사용자가 GitHub 화면에서 조직과 저장소를 직접 고르고, IssuRO는 그 저장소의 이슈 · PR · 코드 정보를 **읽기만** 한다. 비공개 저장소도 볼 수 있지만 아무것도 바꿀 수 없다. 조직마다 처음 한 번만 연결하면 같은 조직 팀원은 로그인만 하면 되고, 각자 GitHub에서 볼 수 있는 저장소만 보인다.

- 로그인할 때 `state`와 PKCE(S256)를 확인하고, 돌아갈 주소는 이 사이트 안으로만 허용한다.
- Access · Refresh Token은 iron-session으로 암호화한 `HttpOnly` · `Secure` · `SameSite=Strict` 쿠키에만 담는다. 브라우저 JavaScript는 토큰을 읽을 수 없다.
- 토큰이 만료되기 전에 서버가 Refresh Token으로 갱신한다. 같은 브라우저의 요청이 동시에 갱신을 시도하지 않도록 순서를 맞췄다.
- 서버가 대신 부르는 GitHub 주소는 이슈 · 브랜치 · 저장소 · 조직 · 연결한 곳 목록처럼 정해 둔 조회만 허용하고, owner · repo · 조직 이름 · page 값과 요청 출처를 검사한다.

### 한도를 아끼는 장치

- 같은 저장소를 30초 안에 다시 불러오지 않는다.
- 바뀐 게 없으면 `If-None-Match`(ETag)로 물어봐서, 로그인 상태의 304 응답은 한도를 쓰지 않는다.
- 노선도를 열면 저장해 둔 결과를 먼저 보여 준다. 로그인한 상태에서는 1분마다 가장 최근에 바뀐 이슈 하나와 브랜치만 확인하고, 바뀌었을 때만 전체를 다시 불러온다. 다른 탭을 보고 있으면 확인을 쉰다.
- 로그인하지 않으면 한도가 시간당 60번뿐이라 자동으로 확인하지 않는다. 마지막으로 불러온 지 30분이 지난 노선도를 열 때나 「GitHub에서 업데이트」 버튼을 누를 때만 다시 불러온다.
- 프로필 메뉴에 남은 조회 횟수와 초기화 시각(한국 시간)을 보여 주고, 얼마 남지 않았을 때만 노선도 아래에도 알린다.

### 알림은 웹훅으로, 화면 갱신은 폴링으로 나눴다

PR 알림은 처음에 브라우저가 1분마다 PR을 확인하는 폴링으로 만들었다. 그런데 탭을 닫으면 알림이 오지 않았고, 바뀐 게 없어도 서버를 계속 불렀다. 그래서 알림만 웹훅과 웹 푸시로 바꿨다.

```text
PR 변경 → GitHub 웹훅 → IssuRO 서버 → 브라우저 푸시 서버 → 서비스 워커 → 알림
```

웹훅은 GitHub가 서버에 보내는 신호이고, 웹 푸시는 그 신호를 받은 서버가 브라우저에 알림을 보내는 방법이다. 노선도 화면은 보고 있을 때만 최신이면 되므로 1분 폴링을 그대로 뒀다.

화면 갱신을 SSE로 바꾸는 방법도 비교했다. SSE는 호출 수를 줄이지만 연결을 계속 열어 둔다. Vercel Functions는 요청이 끝날 때까지 메모리 사용 시간을 세고, 무료 플랜에서는 연결을 5분까지만 유지할 수 있다.

| 갱신 방식 | 월 호출 | 월 메모리 (GB-hr) |
|---|---|---|
| 폴링 (선택) | 10.6만 번 | 29 |
| SSE | 1.1만 번 | 352~1,760 |
| 무료 한도 | 100만 번 | 360 |
{: .is-fit}

> 실제로 잰 값이 아니라 계산한 값이다. 5명이 하루 8시간씩 22일 동안 노선도를 계속 보고, 폴링은 1분에 함수 2번 · 한 번에 0.5초, 함수 메모리는 2GB로 잡았다. SSE는 5분마다 다시 연결하며, 모두가 서버 하나를 함께 쓸 때부터 각자 따로 쓸 때까지의 범위다.

메모리 사용량은 호출 횟수가 아니라 「메모리 크기 × 켜져 있던 시간」으로 센다. 한 사람이 1시간 볼 때 폴링은 0.5초씩 120번이라 1분만 켜져 있지만, SSE는 기다리는 동안에도 연결이 열려 있어 60분 내내 켜져 있다.

호출 수는 지금도 여유가 있고, SSE로 바꾸면 메모리가 먼저 한도에 닿을 수 있어 폴링을 유지했다.

알림을 보낼 때는 이런 점을 지킨다.

- 웹훅의 서명(HMAC-SHA256)을 확인하고, 같은 신호가 두 번 와도 한 번만 처리한다.
- 그 저장소를 볼 수 있는 사람만 알림을 등록할 수 있고, 30일 동안 열지 않으면 보내지 않는다.
- 내 PR의 승인은 첫 승인 때 한 번만 알린다. 누군가 승인했거나 머지 · 닫힌 PR의 알림은 저절로 지운다.
- 브라우저를 껐다 켰을 때 늦게 도착한 알림은, 그사이 처리된 PR이면 띄우지 않는다.
- 비공개 저장소의 PR 제목은 알림에 넣지 않는다.

알림을 차단한 사람이 다시 켜는 과정도 다듬었다. 브라우저는 한 번 차단된 사이트가 허용 창을 다시 띄우지 못하게 막는다. 그래서 차단된 상태에서 알림을 켜면 주소창 왼쪽 아이콘을 가리키는 말풍선으로 허용하는 방법을 3.4초 동안 안내하고, 사용자가 허용으로 바꾸는 순간 알림을 켠다. 안내가 사라졌거나 새로고침한 뒤에 허용해도 켜지고, 직접 끈 알림은 저절로 켜지지 않는다. 처음에는 가운데에 뜨는 팝업으로 만들었다가([#92](https://github.com/zoohiz/IssuRO/pull/92)), 화면을 덜 가리는 짧은 안내로 바꾸고([#93](https://github.com/zoohiz/IssuRO/pull/93)), 눌러야 할 곳을 가리키는 말풍선으로 다듬었다([#94](https://github.com/zoohiz/IssuRO/pull/94)). 이 과정은 Chrome에서만 확인했다.

IssuRO GitHub App을 설치한 저장소에서만 알림이 오고, Safari에서는 처리된 PR의 알림이 저절로 지워지지 않는다.

### 테스트

모의 GitHub 서버를 만들어 실제 GitHub를 부르지 않고 시험한다. 선행 관계 · 상태 판단 단위 테스트, 로그인 · 토큰 갱신 · 조회 대행 · PR 알림 API 테스트, Playwright 브라우저 테스트를 두었다. PR을 올리면 GitHub Actions가 모두 자동으로 돌린다.

## 이슈를 쓰는 규칙까지 함께

노선도가 제대로 그려지려면 이슈가 규칙대로 쓰여 있어야 한다. 그래서 도구 안에 「이슈 만드는 법」을 넣었다.

- **직접 쓸 때 지킬 세 가지** — 담당자 지정, 본문에 선행 이슈 번호 적기, 끝나면 이슈 닫기
- **이슈 템플릿** — 저장소의 `.github/ISSUE_TEMPLATE/`에 넣으면 새 이슈 양식이 자동으로 채워진다
- **AI용 프롬프트** — 기획을 확정한 AI 대화에 붙여 넣으면 담당자 · 선행 · 브랜치 · PR 규칙에 맞춰 이슈 목록을 먼저 보여 주고, 확인을 받은 뒤 이슈를 만들도록 안내한다
