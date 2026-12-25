import { answer, ask } from '../../story.js';
import { frames, image, press, raw, roles, SCENE } from './kit.js';

// 미리보기는 뒤에서 계속 돌고 있으므로, 사진이 주인공인 단계에서는 화면을 빼고 저장할 파일을 놓는다
const { screen, ...rest } = SCENE.things;
const { sensor, ...core } = rest;
const BASE = [['camapp', 'service'], ['service', 'hal']];
const TAKE = { things: rest, links: [...BASE, ['hal', 'sensor']] };
const SAVE = { things: { ...rest, file: [-290, 0] }, links: [...TAKE.links, ['camapp', 'file']], labels: { file: '사진 파일' } };
const LANES = [['service', 'hal'], ['service', 'hal', -36], ['service', 'hal', 36]];

export const shoot = {
  id: 'shoot',
  title: '찍을 때 일어나는 일',
  summary: '낮과 밤, 인물, 연속 촬영, 동영상, 슬로 모션을 처음부터 끝까지',
  legend: SCENE.legend,
  steps: [
    {
      kind: '개념', short: '한 장 찍기', title: '밝은 낮, 셔터를 한 번 누릅니다',
      body: ['공원에서 셔터를 누릅니다. 앱은 <strong>사진 요청</strong> 하나를 보냅니다. 많은 폰의 HAL은 새로 찍지 않고, 방금 찍어 둔 장면 가운데 누른 순간과 가까운 것을 고릅니다. 이것을 ZSL(제로 셔터 랙)이라고 합니다.', '셔터 알림이 오면 앱은 “찰칵” 소리를 냅니다. 이어서 완성된 사진의 번호표가 오고, 앱이 파일로 저장합니다. 이 레슨에서는 뒤에서 계속 도는 미리보기를 줄이고 <strong>찍는 일만</strong> 그립니다.'],
      ...SAVE, packets: [raw(0), raw(0.6, ''), ...press(0, '사진'), answer('hal', 'service', 2.4, '셔터'), answer('service', 'camapp', 3.5, '셔터'), ...frames(3.8, 1, 0, '사진', 'camapp'), image('camapp', 'file', 6, '저장')],
      notes: [{ on: 'hal', at: 2.1, until: 3.7, text: '찍어 둔 장 고름' }],
      cards: roles(['센서', '큰 이미지를 계속 찍음', 0], ['앱', '사진 요청', 0.1], ['HAL', '알맞은 장을 골라 JPEG로', 2.1], ['앱', '“찰칵” 소리와 효과', 4.5], ['앱', '저장, 썸네일 바꾸기', 7]),
    },
    {
      kind: '개념', short: '플래시', title: '어두우면 한 번 비춰 보고 찍습니다',
      body: ['생일 케이크 앞, 방이 어둡습니다. 셔터를 누르면 바로 찍지 않습니다. 플래시가 켜졌을 때 얼마나 밝을지 모르기 때문입니다. 그래서 빛을 <strong>먼저 비춰 보고</strong> 밝기와 색을 정합니다(사전 측정).', '준비됐다는 답이 오면 앱이 사진을 요청하고, 노출에 맞춰 플래시가 터집니다. 셔터를 누르고 조금 뒤에 찍히는 까닭입니다. 사진이 돌아와 저장되는 길은 앞 단계와 같아 줄였습니다.'],
      ...TAKE, packets: [...press(0, '사전 측정'), raw(2.4, '비춘 장'), answer('hal', 'service', 3.7, '준비됨'), answer('service', 'camapp', 4.8, '준비됨'), ...press(5.9, '사진'), ask('hal', 'sensor', 8.1, '노출 시작')],
      notes: [{ on: 'sensor', at: 2.1, until: 3.4, text: '미리 비춤' }, { on: 'sensor', at: 9.1, text: '플래시 번쩍' }],
      cards: roles(['앱', '사전 측정 부탁', 0], ['HAL', '비춰 보며 밝기 결정', 2.1], ['앱', '준비된 뒤 사진 요청', 5.8], ['센서, 플래시', '함께 맞춰 찍음', 9.1]),
    },
    {
      kind: '개념', short: '야간 모드', title: '여러 장을 찍어 한 장으로 만듭니다',
      body: ['밤거리에서 야간 모드로 찍습니다. 플래시는 먼 건물까지 닿지 않습니다. 대신 <strong>여러 장을 찍어 겹칩니다</strong>. 겹치면 장마다 다르게 낀 잡음이 줄어듭니다.', '그동안 앱은 “폰을 움직이지 마세요”라고 알려 줍니다. 손이 조금 흔들려도 HAL이 장마다 위치를 맞춰 합칩니다. 그림은 HAL이 합치는 폰의 예이고, 앱이나 카메라 확장이 합치는 폰도 있습니다.'],
      ...TAKE, packets: [...press(0, '야간 사진'), ask('hal', 'sensor', 2.2, '여러 장'), raw(3.4), raw(3.9, ''), raw(4.4, ''), ...frames(6.5, 1, 0, '한 장', 'camapp')],
      notes: [{ on: 'camapp', at: 1, until: 5.4, text: '움직이지 마세요' }, { on: 'hal', at: 5.4, until: 6.4, text: '맞춰서 합침' }],
      cards: roles(['앱', '야간 사진 요청', 0], ['센서', '빛을 오래 모아 여러 장', 3.2], ['HAL', '위치를 맞춰 겹치기', 5.4], ['앱', '밝고 깨끗한 한 장', 8.6]),
    },
    {
      kind: '개념', short: '인물 사진', title: '두 렌즈로 배경만 흐립니다',
      body: ['친구를 인물 모드로 찍습니다. HAL은 광각과 망원으로 <strong>함께</strong> 찍습니다. 두 눈처럼 떨어진 두 렌즈의 차이로 무엇이 가깝고 먼지 알 수 있습니다.', '가까운 친구는 그대로 두고 먼 배경만 흐리게 만들어 사진 한 장으로 돌려줍니다. 렌즈 하나로 찍고 사람의 윤곽을 짐작하는 폰도 있고, 이 일을 앱이 하는 폰도 있습니다.'],
      things: { ...core, sensorB: sensor, sensorC: [0, -840] }, links: [...BASE, ['hal', 'sensorB'], ['hal', 'sensorC']], labels: { sensorB: '광각', sensorC: '망원' },
      packets: [...press(0, '인물 사진'), ask('hal', 'sensorB', 2.2, '함께 찍기'), ask('hal', 'sensorC', 2.2, '함께 찍기'), raw(3.4, 'RAW', 'sensorB'), raw(3.4, 'RAW', 'sensorC'), ...frames(6.7, 1, 0, '한 장', 'camapp')],
      notes: [{ on: 'hal', at: 4.4, until: 5.4, text: '거리 재기' }, { on: 'hal', at: 5.5, until: 6.6, text: '배경 흐리기' }],
      cards: roles(['앱', '인물 사진 요청', 0], ['두 렌즈', '같은 장면을 함께 찍음', 3.2], ['HAL', '차이로 거리 계산', 4.4], ['HAL', '먼 곳만 흐리게', 5.5], ['앱', '배경이 흐린 한 장', 8.8]),
    },
    {
      kind: '개념', short: '연속 촬영', title: '셔터를 꾹 누르면 묶음으로 찍습니다',
      body: ['강아지가 뛰어오릅니다. 셔터를 꾹 누르면 앱은 사진 요청 여러 개를 <strong>한 묶음</strong>으로 보냅니다(<code>captureBurst</code>). 묶음 중간에는 다른 요청이 끼어들지 않아 끊김 없이 이어 찍습니다.', '앞 장이 저장되기 전에 다음 장을 이미 찍고 있습니다. 앱이 받은 버퍼를 늦게 돌려주면 담을 곳이 없어 느려집니다. 그림은 세 장을 찍는 예입니다.'],
      ...SAVE, packets: [...press(0, '사진 3장'), ask('hal', 'sensor', 2.2, '이어 찍기'), raw(3.4), raw(3.9, ''), raw(4.4, ''), ...frames(4.5, 3, 0.5, '사진', 'camapp'), ...[0, 1, 2].map((i) => image('camapp', 'file', 6.7 + i * 0.5, i ? '' : '저장'))],
      cards: roles(['앱', '요청 3개를 한 묶음으로', 0], ['센서', '쉬지 않고 3장', 3.4], ['HAL', '장마다 사진으로 만듦', 4.4], ['앱', '받는 대로 저장', 6.6], ['파일', '사진 3장', 8.7]),
    },
    {
      kind: '문제', short: '연달아 누르기', title: '저장이 늦으면 다음 사진이 기다립니다',
      body: ['이번에는 셔터를 빠르게 여러 번 누릅니다. 누를 때마다 사진 요청이 하나씩 가고, 요청은 버려지지 않고 <strong>차례로 줄을 섭니다</strong>. 그런데 사진을 담을 버퍼는 개수가 정해져 있습니다. 앱이 저장을 마치고 버퍼를 돌려줘야 다음 사진을 담습니다.', '그래서 나중에 누른 것일수록 누른 순간보다 늦게 찍힙니다. 많은 앱은 밀린 사진이 많으면 <strong>셔터를 잠깐 막거나</strong>, 먼저 찍어 두고 화질 처리는 나중에 합니다. 버퍼를 돌려주는 길과 세 번째 사진의 저장은 그림에서 줄였습니다.'],
      ...SAVE, packets: [...press(0, '1번째'), ...press(0.7, '2번째'), ...press(1.4, '3번째'), raw(2.2, '1번째'), raw(2.9, '2번째'), ...frames(3.3, 1, 0, '1번째', 'camapp'), ...frames(4, 1, 0, '2번째', 'camapp'), image('camapp', 'file', 5.5, '1번째'), image('camapp', 'file', 6.2, '2번째'), raw(6.7, '3번째')],
      notes: [{ on: 'hal', at: 3.5, until: 6.6, text: '빈 버퍼 없음', tone: 'bad' }],
      cards: [{ title: '사진용 버퍼가 2개라면 (예)', cols: ['누른 순서', '사진'], lines: [
        { cells: ['1번째', '요청함'], at: 0, then: [{ at: 2.2, cells: ['1번째', '버퍼 1에 담음'], state: 'checking' }, { at: 6.5, cells: ['1번째', '저장, 버퍼 1 비움'], state: 'new' }] },
        { cells: ['2번째', '요청함'], at: 0.7, then: [{ at: 2.9, cells: ['2번째', '버퍼 2에 담음'], state: 'checking' }, { at: 7.2, cells: ['2번째', '저장, 버퍼 2 비움'], state: 'new' }] },
        { cells: ['3번째', '요청함'], at: 1.4, then: [{ at: 3.5, cells: ['3번째', '버퍼를 기다림'], state: 'bad' }, { at: 7.7, cells: ['3번째', '버퍼 1에 늦게 담음'], state: 'checking' }] },
      ] }],
    },
    {
      kind: '개념', short: '동영상 녹화', title: '빨간 버튼은 받을 곳을 더합니다',
      body: ['운동회에서 녹화 버튼을 누릅니다. 앱은 반복 요청의 받을 곳에 화면과 함께 <strong>인코더</strong>(이미지를 동영상으로 압축하는 장치)를 넣습니다. 그때부터 모든 장이 인코더로도 갑니다.', '압축한 영상은 <code>MediaRecorder</code> 같은 녹화 도구가 마이크 소리와 합쳐 파일로 만듭니다. 이미지가 앱의 코드를 거치지 않아 긴 영상도 감당합니다. 화면용 번호표와 소리는 그림에서 줄였습니다.'],
      things: { ...rest, codec: [-290, -280], file: [-290, 0] }, links: [...TAKE.links, ['service', 'codec'], ['codec', 'file']], labels: { file: '영상 파일' },
      packets: [...press(0, '녹화 시작'), raw(2.3), raw(2.9, ''), raw(3.5, ''), ...frames(3.4, 3, 0.6, '녹화용', 'codec'), ...[0, 1, 2].map((i) => image('codec', 'file', 5.7 + i * 0.6, i ? '' : '압축'))],
      cards: roles(['앱', '받을 곳에 인코더 추가', 0], ['HAL', '일정한 간격으로 찍게 함', 2.1], ['센서', '계속 찍음', 2.3], ['인코더', '받는 대로 압축', 5.5], ['파일', '영상이 길어짐', 6.7]),
    },
    {
      kind: '개념', short: '녹화 중 사진', title: '영상을 끊지 않고 한 장을 뽑습니다',
      body: ['녹화하는 중에 흰 셔터를 누릅니다. 앱은 <strong>한 장에만</strong> 받을 곳을 하나 더 적습니다. 그 장면은 한 번 찍혀 인코더와 앱 두 곳으로 갑니다. 녹화는 끊기지 않습니다.', '그러려면 화면용, 녹화용, 사진용 스트림을 <strong>미리 함께</strong> 만들어 두어야 합니다. 셋을 모두 크게 만들 수 없는 폰에서는 녹화 중 사진이 평소보다 작습니다.'],
      things: { ...rest, codec: [-290, -280] }, links: [['camapp', 'service', -24], ['camapp', 'service', 24], ...LANES, ['service', 'codec'], ['hal', 'sensor']],
      packets: [...press(0, '사진도').map((p) => ({ ...p, lane: p.from === 'camapp' ? -24 : -36 })), ...[0, 0.9, 1.8, 2.7, 3.6].map((at) => raw(at, at ? '' : 'RAW')), ...frames(1.1, 5, 0.9, '녹화용', 'codec'), { ...image('hal', 'service', 3.9, '사진용'), lane: 36 }, { ...image('service', 'camapp', 5, '사진용'), lane: 24 }],
      cards: roles(['인코더', '녹화를 계속함', 0], ['앱', '한 장에 사진도 부탁', 0.1], ['HAL', '한 장면을 두 곳에 담음', 3.7], ['앱', '사진을 받아 저장', 6], ['인코더', '빠진 장 없이 이어짐', 6.8]),
    },
    {
      kind: '개념', short: '슬로 모션', title: '빨리 찍어서 천천히 보여 줍니다',
      body: ['물풍선이 터지는 순간을 슬로 모션으로 찍습니다. 앱은 1초에 120장을 찍는 <strong>고속 촬영 세션</strong>을 새로 만듭니다. 요청도 여러 개씩 묶어 보내야 따라갈 수 있습니다.', '녹화용은 120장이 모두 인코더로 가고, 화면용은 그중 30장만 화면으로 가는 식입니다. 찍은 영상을 1초에 30장씩 틀면 4배 느려집니다. 지원하는 폰에서만 되고, 이 세션에서는 받을 곳이 두 개까지라 사진을 함께 찍을 수 없습니다.'],
      things: { ...SCENE.things, codec: [290, -280] }, links: [...BASE.slice(0, 1), ...LANES, ['service', 'screen'], ['service', 'codec'], ['hal', 'sensor']],
      packets: [...press(0, '120장/초'), ...[0, 1, 2, 3].map((i) => raw(2.3 + i * 0.3, i ? '' : 'RAW')), ...frames(3.4, 4, 0.3, '녹화용', 'codec', 36), ...frames(3.4, 1, 0, '화면용', 'screen', -36)],
      cards: [{ title: '1초 동안 (예)', cols: ['곳', '장 수'], lines: [['센서', '120장 찍음', 2.3], ['화면', '30장 보여 줌', 5.5], ['인코더', '120장 모두 압축', 6.4], ['재생', '30장씩 4초 동안', 6.8]].map(([a, b, at]) => ({ cells: [a, b], at, state: 'new' })) }],
    },
    {
      kind: '요약', short: '정리', title: '길은 같고, 부탁이 다릅니다',
      body: ['<dl class="terms"><dt>한 장, 플래시</dt><dd>찍어 둔 장에서 고르거나, 먼저 비춰 봅니다</dd><dt>야간, 인물</dt><dd>여러 장이나 두 렌즈의 이미지를 합칩니다</dd><dt>연속 촬영</dt><dd>요청을 묶어서 한꺼번에 보냅니다</dd><dt>동영상</dt><dd>받을 곳에 인코더를 더합니다</dd></dl>', '어떤 장면이든 요청은 앱에서 센서로 내려가고, 이미지는 센서에서 올라옵니다. 각 구성요소의 속이 궁금하다면 “안드로이드 카메라” 주제로 이어 가세요.'],
      ...SAVE, packets: [...press(0, '촬영 요청'), ask('hal', 'sensor', 2.2, '노출 시작'), raw(3.4), ...frames(4.5, 1, 0, '번호표', 'camapp'), image('camapp', 'file', 6.7, '저장')],
    },
  ],
};
