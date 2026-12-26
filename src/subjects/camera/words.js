import { answer, ask } from '../../story.js';
import { fork, frames, image, legend, press, PREVIEW, process, row, still, STREAMS, tower } from './kit.js';

const FLOW = [{ at: 0.4, state: 'checking', note: '노출' }, { at: 1.4, state: 'checking', note: '읽기' }, { at: 2.4, state: 'checking', note: '처리' }, { at: 3.4, state: 'new', note: '완료' }];
const flow = (i) => FLOW.map((f) => ({ ...f, at: f.at + i })); // i번째 프레임은 i초 늦다

export const words = {
  id: 'words',
  title: '시스템의 기본 용어',
  summary: '프로세스, 커널, AOSP, 인터페이스, 버퍼, 스트림, 파이프라인',
  legend,
  steps: [
    {
      kind: '개념', short: '프로세스', title: '따로 실행되는 프로그램입니다',
      body: ['<strong>프로세스</strong>는 실행 중인 프로그램 하나입니다. 저마다 메모리가 나뉘어 있어 남의 것을 함부로 볼 수 없습니다. 그래서 다른 프로세스가 맡은 일이 필요하면 직접 하지 않고 부탁합니다.', '<strong>스레드</strong>는 한 프로세스 안에서 일하는 흐름입니다. 여러 개를 두면 화면을 그리면서 이미지도 받을 수 있습니다.'],
      ...row('camapp', 'service', 'hal'), zones: [process('앱 프로세스', 0), process('cameraserver', 1), process('HAL 프로세스', 2)],
      packets: [ask('camapp', 'service', 0.3, '부탁'), ask('service', 'hal', 1.5, '부탁')],
      cards: [{ title: '차이', cols: ['', '메모리'], lines: still(['프로세스끼리', '나뉘어 있음'], ['스레드끼리', '함께 씀']) }],
    },
    {
      kind: '개념', short: '커널', title: '하드웨어를 맡은 운영체제의 중심',
      body: ['<strong>커널</strong>은 메모리와 하드웨어를 직접 다루는 운영체제의 중심입니다. 안드로이드는 리눅스 커널을 씁니다. 커널 안에는 부품마다 그 부품을 다루는 코드가 있는데, 이것이 <strong>드라이버</strong>입니다.', '앱, 카메라 서비스, HAL은 커널 바깥에서 돕니다. 이곳을 <strong>사용자 공간</strong>이라 하고, 하드웨어가 필요하면 커널에 부탁합니다.'],
      ...row('hal', 'driver', 'sensor'), zones: [process('사용자 공간', 0), process('커널', 1)],
      packets: [ask('hal', 'driver', 0.3, '부탁'), ask('driver', 'sensor', 1.5, '신호')],
      cards: [{ title: '어디서 도나', cols: ['곳', '있는 것'], lines: still(['사용자 공간', '앱, 카메라 서비스, HAL'], ['커널', '드라이버']) }],
    },
    {
      kind: '개념', short: 'AOSP', title: '누구나 볼 수 있는 안드로이드 소스',
      body: ['<strong>AOSP</strong>(Android Open Source Project)는 공개된 안드로이드 소스 코드입니다. Camera2 API와 카메라 서비스의 코드, 그리고 HAL이 지켜야 할 약속이 여기 있습니다.', '제조사는 이 코드를 받아 자기 폰에 맞게 고치고, <strong>HAL과 드라이버</strong>를 채웁니다. 이 부분은 공개되지 않는 것이 많습니다.'],
      things: {}, trays: tower('Camera2 API', '서비스'),
      cards: [{ title: '코드가 있는 곳', cols: ['부분', 'AOSP의 폴더'], lines: [{ cells: ['Camera2 API', 'frameworks/base'], state: 'new' }, { cells: ['카메라 서비스', 'frameworks/av'], state: 'new' }, { cells: ['HAL의 약속', 'hardware/interfaces'] }, { cells: ['HAL 구현', '제조사가 따로 가짐'] }] }],
    },
    {
      kind: '개념', short: '인터페이스', title: '약속과 구현은 다릅니다',
      body: ['<strong>인터페이스</strong>는 어떤 함수를 부를 수 있는지 적은 약속입니다. 그 함수가 실제로 하는 일을 짠 코드는 <strong>구현</strong>입니다.', '약속이 같으면 구현이 달라도 부르는 쪽은 바뀌지 않습니다. 그림의 카메라 서비스는 A사와 B사의 HAL에 똑같이 <code>open</code>(카메라 열기)을 부릅니다. 카메라에서는 이 약속을 <strong>AIDL</strong>이라는 언어로 적고, 이름은 주로 <code>I</code>로 시작합니다.'],
      ...fork('service', 'hal', 'halB'), notes: [{ on: 'hal', at: 1.3, text: 'A사의 구현' }, { on: 'halB', at: 1.6, text: 'B사의 구현' }],
      packets: [ask('service', 'hal', 0.2, 'open'), ask('service', 'halB', 0.5, 'open')],
      code: 'interface ICameraDevice {\n  ICameraDeviceSession open(\n    in ICameraDeviceCallback callback);\n}',
    },
    {
      kind: '개념', short: '버퍼', title: '이미지를 담아 두는 그릇입니다',
      body: ['<strong>버퍼</strong>는 데이터를 잠시 담아 두는 메모리입니다. 카메라에서는 보통 이미지 한 장이 들어갈 그릇을 말합니다.', '한 장마다 새로 만들지 않고, 몇 개를 만들어 <strong>돌려 씁니다</strong>. 채우고, 읽고, 비워서 다시 채웁니다.'],
      things: {}, trays: [{ label: '버퍼 3개', at: [0, 0], lines: [0, 1, 2].map((i) => ({ cells: [i + 1], then: [{ at: 0.5 + i * 0.7, state: 'checking' }, { at: 1.5 + i * 0.7, state: 'new' }, { at: 2.5 + i * 0.7, state: '' }] })) }],
      cards: [{ title: '버퍼의 상태', cols: ['버퍼', '상태'], lines: [0, 1, 2].map((i) => ({ cells: [`${i + 1}번`, '비어 있음'], then: [{ at: 0.5 + i * 0.7, state: 'checking', cells: [`${i + 1}번`, '채우는 중'] }, { at: 1.5 + i * 0.7, state: 'new', cells: [`${i + 1}번`, '읽는 중'] }, { at: 2.5 + i * 0.7, state: '', cells: [`${i + 1}번`, '다시 비어 있음'] }] })) }],
    },
    {
      kind: '개념', short: '스트림', title: '한곳으로 이어지는 이미지의 흐름',
      body: ['<strong>스트림</strong>은 크기와 형식이 정해진 이미지가 한곳으로 계속 가는 흐름입니다. 화면용, 사진용처럼 받을 곳마다 하나씩 있습니다. 이미지는 공유 메모리에 두고, HAL에서 카메라 서비스를 거쳐 받을 곳까지 <strong>번호표</strong>만 갑니다. 그림의 “화면용 1번”은 1번 이미지의 번호표가 화면용 스트림으로 간다는 뜻입니다.', '받을 곳의 입구를 앱에서는 <strong>Surface</strong>라고 부릅니다. 앱이 Surface를 넘기면 HAL 쪽에서는 스트림 하나가 됩니다.'],
      ...STREAMS,
      cards: [{ title: '함께 흐르는 스트림 (예)', cols: ['받을 곳', '크기', '흐름'], lines: still(['화면', '1920×1080', '계속'], ['QR 분석', '1280×720', '계속'], ['사진', '4000×3000', '찍을 때만']) }],
    },
    {
      kind: '개념', short: '파이프라인', title: '여러 단계를 이어 놓은 길입니다',
      body: ['<strong>파이프라인</strong>은 앞 단계의 결과가 다음 단계로 넘어가게 이어 놓은 처리 과정입니다. 카메라에서는 빛을 모으고(노출), 센서가 잰 값을 꺼내고(읽기), 보기 좋게 다듬는(처리) 일이 이어집니다.', '공장의 컨베이어처럼 앞 프레임이 다음 단계로 가면 <strong>뒤 프레임이 바로 들어옵니다</strong>. 그래서 여러 장이 한꺼번에 진행됩니다.'],
      things: {}, trays: [{ label: '프레임', at: [0, 0], lines: [0, 1, 2].map((i) => ({ cells: [i + 1], then: flow(i) })) }],
      cards: [{ title: '세 프레임이 겹쳐 갑니다', lines: [0, 1, 2].map((i) => ({ text: `${i + 1}번 프레임`, then: flow(i) })) }],
    },
    {
      kind: '개념', short: '메타데이터', title: '이미지에 딸린 정보입니다',
      body: ['<strong>메타데이터</strong>는 데이터를 설명하는 데이터입니다. 카메라에서는 노출 시간, 감도, 초점 상태처럼 이미지가 아닌 <strong>설정과 결과의 값</strong>을 말합니다.', '이미지보다 훨씬 작고 다른 길로 오갑니다. 요청에 담겨 내려가고, 결과에 담겨 올라옵니다.'],
      ...PREVIEW, packets: [...press(0, '설정'), answer('hal', 'service', 2.5, '결과'), answer('service', 'camapp', 3.6, '결과'), image('hal', 'service', 3.9, '번호표'), image('service', 'screen', 5, '번호표')],
      cards: [{ title: '한 장의 메타데이터 (예)', cols: ['키', '요청', '결과'], lines: [{ cells: ['노출 시간', '자동', ''], then: [{ at: 4.6, state: 'new', cells: ['노출 시간', '자동', '20ms'] }] }, { cells: ['감도', '자동', ''], then: [{ at: 4.6, state: 'new', cells: ['감도', '자동', '200'] }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '카메라 문서를 읽는 말',
      body: ['<dl class="terms"><dt>프로세스와 커널</dt><dd>따로 도는 프로그램과, 하드웨어를 맡은 중심</dd><dt>인터페이스와 구현</dt><dd>부를 함수의 약속과, 실제 코드</dd><dt>버퍼와 스트림</dt><dd>이미지를 담는 그릇과, 한곳으로 가는 흐름</dd><dt>파이프라인</dt><dd>겹쳐서 도는 처리 단계</dd></dl>', '이제 앱이 부르는 Camera2 API부터 봅니다.'],
      ...PREVIEW, packets: [...press(0, '반복 요청'), ...frames(2.4, 2, 0.8)],
    },
  ],
};
