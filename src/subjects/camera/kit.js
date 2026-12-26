// 카메라 레슨들이 함께 쓰는 배치와 도구
import { ask, write } from '../../story.js';

export { fork, marked, process, row, still, timeline } from '../kit.js';

export const legend = { ask: '요청', answer: '결과', write: '이미지' };
// 이미지는 공유 메모리에 두고 번호표만 옮기는 그림
export const handles = { ...legend, write: '번호표' };
export const image = write;

// 요청은 층을 따라 내려가고, HAL이 채운 버퍼는 카메라 서비스가 받아 화면에 넘긴다
export const PREVIEW = {
  legend: handles,
  things: { camapp: [0, 0], service: [0, -280], hal: [0, -560], screen: [-290, -280] },
  links: [['camapp', 'service'], ['service', 'hal'], ['service', 'screen']],
};
// 앱의 부탁이 카메라 서비스를 거쳐 HAL에 닿는다
export const press = (at, tag) => [ask('camapp', 'service', at, tag), ask('service', 'hal', at + 1.1, tag)];
// HAL 바로 옆에 놓는 버퍼들
export const pool = (lines, label) => ({ label, lines, at: [-185 - (lines.length - 1) * 62, -280] });
// 첫 번호표가 at에 HAL을 떠나 at + 2.1에 받는 곳에 닿는다. lane은 HAL과 서비스 사이에서 스트림마다 다른 길을 쓸 때 적는다
export const frames = (at, count, gap, tag = '', to = 'screen', lane) => Array.from({ length: count }, (_, i) => at + i * gap).flatMap((t, i) => [{ ...image('hal', 'service', t, i ? '' : tag), lane }, image('service', to, t + 1.1, i ? '' : tag)]);
// 앱의 부탁을 받아 카메라 서비스가 스트림을 만들고 HAL이 준비하면 길이 하나씩 생기고, 번호표가 저마다의 길로 간다. 분석용과 사진용은 앱이 받는다.
// 부탁은 이미지가 아니라 함수 호출이므로 스트림과 다른 선(CALL)으로 가고, 전해지면 그 선은 사라진다.
const CALL = -48;
const LANES = { 화면용: ['screen', -16, 3.3], 분석용: ['camapp', 16, 3.6], 사진용: ['camapp', 48, 3.9] }; // 받는 곳, 자리, 길이 생기는 시각
export const STREAMS = {
  legend: { ask: '요청', write: '번호표' },
  // 이미지는 공유 메모리에 그대로 있다. HAL이 채우고(checking), 다 채우면(new) 번호표만 길을 지난다. 1번은 화면이 다 쓴 뒤 다시 채운다.
  trays: [{ label: '공유 메모리', back: true, at: [-340, -560], lines: [
    { cells: ['1번'], then: [{ at: 4.2, state: 'checking' }, { at: 4.8, state: 'new' }, { at: 7.4, state: '' }, { at: 7.6, state: 'checking' }, { at: 8.2, state: 'new' }] },
    { cells: ['2번'], then: [{ at: 5, state: 'checking' }, { at: 5.6, state: 'new' }] },
    { cells: ['3번'], then: [{ at: 5.8, state: 'checking' }, { at: 6.4, state: 'new' }] },
  ] }],
  things: PREVIEW.things,
  links: [['camapp', 'service', CALL, [-1, 3.3]], ['service', 'hal', CALL, [-1, 3.3]], ...Object.values(LANES).flatMap(([to, lane, at]) => [['service', 'hal', lane, [at]], ['service', to, to === 'camapp' ? lane : undefined, [at]]])],
  packets: [
    { ...ask('camapp', 'service', 0, '받을 곳 3개'), lane: CALL }, { ...ask('service', 'hal', 2.1, '스트림 3개'), lane: CALL },
    ...[['화면용', 1, 4.8], ['분석용', 2, 5.6], ['사진용', 3, 6.4], ['화면용', 1, 8.2]].flatMap(([name, no, at]) => {
      const [to, lane] = LANES[name];
      return [{ ...image('hal', 'service', at, `${name} ${no}번`), lane }, { ...image('service', to, at + 1.1, `${name} ${no}번`), ...(to === 'camapp' && { lane }) }];
    }),
  ],
  notes: [{ on: 'service', at: 1, until: 2.1, text: '스트림 만들기' }, { on: 'hal', at: 3.1, until: 4.2, text: '준비' }],
};
export const LAYERS = ['하드웨어', '커널', 'HAL', '서비스', 'Camera2 API', '앱'];
// 카메라 시스템의 층. 지금 다루는 층만 색을 바꾼다.
export const tower = (...now) => [{ label: '카메라 시스템', at: [0, 0], stack: true, lines: LAYERS.map((name) => ({ cells: [name], state: now.includes(name) ? 'new' : '' })) }];
