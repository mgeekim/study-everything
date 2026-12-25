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
4. 표 연결하기: 외래키와 JOIN
5. 묶어서 묻기: GROUP BY, HAVING, LIMIT, LIKE, NULL, 실행 순서
6. 표 설계하기: 다대다, 제약 조건, 정규화, 구조 바꾸기
7. 안전하고 빠르게: 트랜잭션, 인덱스
8. 여럿이 함께 쓰는 DB: ACID, 잠금, 격리 수준, 커넥션 풀, 복제와 백업, 권한
9. 실제로 쓰기: 앱에서 연결, SQL 인젝션, SQL과 NoSQL 선택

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

## 안드로이드 카메라 학습 순서 (모두 완료)

1. 한눈에 보는 카메라 시스템: 층과 프로세스, 요청과 이미지의 길
2. 앱에서 카메라 쓰기: CameraX와 Camera2, 권한, 열기, 세션, 반복 요청
3. 화면에 맞추기: CameraX, 회전, 비율, 분석, 플래시, 손떨림 보정
4. 프레임워크와 서비스: Binder, AIDL, 검사, 우선순위, 앱이 죽었을 때
5. 요청과 결과: 템플릿, 겹쳐서 처리하기, 촬영 시각으로 짝 맞추기, 실패
6. 이미지가 지나가는 길: 버퍼, BufferQueue, 펜스, 스트림 조합
7. HAL: Provider, Device, Session, 시간 약속, 보안 경계, 기기 등급
8. 프레임워크와 HAL 속: 메타데이터, 제조사 태그, 처리 단계, 튜닝, 발열
9. 드라이버, 센서, ISP: 베이어, 롤링 셔터, I2C와 CSI-2, 펌웨어
10. 시스템에 등록되기까지: 장치 트리, 드라이버, init, VINTF, SELinux
11. 3A: 노출, 초점, 색, 트리거와 상태
12. 사진과 동영상: 셔터 지연, ZSL, HDR과 야간 모드, 인코더
13. 여러 개의 카메라: 논리 카메라와 물리 카메라, 줌, 동시 사용
14. 문제 찾기와 성능: dumpsys, 오류 코드, 시작 시간, VTS와 CTS와 ITS

카메라 코드와 adb 명령은 테스트가 실행하지 않는다. 고칠 때는 AOSP의 AIDL 파일과 공식 문서를 대조한다.
"FW"는 줄여 쓰지 않고 프레임워크와 펌웨어로 나눠 적는다.
