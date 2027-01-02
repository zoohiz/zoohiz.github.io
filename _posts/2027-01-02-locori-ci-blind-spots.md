---
layout: post
title: "CI는 통과했는데 쿠폰 목록은 500이었다 — 테스트 환경이 가린 버그 두 개"
description: 테스트가 열어 둔 트랜잭션과 UTC로 맞춰진 CI가 가린 쿠폰 버그 두 개를 고치고, 같은 실수를 테스트로 막은 과정
date: 2027-01-02 10:00:00 +0900
project: LOCORI
topic: 테스트
tags: [Spring, JPA, 테스트, CI]
thumbnail: /assets/images/blog/locori-ci-blind-spots.png
thumbnail_width: 1804
thumbnail_height: 872
thumbnail_alt: 초록 체크가 가득한 검사 화면 앞에 금이 간 쿠폰과 시계가 놓인 일러스트
key: "CI 통과 → 500"
key_label: 실제 서버에서 연 쿠폰 목록
til:
  - title: "트랜잭션 안에서 또 트랜잭션을 열면? 읽기 전용과 합류"
    url: https://zoohiz.github.io/TIL/%EA%B0%9C%EB%85%90/2027/01/02/transaction-readonly-propagation.html
    q: "같은 조회인데 왜 테스트에서만 통과했을까?"
    why: "실제 서버에서는 500, 테스트에서는 통과. 코드는 같았고 트랜잭션만 달랐다."
    area: jpa
    icon: table
    scene:
      - when: 실제 서버
        what: 읽기 전용 트랜잭션에서 조회
        result: "500 오류"
        bad: true
      - when: 테스트
        what: 테스트가 먼저 연 쓰기 트랜잭션에서 조회
        result: "통과"
    reason: "둘 다 **똑같은 목록 조회**를 실행했다. 결과를 가른 것은 어떤 트랜잭션 안에서 실행됐느냐였다. 이걸 모르면 본문 2번의 「테스트의 트랜잭션이 500을 가렸다」가 무슨 말인지 알기 어렵다."
    points:
      - term: 트랜잭션
        text: "여러 DB 작업을 하나로 묶은 것이다. 모두 성공하거나 모두 취소한다. Spring에서는 `@Transactional`을 붙인다."
      - term: 읽기 전용
        text: "`readOnly = true`를 붙여 「조회만 한다」고 알리는 것이다. 이 안에서 행을 잠그려고 하면 MySQL이 거부한다."
      - term: 합류
        text: "이미 열린 트랜잭션이 있으면 새로 열지 않고 그 안에 들어가는 것이다. 그래서 먼저 열린 쪽의 설정을 따른다."
summary:
  - label: 문제
    text: CI를 통과한 쿠폰 코드가 실제 서버에서는 목록 조회에 500을 냈고, 한국 시간대 컴퓨터에서는 쿠폰 시각이 9시간 어긋났다.
  - label: 해결
    text: 잠금을 원래 조회로 되돌리고 시각을 Instant로 통일했다. 테스트는 트랜잭션 없이, 한국 시간대에서도 돌게 했다.
  - label: 결과
    text: 두 조건을 CI에서도 시험하게 됐다. 잠그는 조회는 이름 규칙과 테스트로 함께 지킨다.
role: "쿠폰 기능 담당 — 두 버그의 원인 분석 · 수정 · 회귀 테스트([#195](https://github.com/Leave-421/alley-crm/pull/195) · [#314](https://github.com/Leave-421/alley-crm/pull/314)). 두 버그 모두 내가 만든 쿠폰 코드에 있었고, 팀원이 실제 서버와 자기 컴퓨터에서 먼저 발견해 알려 줬다."
---

LOCORI는 한 골목의 가게들이 함께 쓰는 예약 서비스다. 쿠폰 기능을 만들며 CI를 통과한 코드를 머지했는데, 팀원이 실제로 실행해 보니 버그가 있었다. 그것도 하루 사이에 두 번이었다. 원인은 서로 달랐지만 둘 다 **테스트 환경이 실제와 달라서** 보이지 않았다. 버그를 고친 과정과, CI가 왜 놓쳤는지를 정리한다.

## 문제: 초록불인데 깨져 있었다

| | 실제로 일어난 일 | CI |
|---|---|---|
| 쿠폰 목록 | 예약 화면의 「쓸 수 있는 쿠폰」 조회가 `500` | 통과 |
| 쿠폰 시각 | 한국 시간대 컴퓨터에서 9시간 어긋남 | 통과 |

당시 내 컴퓨터에는 Docker가 없어서, MySQL을 띄우는 통합 테스트는 CI에만 맡기고 있었다. CI가 놓치면 나도 알 방법이 없었다.

### 지켜야 할 기준

- 목록 조회는 잠그지 않고, 예약 신청의 쿠폰 조회는 반드시 잠근다.
- 서버 시간대가 무엇이든 저장한 시각과 읽은 시각이 같다.
- 이번에 CI가 놓친 조건을 CI에서도 시험한다.

## 해결 과정

### 1. 잠금이 옆 메서드로 옮겨 갔다

예약을 신청할 때는 같은 쿠폰이 두 예약에 쓰이지 않도록 쿠폰 행을 잠근다. 그런데 상인회 쿠폰을 더하면서 새 조회 메서드를 **잠금 어노테이션과 원래 메서드 사이**에 끼워 넣었다.

```java
// CouponRepository — 고치기 전
/** 예약 신청의 쿠폰: 이 회원의 것만 찾고 행을 잠근다. */
@Lock(LockModeType.PESSIMISTIC_WRITE)
/** 예약 화면 목록 */
List<Coupon> findByCustomerIdAndIssuerKindAndStatusAndExpiresAtAfter(
        Long customerId, CouponIssuer issuerKind,
        CouponStatus status, Instant now);

// (다른 조회 하나)

Optional<Coupon> findWithLockByIdAndCustomerId(Long id, Long customerId);
```

`@Lock`은 바로 다음 메서드에 붙는다. 한 번의 실수로 두 가지가 깨졌다.

- **목록 조회**에 잠금이 붙었다. 읽기 전용 트랜잭션에서 `SELECT … FOR UPDATE`가 나가 `500`이 났다.
- **예약 신청**에서는 잠금이 빠졌다. 같은 쿠폰으로 동시에 신청하면 둘 다 통과할 수 있는 상태였다.

500은 화면을 열면 보이지만, 빠진 잠금은 오류도 내지 않는다. 500이 나지 않았다면 더 늦게 알았을 것이다.

### 2. 테스트의 트랜잭션이 500을 가렸다

목록 조회에는 이미 테스트가 있었다. 그런데도 통과한 이유는 테스트 클래스에 붙은 `@Transactional`이었다.

```text
실제 서버   읽기 전용 트랜잭션 → SELECT … FOR UPDATE → 500
테스트      쓰기 트랜잭션 (테스트가 먼저 엶)
             └ 읽기 전용 서비스가 여기에 합류 → FOR UPDATE 통과
```

`@Transactional`을 붙인 테스트는 끝나면 데이터를 되돌려 줘서 편하다. 대신 서비스가 여는 트랜잭션이 테스트의 트랜잭션에 합류해, **서비스에 적힌 「읽기 전용」이 시험되지 않는다.**

잠금을 원래 자리로 돌려놓고, 테스트를 두 개 더했다. 하나는 테스트 트랜잭션 없이 목록을 조회한다.

```java
// CouponDownloadCommitTest
@Test
void 예약_화면의_사용_가능한_쿠폰은_읽기_전용_트랜잭션에서_잠그지_않고_읽는다() {
    service.download(account, exposure());

    assertThat(applyService.usable(account, targetStore).items())
            .hasSize(1);
}
```

다른 하나는 잠금의 위치를 본다. 잠그는 조회는 이름에 `WithLock`을 넣기로 정하고, **이름과 어노테이션이 어긋나면 실패**하게 했다. DB 없이 돌기 때문에 내 컴퓨터에서도 바로 확인할 수 있다.

```java
// CouponRepositoryLockTest (줄임)
assertThat(methods)
        .filteredOn(m -> !m.getName().contains("WithLock"))
        .allSatisfy(m -> assertThat(m.getAnnotation(Lock.class))
                .as(m.getName()).isNull());
```

Spring Data는 `find`와 `By` 사이의 단어를 무시하므로, 이름을 바꿔도 실행되는 쿼리는 같다.

### 3. CI는 UTC, 팀원 컴퓨터는 한국 시간

시각 버그는 이보다 하루 먼저 나왔다. 한국 시간대로 설정된 팀원의 컴퓨터에서 쿠폰 테스트 2개가 실패했다.

쿠폰 시각은 시간대 정보가 없는 `LocalDateTime`이었고, 저장하고 읽는 길이 두 가지였다.

| 길 | `LocalDateTime` 09:00을 저장하면 |
|---|---|
| JPA (쿠폰 저장) | 서버 시간대의 09:00으로 보고 UTC로 바꿈 → 한국이면 **00:00** |
| JdbcTemplate (30일 제한 계산) | 바꾸지 않음 → 09:00 |

두 길을 섞어 쓰니 한국 시간대에서는 30일 제한, 만료 판단, 응답 시각이 모두 9시간 틀어졌다. CI 서버는 시간대가 UTC라 바꿀 시차가 0이었고, 그래서 늘 통과했다.

쿠폰과 쿠폰 행사의 시각을 `Instant`로 바꿨다. `Instant`는 시간대와 상관없이 한 시점을 가리켜서 서버 설정에 따라 달리 해석될 여지가 없다. 팀원이 만든 예약 쪽이 이미 이 방식이라 같은 기준으로 맞췄다. SQL로 직접 읽는 곳은 원래 맞았으므로, DB 값과 `Instant`가 만나는 경계에서만 바꿨다.

테스트에서는 서버 시간대를 일부러 한국으로 바꾼다.

```java
// CouponTimeZoneTest
@BeforeEach
void seoul() {
    original = TimeZone.getDefault();
    TimeZone.setDefault(TimeZone.getTimeZone("Asia/Seoul"));
    // … 테스트 데이터 준비
}
```

이제 CI가 UTC여도 JPA로 쓴 시각을 SQL로 읽고, SQL로 넣은 시각을 JPA로 읽어 서로 같은지 확인한다.

## 결과

| | Before | After |
|---|---|---|
| 쿠폰 목록 조회 | `500` | 잠그지 않고 조회 |
| 예약 신청의 쿠폰 조회 | 잠금 빠짐 | 행을 잠금 |
| 한국 시간대의 쿠폰 시각 | 9시간 어긋남 | UTC 기준으로 같음 |
| 목록 테스트 | 테스트의 쓰기 트랜잭션 안 | **트랜잭션 없이도 실행** |
| 시각 테스트 | CI의 UTC에서만 | **한국 시간대로도 실행** |

API 응답 모양과 DB 구조는 바꾸지 않았다.

> 확인 환경: 통합 테스트는 GitHub Actions의 Testcontainers MySQL, 잠금 위치 테스트는 로컬에서도 실행. 500을 고친 뒤 실제 화면을 내가 직접 띄워 보지는 못했고, 같은 조건의 테스트로 확인했다.

## 마치며

### 남은 과제

- **이름 규칙은 쿠폰 저장소에만 걸려 있다.** 같은 실수가 다른 곳에 있는지 백엔드 전체를 한 번 찾아봤고 없었지만, 자동으로 막는 것은 `CouponRepository`뿐이다.
- **다른 테스트에는 `@Transactional`이 남아 있다.** 모두 걷어내지 않고, 트랜잭션 설정 자체가 중요한 곳만 커밋까지 하는 테스트로 나눴다.

### 배운 점

- CI 통과는 「코드가 맞다」가 아니라 「CI의 조건에서는 맞다」는 뜻이었다.
- 버그를 고칠 때 「왜 틀렸나」와 함께 「왜 테스트가 못 잡았나」를 물어야 다음 버그까지 막을 수 있다.
