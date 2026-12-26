// Git 레슨들이 함께 쓰는 배치와 도구
import { write } from '../../story.js';
import { fork, row } from '../kit.js';

export const legend = { ask: '명령', answer: '답', write: '파일과 커밋' };
export const push = write;

// 작업 폴더 → 스테이지 → 저장소
export const AREAS = { ...row('file', 'stage', 'db'), labels: { file: '작업 폴더', db: '저장소' } };
// 원격 저장소 하나를 두 사람이 함께 쓴다
export const TEAM = { ...fork('server', 'laptop', 'laptopB'), labels: { server: '원격 저장소', laptop: '민지', laptopB: '준호' } };
export const REMOTE = { ...row('laptop', 'server'), labels: { laptop: '내 저장소', server: '원격 저장소' } };

// 커밋 블록. 마지막 칸은 부모 커밋이라 joins로 이을 수 있다. at이 없으면 처음부터 있다.
export const commit = (id, parent, at, state = 'new') => ({ cells: parent ? [id, parent] : [id], tile: id, ...(at == null ? {} : { at, state }) });
// 커밋이나 HEAD를 가리키는 이름표. 둘째 칸은 가리키는 커밋이다
export const pointer = (name, id, more) => ({ cells: [name, id], tile: name, tone: 'gold', ...more });
export const commits = (lines) => ({ label: '커밋', at: [0, 0], back: true, lines });
export const line = (...ids) => ids.map((id) => commit(id));
export const main = (lines, slots) => ({ label: 'main', at: [0, 0], back: true, lines, slots });
// main의 n번째 커밋 다음 자리에서 갈라져 앞쪽에 놓이는 브랜치
export const branch = (label, n, lines, slots) => ({ label, at: [n * 62, 190], lines, slots });
// 브랜치의 첫 커밋에서 main의 둘째 커밋으로 가는 선
export const OFF = { from: [0, 0], to: [1, 1], at: 0.2 };
