import { answer, ask } from '../../story.js';
import { image, legend, marked, row, still, timeline } from './kit.js';

const BAYER = [['G', 'R', 'G', 'R', 'G', 'R'], ['B', 'G', 'B', 'G', 'B', 'G'], ['G', 'R', 'G', 'R', 'G', 'R']];
const TONE = { R: 'red', G: 'green', B: 'blue' };
const PARTS = { things: { sensor: [0, 0], driver: [-290, 0], isp: [0, -290] }, links: [['sensor', 'driver'], ['sensor', 'isp']] };
const STAGES = ['검은색 기준 맞추기', '렌즈 어두움 보정', '색 채우기', '잡음 줄이기', '색과 밝기 조정', '윤곽 다듬기'];
// 블록과 카드가 함께 쓰는 시각표: 센서의 i번째 줄, ISP의 i번째 단계
const exposed = (i) => [{ at: 0.5 + i * 0.4, state: 'checking', note: '노출 중' }, { at: 1.7 + i * 0.4, state: 'new', note: '읽음' }];
const treated = (i) => [{ at: 0.4 + i * 0.5, state: 'checking' }, { at: 0.9 + i * 0.5, state: 'new' }];

export const hardware = {
  id: 'hardware',
  title: '드라이버, 센서, ISP',
  summary: '빛이 숫자가 되고, 숫자가 사진이 되기까지',
  legend: { ...legend, ask: '제어' },
  steps: [
    {
      kind: '개념', short: '드라이버', title: '커널의 드라이버가 부품을 움직입니다',
      body: ['HAL은 하드웨어를 직접 만지지 않고 커널의 <strong>드라이버</strong>에 부탁합니다. 이때 부르는 함수가 <code>ioctl</code>입니다. 드라이버는 전원, 신호, 메모리를 다룰 권한이 있습니다.', '리눅스에는 카메라용 공통 틀인 <strong>V4L2</strong>(Video4Linux2)가 있어 많은 드라이버가 이를 바탕으로 합니다. 세부 구조는 칩 회사마다 다릅니다. 다른 그림에서는 드라이버를 빼고 HAL과 부품을 바로 잇기도 합니다.'],
      ...row('hal', 'driver', 'sensor'), packets: [ask('hal', 'driver', 0, '노출 설정'), ask('driver', 'sensor', 1.2, '노출 설정'), answer('sensor', 'driver', 2.6, '완료'), answer('driver', 'hal', 3.7, '완료')],
      cards: [{ title: '어디서 도나', cols: ['이름', '있는 곳'], lines: still(['HAL', '사용자 공간'], ['드라이버', '커널'], ['센서', '하드웨어']) }],
    },
    {
      kind: '개념', short: '빛을 숫자로', title: '센서의 화소는 한 가지 색만 봅니다',
      body: ['센서에는 빛의 양을 재는 화소가 빽빽합니다. 화소 위에 색 필터가 있어, 하나가 <strong>빨강, 초록, 파랑 중 하나</strong>만 잽니다.', '흔한 배치가 <strong>베이어 패턴</strong>입니다. 사람의 눈이 초록에 민감해 초록이 절반입니다. 이렇게 나온 가공 전 데이터를 <strong>RAW</strong>라고 합니다.'],
      things: {}, trays: BAYER.map((line, r) => ({ label: r === 2 ? '센서의 화소' : '', at: [0, r * 92], lines: line.map((c, i) => ({ cells: [c], tone: TONE[c], at: 0.3 + r * 0.3 + i * 0.12 })) })),
      cards: [{ title: '색 필터의 비율', cols: ['색', '비율'], lines: still(['초록 G', '1/2'], ['빨강 R', '1/4'], ['파랑 B', '1/4']) }],
    },
    {
      kind: '문제', short: '롤링 셔터', title: '위에서부터 한 줄씩 찍힙니다',
      body: ['폰의 센서는 대부분 모든 줄을 한꺼번에 찍지 않습니다. 윗줄부터 <strong>조금씩 늦게</strong> 노출하고 읽습니다. 이것을 <strong>롤링 셔터</strong>라고 합니다.', '그래서 빠르게 움직이는 물체가 기울어 보이고, 깜박이는 조명 아래에서 줄무늬가 생깁니다. 결과 정보의 <code>SENSOR_ROLLING_SHUTTER_SKEW</code>가 첫 줄과 마지막 줄의 시간 차이입니다.'],
      things: {}, trays: [{ label: '센서의 줄', at: [0, 0], lines: [1, 2, 3, 4, 5, 6].map((n, i) => ({ cells: [n], then: exposed(i) })) }],
      cards: [{ title: '줄마다 다른 시각', lines: [1, 2, 3, 4, 5, 6].map((n, i) => ({ text: `${n}번째 줄`, then: exposed(i) })) }],
    },
    {
      kind: '개념', short: '두 가지 선', title: '명령과 이미지는 다른 선으로 갑니다',
      body: ['“노출을 이만큼 해”라는 명령은 작으므로 느린 제어선(<strong>I2C</strong>가 흔함)으로 보냅니다.', '쏟아지는 이미지 데이터는 <strong>MIPI CSI-2</strong> 같은 빠른 전용선으로 칩에 들어갑니다. 설정은 되는데 이미지가 안 나온다면, 두 길 중 한쪽만 문제일 수 있습니다.'],
      ...PARTS, packets: [ask('driver', 'sensor', 0, 'I2C'), ...[1.4, 1.8, 2.2, 2.6, 3].map((t) => image('sensor', 'isp', t, t === 1.4 ? 'CSI-2' : ''))],
      cards: [{ title: '두 가지 길', cols: ['길', '나르는 것'], lines: timeline([[['I2C', '설정 명령'], 1, '느려도 됨'], [['MIPI CSI-2', 'RAW 이미지'], 2.4, '빨라야 함']]) }],
    },
    {
      kind: '해결', short: 'ISP', title: 'ISP가 RAW를 사진으로 바꿉니다',
      body: ['<strong>ISP</strong>(이미지 신호 처리기)는 RAW를 눈에 익숙한 사진으로 바꾸는 전용 회로입니다. 화소마다 빠진 두 색은 주변 화소로 짐작해 채웁니다.', '일반 연산 장치로 하면 느리고 전기를 많이 쓰는 일을 실시간으로 해냅니다. 단계의 순서와 방법은 칩마다 다르고, 여기서 <strong>제조사의 화질 차이</strong>가 크게 납니다.'],
      things: {}, trays: [{ label: 'ISP의 단계', at: [0, 0], lines: STAGES.map((_, i) => ({ cells: [i + 1], then: treated(i) })) }],
      cards: [{ title: 'RAW에서 YUV까지 (예)', lines: STAGES.map((text, i) => ({ text: `${i + 1}. ${text}`, then: treated(i) })) }],
    },
    {
      kind: '개념', short: '펌웨어', title: '부품 안에도 작은 프로그램이 있습니다',
      body: ['<strong>펌웨어</strong>는 부품 안의 작은 프로세서에서 도는 프로그램입니다. 칩에 따라 ISP나 초점 모터, 손떨림 보정 장치에 들어 있습니다.', '드라이버가 켜질 때 펌웨어 파일을 부품에 올려 주는 경우도 있습니다. 드라이버와 펌웨어의 <strong>버전이 맞지 않으면</strong> 카메라가 열리지 않기도 합니다.'],
      ...row('hal', 'driver', 'isp'), legend: { ask: '제어', answer: '결과', write: '펌웨어 파일' }, packets: [ask('hal', 'driver', 0, '켜기'), image('driver', 'isp', 1.2, '펌웨어'), answer('isp', 'driver', 3, '준비됨'), answer('driver', 'hal', 4.1, '준비됨')],
      cards: [{ title: '프로그램이 도는 곳', cols: ['이름', '도는 곳'], lines: marked([[['드라이버', '폰의 CPU (커널)'], 1, '', ''], [['펌웨어', '부품 안의 프로세서'], 3, '올라감']]) }],
    },
    {
      kind: '개념', short: '켜는 순서', title: '켜는 순서를 지켜야 깨어납니다',
      body: ['센서는 전원만 넣는다고 바로 찍지 못합니다. 전원을 넣고, 박자를 맞추는 신호(클럭)를 넣고, 초기화하는 일을 <strong>정해진 순서와 간격</strong>으로 해야 합니다. 그 순서와 간격은 센서의 설명서에 있습니다.', '드라이버는 먼저 센서 안에 저장된 제품 번호를 읽어 <strong>맞는 부품인지</strong> 확인합니다. 여기서 막히면 카메라가 목록에 나타나지 않을 수 있습니다.'],
      ...row('driver', 'sensor'), packets: [ask('driver', 'sensor', 0, '전원'), ask('driver', 'sensor', 0.9, '클럭'), ask('driver', 'sensor', 1.8, '번호?'), answer('sensor', 'driver', 3, '번호'), ask('driver', 'sensor', 4.2, '시작')],
      cards: [{ title: '센서 깨우기 (흔한 예)', lines: timeline([['전원 넣기', 1], ['클럭 넣고 리셋 풀어 깨우기', 1.9], ['센서 번호 확인', 4], ['설정값 보내기', 4.6], ['이미지 내보내기 시작', 5.2]]) }],
    },
    {
      kind: '요약', short: '정리', title: '빛에서 사진까지',
      body: ['<dl class="terms"><dt>드라이버</dt><dd>커널에서 부품을 켜고 제어합니다</dd><dt>센서</dt><dd>빛을 재서 한 색씩 RAW로 내보냅니다</dd><dt>ISP</dt><dd>RAW를 실시간으로 사진으로 바꿉니다</dd><dt>펌웨어</dt><dd>부품 안에서 도는 프로그램입니다</dd></dl>', '이 부품들이 어떻게 안드로이드의 카메라 목록에 오르는지 다음 레슨에서 이어 봅니다.'],
      ...PARTS, packets: [ask('driver', 'sensor', 0, '노출 시작'), ...[1.2, 1.7, 2.2, 2.7].map((t) => image('sensor', 'isp', t, t === 1.2 ? 'RAW' : ''))],
    },
  ],
};
