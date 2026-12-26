// 네트워크 보안 레슨들이 함께 쓰는 배치와 도구
import { send } from '../../story.js';
import { row } from '../kit.js';

export const legend = { ask: '요청', answer: '응답', write: '공격자가 보낸 것' };
export const strike = (from, to, at, tag) => send(from, to, at, 'write', { tag });

// 내 컴퓨터와 상대 사이에 공격자가 끼어든 모양
export const MIDDLE = row('laptop', 'attacker', 'server');
// 바깥의 공격자, 방화벽, 안쪽의 서버
export const GUARDED = row('attacker', 'firewall', 'server');
