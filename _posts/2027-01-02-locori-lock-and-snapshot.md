---
layout: post
title: "잠갔는데도 두 번 저장됐다 — 잠금 뒤에 남은 옛 스냅숏"
description: 중복 저장을 막으려고 행을 잠갔는데도 결과가 그대로였던 이유와, 격리 수준까지 바꿔 한 건으로 만든 과정
date: 2027-01-02 11:00:00 +0900
project: LOCORI
topic: 트랜잭션
tags: [MySQL, Spring, 트랜잭션, 동시성]
thumbnail: /assets/images/blog/locori-lock-and-snapshot.png
thumbnail_width: 1804
thumbnail_height: 872
thumbnail_alt: 잠긴 자물쇠 양옆에 똑같은 기록 카드가 겹쳐 있는 일러스트
key: "4건 → 1건"
key_label: 동시에 온 같은 기록
til:
  - title: "잠그고 기다렸는데 왜 옛날 값이 보일까? 트랜잭션 격리 수준"
    url: https://zoohiz.github.io/TIL/%EA%B0%9C%EB%85%90/2027/01/02/mysql-isolation-level-snapshot.html
    q: "차례를 기다렸는데 왜 옛날 값을 봤을까?"
    why: "뒤 요청은 앞 요청이 저장을 끝낸 뒤에 확인했다. 그런데도 「기록 없음」을 봤다."
    area: database
    icon: lock
    scene:
      - when: 앞 요청
        what: 행을 잠그고 기록을 저장한다
        result: "1건 저장"
      - when: 뒤 요청
        what: 기다렸다가 확인했는데 「기록 없음」
        result: "또 저장"
        bad: true
    reason: "잠금은 제대로 걸렸다. 문제는 뒤 요청이 **기다리기 전에 찍어 둔 옛 모습**을 보고 판단한 것이다. 이걸 모르면 본문에서 잠금만으로 왜 4건 그대로였는지, 왜 격리 수준까지 바꿨는지 알기 어렵다."
    points:
      - term: 스냅숏
        text: "트랜잭션이 보는 DB의 한순간 모습이다. 사진을 찍어 두고 그 사진만 보는 것과 같다."
      - term: 격리 수준
        text: "다른 사람이 바꾼 값을 언제부터 보여 줄지 정하는 설정이다. MySQL 기본값 `REPEATABLE READ`는 처음 찍은 사진을 끝까지 본다."
      - term: READ COMMITTED
        text: "조회할 때마다 그때까지 확정된 값을 새로 본다. 그래서 기다린 뒤에 앞 요청의 기록이 보인다."
summary:
  - label: 문제
    text: 추천 거절 · 다시 추천 기록은 한 번만 남아야 하는데, 8건을 동시에 보내면 종류마다 4건씩 남았다.
  - label: 해결
    text: 노출 행을 잠가 줄을 세우고, 잠근 뒤에 최신 기록이 보이도록 이 작업만 READ COMMITTED로 바꿨다.
  - label: 결과
    text: 잠금만 넣었을 때는 4건 그대로였고, 격리 수준까지 바꾸자 종류마다 1건이 됐다.
role: "추천 기능 담당 — 재현 · 원인 분석 · 수정 · 테스트([#377](https://github.com/Leave-421/alley-crm/pull/377))"
---

LOCORI는 식당을 예약한 손님에게 같은 골목의 다음 가게를 추천한다. 손님이 추천을 거절하거나 다시 추천을 누르면 그 사실을 한 번만 기록해야 하는데, 같은 요청이 동시에 오면 여러 건이 남았다. 행을 잠그면 끝날 줄 알았지만 **잠가도 결과는 똑같았다.** 왜 그랬는지와 어떻게 고쳤는지를 정리한다.

## 문제: 확인하고 저장하는 사이

기존 코드는 기록이 있는지 확인하고, 없으면 저장했다.

```java
// ExplorationRecordService.recordFeedback
if (!records.feedbackExists(exposureId, type)) {
    records.insertFeedback(exposureId, type, at);
}
```

요청이 하나씩 오면 맞는 코드다. 하지만 두 요청이 동시에 확인하면 둘 다 「없음」을 보고 둘 다 저장한다. 표에는 중복을 막는 유일 제약도 없었다.

같은 추천에 거절 4건과 다시 추천 4건, 모두 8건을 동시에 보내자 **8건이 전부 저장됐다.** 종류마다 1건이어야 하는데 4건씩 남은 것이다.

### 지켜야 할 기준

- 같은 추천 · 같은 종류의 기록은 동시에 와도 1건만 남는다.
- 여러 추천을 한꺼번에 보낼 때 순서가 달라도 교착이 생기지 않는다.
- 응답과 소유 확인은 그대로 둔다. 남의 추천이 하나라도 섞이면 아무것도 저장하지 않는다.

## 해결 과정

### 1. 무엇으로 막을까

| 선택지 | 판단 |
|---|---|
| 유일 제약 추가 | DB가 직접 막아 주지만 표 구조를 바꿔야 함. 표 변경은 다른 팀원 담당 |
| 노출 행 공유 잠금 | 두 요청이 함께 잡을 수 있어 막지 못함 |
| 기록 표를 잠그며 조회 | 아직 없는 행의 빈 구간을 잠가, 다른 추천의 저장끼리 교착될 수 있음 |
| **노출 행 쓰기 잠금** | 이미 있고 지우지 않는 행이라 줄을 세우는 기준으로 쓸 수 있음 |

「노출」은 어떤 가게를 추천했는지 남긴 행이다. 거절이나 다시 추천은 항상 노출 하나에 딸려 있으니, 이 행을 먼저 잠그면 같은 추천에 온 요청이 한 줄로 선다.

```java
// ExplorationRecordRepository.lockExposure
jdbc.queryForList(
        "SELECT id FROM recommendation_exposure"
                + " WHERE id = ? FOR UPDATE",
        Long.class, exposureId);
```

### 2. 기다렸는데도 못 봤다

잠금을 넣고 다시 돌렸다. 뒤 요청은 분명히 앞 요청이 끝날 때까지 기다렸다. 그런데도 결과는 **그대로 4건씩**이었다.

원인은 잠금보다 먼저 실행되는 조회에 있었다. 이 작업은 잠그기 전에 「이 노출이 이 손님의 것인가」를 일반 `SELECT`로 확인한다.

MySQL의 기본 격리 수준인 REPEATABLE READ에서는 트랜잭션이 **처음 읽은 순간의 모습**을 끝까지 본다. 이 모습을 스냅숏이라고 한다.

```text
앞 요청   확인 → 잠금 → 기록 없음 → 저장 → 커밋
뒤 요청   확인 → 잠금 대기 ─────────────────→ 잠금 → 기록 없음?! → 저장
          └ 스냅숏이 여기서 정해진다
```

뒤 요청은 앞 요청이 커밋한 뒤에 잠금을 얻었지만, 기록이 있는지 볼 때는 **잠금을 기다리기 전의 스냅숏**을 봤다. 줄은 제대로 섰는데 옛날 장부를 보고 판단한 셈이다.

### 3. 이 작업만 READ COMMITTED로

READ COMMITTED에서는 조회할 때마다 그 시점까지 커밋된 값을 본다. 그래서 잠금을 얻은 뒤의 확인이 앞 요청의 기록을 볼 수 있다.

```java
// ExplorationRecordService.recordFeedback (줄임)
@Transactional(isolation = Isolation.READ_COMMITTED)
public void recordFeedback(String type, List<Long> exposureIds,
        Long customerId) {
    // … 소유 확인: 하나라도 남의 것이면 404

    // 보낸 순서와 상관없이 ID 오름차순으로 잠근다
    exposureIds.stream().sorted().forEach(records::lockExposure);

    // 잠근 뒤에 최신 기록을 확인한다
    for (long exposureId : exposureIds) {
        if (!records.feedbackExists(exposureId, type)) {
            records.insertFeedback(exposureId, type, at);
        }
    }
}
```

[행사 알림을 저장할 때](/2026/12/26/locori-bulk-notification.html)도 READ COMMITTED를 썼지만 이유는 다르다. 그때는 불필요한 잠금을 **피하려고**, 이번에는 잠근 뒤 **최신 값을 보려고** 바꿨다.

### 4. 순서를 고정해 재현하기

동시 요청 테스트는 운 좋게 통과할 수 있다. 그래서 앞 요청을 「기록 없음」을 확인한 직후에 멈춰 세우고, 그 사이에 뒤 요청을 보내는 테스트를 만들었다. 문제가 되는 순서가 매번 똑같이 만들어진다. 표의 「둘 다」는 잠금과 READ COMMITTED를 함께 넣은 최종 코드다.

| 상황 | 수정 전 | 잠금만 | 둘 다 |
|---|---:|---:|---:|
| 확인과 저장 사이에 같은 요청 | 2건 | 2건 | **1건** |
| 두 종류 8건 동시 (종류마다) | 4건 | 4건 | **1건** |
| 추천 3개씩 8건 동시 (추천마다) | 8건 | 8건 | **1건** |

마지막 줄은 추천 3개를 정순과 역순으로 섞어 보낸 경우다. 정렬이 정말 필요한지도 확인했다. 정렬을 잠시 빼자 역순 테스트 두 건이 교착으로 실패했고, 되돌리니 통과했다.

## 결과

| | Before | After |
|---|---|---|
| 동시에 온 같은 기록 | 온 만큼 저장 | **1건** |
| 뒤에 온 요청 | 기다리지 않음 | 앞 요청이 끝난 뒤 확인 |
| 여러 추천을 역순으로 보낼 때 | — | 교착 없음 |
| API · 표 구조 | | 그대로 |

전체 백엔드 테스트 684개가 통과했다.

> 측정 환경: 로컬 Windows · Testcontainers MySQL 8.4, 실제로 커밋하는 테스트. 잠금 때문에 늘어난 응답 시간은 재지 않았다.

## 마치며

### 남은 과제

- **유일 제약이 더 확실하다.** 지금은 이 메서드를 거칠 때만 막힌다. 다른 코드가 표에 직접 저장하면 중복이 생길 수 있어, 표를 바꿀 기회가 있으면 제약을 더하는 것이 좋다.
- **MySQL에서만 확인했다.** 배포에 쓰는 TiDB에서 같은 테스트를 돌려 보지는 않았다.

### 배운 점

- 잠금은 **순서**를 정해 줄 뿐, **무엇을 보는지**는 격리 수준이 정한다. 둘을 따로 확인해야 했다.
- 「잠금만 넣은 상태」를 따로 재 보지 않았다면, 격리 수준을 왜 바꿔야 하는지 설명하지 못했을 것이다.
