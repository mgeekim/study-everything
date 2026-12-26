import { answer, ask } from '../../story.js';
import { image, legend, marked, row, still, timeline } from './kit.js';

const LOOP = { things: { hal: [0, 0], sensor: [0, -290], isp: [-290, -290] }, links: [['hal', 'sensor'], ['sensor', 'isp'], ['isp', 'hal']] };
const LINE = row('camapp', 'service', 'hal');

export const aaa = {
  id: 'aaa',
  title: '3A: 초점, 노출, 색',
  summary: '카메라가 스스로 보고, 재고, 고치는 고리',
  legend,
  steps: [
    {
      kind: '개념', short: '세 가지 자동', title: '셔터를 누르기 전에 이미 일하고 있습니다',
      body: ['사진이 또렷하고, 알맞게 밝고, 색이 자연스러우려면 세 가지를 맞춰야 합니다. 이름이 모두 A(Auto)로 시작해 <strong>3A</strong>라고 부릅니다.', '3A 계산은 HAL 쪽이 맡습니다. 앱은 방법을 고르거나 “여기에 맞춰 줘”라고 부탁하고, <strong>지금 상태</strong>를 결과로 받습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '3A 자동'), ask('service', 'hal', 1.1, '3A 자동'), answer('hal', 'service', 2.5, '3A 상태'), answer('service', 'camapp', 3.6, '3A 상태')],
      cards: [{ title: '3A', cols: ['이름', '맞추는 것', '움직이는 것'], lines: still(['AF', '초점', '렌즈 위치'], ['AE', '밝기', '노출, 감도'], ['AWB', '색', '색 보정값']) }],
    },
    {
      kind: '개념', short: '고리', title: '재고, 계산하고, 다시 찍습니다',
      body: ['ISP가 이미지를 처리하면서 밝기와 선명도 같은 <strong>통계</strong>를 뽑습니다. 3A가 통계를 보고 다음 장의 설정을 정해 센서에 보냅니다.', '이 고리가 미리보기 내내 돕니다. 어두운 곳으로 들어갔을 때 화면이 서서히 밝아지는 것이 이 고리가 도는 모습입니다.'],
      ...LOOP, packets: [0, 3.4].flatMap((d) => [ask('hal', 'sensor', d, '새 설정'), image('sensor', 'isp', d + 1.1, 'RAW'), answer('isp', 'hal', d + 2.2, '통계')]),
      cards: [{ title: '한 바퀴', lines: timeline([['센서: 새 설정으로 찍기', 1], ['ISP: 통계 뽑기', 2.1], ['3A: 다음 설정 계산', 3.2], ['다시 처음으로', 3.4, '반복', 'checking']]) }],
    },
    {
      kind: '개념', short: 'AE', title: '노출: 빛을 얼마나 모을까',
      body: ['밝게 하는 방법은 둘입니다. <strong>오래 모으면</strong> 움직임이 흐려지고, <strong>신호를 키우면</strong>(감도) 잡음이 늘어납니다. AE는 둘 사이에서 균형을 잡습니다.', '맞추는 동안은 <code>SEARCHING</code>, 알맞은 값을 찾으면 <code>CONVERGED</code>입니다. 한 번에 바꾸지 않고 나눠 가는 것은 화면이 번쩍이지 않게 하기 위해서입니다.'],
      ...LOOP, packets: [0, 3.2].flatMap((d) => [ask('hal', 'sensor', d, '더 밝게'), image('sensor', 'isp', d + 1, 'RAW'), answer('isp', 'hal', d + 2, '밝기 통계')]),
      cards: [{ title: '어두운 방에 들어갔을 때 (예)', cols: ['노출', '감도', '상태'], lines: timeline([[['10ms', '100', 'SEARCHING'], 0.2, '어두움', 'checking'], [['20ms', '200', 'SEARCHING'], 3, '조금 밝음', 'checking'], [['33ms', '400', 'CONVERGED'], 6.2, '알맞음']]) }],
    },
    {
      kind: '개념', short: 'AF', title: '초점: 렌즈를 어디에 둘까',
      body: ['화면을 누르면 앱은 그 위치와 함께 <strong>초점 시작 신호</strong>를 보냅니다. 렌즈가 움직이며 가장 또렷한 곳을 찾습니다.', '찾으면 <code>FOCUSED_LOCKED</code>, 못 찾으면 <code>NOT_FOCUSED_LOCKED</code>가 됩니다. 실패해도 끝은 납니다. 앱은 <strong>두 경우를 모두</strong> 기다려야 멈추지 않습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '여기에 초점'), ask('service', 'hal', 1.1, '여기에 초점'), answer('hal', 'service', 2.6, '찾는 중'), answer('service', 'camapp', 3.6, '찾는 중'), answer('hal', 'service', 4.6, '맞음'), answer('service', 'camapp', 5.6, '맞음')],
      code: 'r.set(CONTROL_AF_REGIONS, touched)\nr.set(CONTROL_AF_TRIGGER,\n  CONTROL_AF_TRIGGER_START)',
      cards: [{ title: 'AF 상태', lines: timeline([['INACTIVE', 0, '쉬는 중', ''], ['ACTIVE_SCAN', 2.2, '찾는 중', 'checking'], ['FOCUSED_LOCKED', 4.5, '맞고 고정됨']]) }],
    },
    {
      kind: '개념', short: 'AWB', title: '색: 흰 종이는 희게',
      body: ['전구 아래의 흰 종이는 실제로 노르스름합니다. 사람은 알아서 희게 느끼지만 센서는 본 대로 기록합니다.', '<strong>AWB</strong>(자동 화이트 밸런스)는 조명의 색을 짐작해 빨강과 파랑의 세기를 조절합니다. 3A가 보정값을 정하면 ISP가 이미지에 적용합니다. 한 가지 색이 화면을 가득 채우면 짐작이 빗나가기도 합니다.'],
      ...LOOP, packets: [image('sensor', 'isp', 0, '노르스름'), answer('isp', 'hal', 1.2, '색 통계'), ask('hal', 'isp', 2.8, '색 보정값')],
      cards: [{ title: '흰 종이의 색 (예)', cols: ['', '빨강', '초록', '파랑'], lines: timeline([[['보정 전', '220', '200', '140'], 1, '노란빛', 'checking'], [['보정 후', '200', '200', '200'], 3.8, '흰색']]) }],
    },
    {
      kind: '문제', short: '트리거 함정', title: '시작 신호는 한 번만 보냅니다',
      body: ['초점 시작 신호를 반복 요청에 넣어 두면, <strong>장마다 새로 시작하라는 뜻</strong>이 됩니다. 초점이 끝없이 다시 시작될 수 있습니다.', '신호는 <code>capture</code>로 한 장에만 담아 보냅니다. 반복 요청의 신호는 <code>IDLE</code>로 두세요. 반면 초점 방식이나 영역은 계속 유지되어야 하므로 반복 요청에도 넣습니다.'],
      things: {}, trays: [{ label: '반복에 넣음', at: [0, -210], back: true, lines: [1, 2, 3, 4, 5].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.4, state: 'bad' })) }, { label: '한 번만', at: [0, 0], lines: [1, 2, 3, 4, 5].map((n, i) => ({ cells: [n], at: 0.4 + i * 0.4, state: i ? '' : 'new' })) }],
      cards: [{ title: '장마다 담긴 신호', cols: ['방법', '1', '2', '3'], lines: timeline([[['반복에 넣음', '시작', '시작', '시작'], 1.2, '계속 다시', 'bad'], [['한 번만', '시작', '-', '-'], 1.6, '정상']]) }],
    },
    {
      kind: '개념', short: '플래시', title: '플래시와 손전등은 다르게 켭니다',
      body: ['<strong>플래시</strong>는 사진을 찍는 순간에 맞춰 터집니다. 어두울 때만 켤지, 항상 켤지는 노출 방식(<code>CONTROL_AE_MODE</code>)으로 정합니다.', '<strong>손전등</strong>(torch)은 계속 켜 두는 빛입니다. 카메라를 쓰는 중에는 요청에 적고, 쓰지 않을 때는 카메라를 열지 않고도 <code>setTorchMode</code>로 켤 수 있습니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '손전등 켜기'), ask('service', 'hal', 1.1, '손전등 켜기')], notes: [{ on: 'hal', at: 2.1, text: '빛을 계속 켬' }],
      cards: [{ title: '빛을 켜는 방법', cols: ['방법', '언제 켜지나'], lines: still(['ON_AUTO_FLASH', '어두울 때, 찍는 순간'], ['ON_ALWAYS_FLASH', '찍는 순간마다'], ['FLASH_MODE_TORCH', '요청이 도는 동안'], ['setTorchMode', '카메라를 안 열고도']) }],
    },
    {
      kind: '해결', short: '찍기 직전', title: '사진을 찍기 전에 한 번 더 잽니다',
      body: ['플래시를 쓰면 밝기와 색이 완전히 달라집니다. 그래서 찍기 직전에 <strong>사전 측정</strong>(precapture)을 합니다. 플래시를 미리 켜 보며 노출을 정하기도 합니다.', '초점을 고정하고, 사전 측정을 시작하고, 끝났다는 상태를 본 뒤 사진을 요청하는 것이 기본 순서입니다. CameraX는 이 순서를 대신해 줍니다.'],
      ...LINE, packets: [ask('camapp', 'service', 0, '초점 고정'), ask('service', 'hal', 1.1, '초점 고정'), ask('camapp', 'service', 2.3, '사전 측정'), ask('service', 'hal', 3.4, '사전 측정'), answer('hal', 'service', 4.7, '준비됨'), answer('service', 'camapp', 5.8, '준비됨'), ask('camapp', 'service', 7, '사진 요청'), ask('service', 'hal', 8.1, '사진 요청')],
      cards: [{ title: '사진 찍는 순서', lines: marked([['초점 고정', 2.1, '완료'], ['사전 측정', 4.7, '완료'], ['노출이 정해졌는지 확인', 6.8, '확인'], ['사진 요청', 9.1, '전달됨']]) }],
    },
    {
      kind: '요약', short: '정리', title: '쉬지 않고 도는 고리',
      body: ['<dl class="terms"><dt>AF</dt><dd>렌즈를 움직여 초점을 맞춥니다</dd><dt>AE</dt><dd>노출 시간과 감도로 밝기를 맞춥니다</dd><dt>AWB</dt><dd>조명의 색을 짐작해 되돌립니다</dd><dt>트리거와 상태</dt><dd>신호는 한 번 보내고, 상태를 보며 기다립니다</dd></dl>', '이제 준비가 끝났습니다. 셔터를 눌러 봅시다.'],
      ...LOOP, packets: [0, 3.2].flatMap((d) => [ask('hal', 'sensor', d, '새 설정'), image('sensor', 'isp', d + 1, 'RAW'), answer('isp', 'hal', d + 2, '통계')]),
    },
  ],
};
