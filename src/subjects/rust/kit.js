// Rust 레슨들이 함께 쓰는 배치와 도구. 예시는 친구들이 함께 쓰는 여행 일기장이다. 코드는 rustc로 컴파일해 확인했다
import { actors } from '../kit.js';

export const { place, line, split, call, back, give, round, say } = actors({
  민지: 'minji', 준호: 'junho', 공격자: 'attacker', 일기장: 'docs', 컴파일러: 'controller', '일기 앱': 'server', 자물쇠: 'cache',
  '스레드 1': 'serverB', '스레드 2': 'serverC', 'C 라이브러리': 'gateway', '안전한 겉': 'firewall', 파일: 'file', 사진첩: 'registry',
});
export const legend = { ask: '빌려 달라', answer: '돌려줌', write: '넘겨줌' };
// 컴파일러가 막은 줄을 카드로 보여 준다. rows는 [코드, 시각, 설명, 상태]
export const checked = (title, ...rows) => ({ title, lines: rows.map(([text, at, note = '', state = 'new']) => ({ cells: [text], at, note, state })) });
