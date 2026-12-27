// LLM 앱 레슨들이 함께 쓰는 배치와 도구. 예시는 작은 캠핑장의 안내 앱이다
import { actors, stack } from '../kit.js';

// 이름표 → 물체. 파랑은 우리가 만드는 앱, 금색은 모델과 검사하는 문, 보라와 초록은 자료와 연결 부품, 회색은 바깥 서버
export const { place, line, split, call, back, give, pass, round, say, off } = actors({
  민지: 'minji', 준호: 'junho', 손님들: 'customer',
  '안내 앱': 'music', '여행 앱': 'browser', '손님 화면': 'browser', 모델: 'controller', '낱말 봇': 'scheduler',
  안내문: 'docs', '손님 후기': 'queue', '조각 창고': 'etcd', '내 파일': 'file', '요금 계산': 'ram',
  '값 검사': 'gateway', 확인하기: 'gateway', '한도 검사': 'gateway', '거르는 모델': 'svc', '분류하기': 'svc', '초안 쓰기': 'cpu',
  클라이언트: 'svc', '클라이언트 1': 'svc', '클라이언트 2': 'svcB', '예약 서버': 'server', '날씨 서버': 'serverB', '남의 서버': 'serverC',
});
export const legend = { ask: '부탁', answer: '답', write: '자료' };
// 모델이 한 번에 받는 글을 층으로 쌓는다. rows는 [글자, 나타나는 시각, 상태]
export const paper = (rows, at = [-290, -280], label = '모델이 받는 글') => stack(label, at, rows.map(([text, when, state = '']) => ({ cells: [text], state, ...(when == null ? {} : { at: when }) })));
