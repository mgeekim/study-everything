# Study Everything

움직이는 그림으로 여러 주제의 개념을 배우는 웹앱. 대상은 그 주제를 처음 접하는 사람이다.
스타일은 https://designed-to-scale.vercel.app/ 를 참고하되 코드·그림·문구는 직접 만든다. 라이브러리 없이 SVG와 `requestAnimationFrame`으로 움직이는 정적 사이트다.

## 화면

홈 `#/`(주제 목록) → 주제 `#/database`(레슨 목록) → 레슨 `#/database/why/3`(단계)

## 구조

- `src/subjects/<주제>/`: 주제 정보(`index.js`)와 레슨 데이터
- `src/story.js`: 이야기 시간표 도구 / `src/things.js`: 무대에 놓는 물체 / `src/iso.js`: 도형
- `src/stage.js`: 재생 / `src/lesson.js`: 레슨 화면 / `src/pages.js`: 홈과 주제 화면 / `src/main.js`: 주소

화면은 이야기 시각 `t`만으로 정해진다. 새 움직임도 이 원칙을 지키면 멈춤·다시 보기·건너뛰기가 그대로 동작한다.

## 주제나 레슨을 추가하려면

1. `src/subjects/<주제>/index.js`에 `id, title, summary, color, art, lessons, soon`을 적고 `src/subjects/index.js`에 더한다.
2. 레슨 파일은 `database/why.js`처럼 `id, title, summary, legend, steps`를 내보낸다.
3. 필요한 물체가 없으면 `src/things.js`에 더한다. `npm test`가 새 레슨의 연결선·점·주소도 검사한다.
4. 데이터베이스 레슨의 `sql`은 테스트가 SQLite로 실행해, `check`가 있는 카드의 행과 같은지 확인한다. 표는 `trays`(`stack`이면 층으로 쌓음), 표 사이의 선은 `joins`, 여러 물체를 감싸는 점선 구역은 `zones`에 적는다.

## 데이터베이스 학습 순서 (모두 완료)

1. 왜 DB인가
2. 표 이해하기: 테이블·행·열·타입·기본키
3. SQL로 대화하기: SELECT/WHERE, 정렬·집계, INSERT/UPDATE/DELETE
4. 표 연결하기: 외래키와 JOIN, 테이블 설계
5. 안전하고 빠르게: 트랜잭션, 인덱스
6. 실제로 쓰기: 앱에서 연결, SQL 인젝션, SQL과 NoSQL 선택

## Docker 학습 순서 (모두 완료)

1. 왜 Docker인가: 환경 차이, 이미지, 컨테이너, 가상 머신과의 차이
2. 컨테이너 다루기: run/ps/stop/rm, 쓰기 층, logs/exec
3. 이미지 만들기: Dockerfile, 층과 캐시, .dockerignore, 멀티 스테이지
4. 연결하고 보관하기: 포트, 볼륨, 바인드 마운트, 네트워크
5. Compose로 한 번에: compose.yaml, 준비 확인, down과 -v
6. 실제로 쓰기: 레지스트리와 태그, 되돌리기, 비밀값, 권한, 오케스트레이션

Docker 명령은 테스트가 실행하지 않는다. 고칠 때는 공식 문서와 대조한다.

예제는 모두 온라인 서점(고객·책·주문)을 쓰고, 새 개념은 "이게 없으면 생기는 문제"를 먼저 보여 준다.
진도 저장과 SQL 실습은 아직 없다.
