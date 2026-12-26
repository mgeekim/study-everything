import { answer, ask } from '../../story.js';
import { fork, marked, process, row, still, timeline, trip } from '../kit.js';
import { data, legend } from './kit.js';

const THREE = ['maps', 'kernel', 'sysserver'];
const LINE = { ...row(...THREE), zones: [process('앱 프로세스', 0), process('시스템 서버', 2)] };

export const binder = {
  id: 'binder',
  title: '벽을 넘는 대화, Binder',
  summary: '프로세스 사이의 호출, 프록시와 스텁, AIDL, 이름 찾기, 신원 확인',
  legend,
  steps: [
    {
      kind: '문제', short: '막힌 벽', title: '남의 함수를 부를 수 없습니다',
      body: ['지도 앱이 위치를 알려면 시스템 서버의 함수, 곧 위치를 알려 주는 코드를 불러야 합니다. 그런데 둘은 <strong>프로세스가 달라</strong> 서로의 메모리를 볼 수 없습니다. 둘 사이에 벽이 있는 셈입니다.', '벽을 허물면 안전하지 않고, 그대로 두면 아무것도 부탁할 수 없습니다. 벽은 그대로 두고 말만 전할 길이 필요합니다.'],
      ...row('maps', 'sysserver'), packets: [{ ...ask('maps', 'sysserver', 0.4, '위치?'), stop: 0.5 }], notes: [{ on: 'maps', at: 1.2, text: '닿지 않음', tone: 'bad' }],
    },
    {
      kind: '해결', short: 'Binder', title: '커널이 대신 전해 줍니다',
      body: ['커널은 모든 프로세스와 이야기할 수 있습니다. <strong>Binder</strong>는 커널 안에서 이 일을 맡은 드라이버로, 한쪽의 부탁을 받아 상대의 메모리에 넣어 줍니다.', '상대가 일을 마치면 답도 같은 길로 돌아옵니다. 그림에서는 지금 위치인 위도 37.5, 경도 127.0이 답입니다. 부른 쪽은 보통 답이 올 때까지 기다립니다.'],
      ...LINE, packets: trip(THREE, 0, '위치?', '위치 값'), notes: [{ on: 'kernel', at: 1.05, until: 3.5, text: 'Binder' }],
      cards: [{ title: '오간 길', lines: timeline([['앱 → 커널', 1], ['커널 → 시스템 서버', 2.2], ['시스템 서버 → 커널', 3.6], ['커널 → 앱', 4.8, '37.5, 127.0']]) }],
    },
    {
      kind: '개념', short: '대리인', title: '함수를 부르는 것처럼 보이게',
      body: ['앱은 커널에 직접 말하지 않습니다. 앱 쪽에는 시스템 서버를 대신하는 대리인인 <strong>프록시</strong>가 있습니다. 앱이 프록시의 함수를 부르면, 프록시가 함수에 넘길 값을 상자에 담아 보냅니다.', '받는 쪽의 <strong>스텁</strong>은 상자를 풀어 진짜 함수를 부릅니다. 이렇게 값을 담는 상자를 Parcel(소포)이라고 합니다. 이 일은 뒤에서 일어나므로, 앱을 만드는 사람에게는 평범한 함수를 부르는 것처럼 보입니다.'],
      ...LINE, packets: [data('maps', 'kernel', 1, 'Parcel'), data('kernel', 'sysserver', 2.2, 'Parcel')], notes: [{ on: 'maps', at: 0.1, text: '프록시' }, { on: 'sysserver', at: 3.3, text: '스텁' }],
      cards: [{ title: '값을 담고 풀기', lines: timeline([['프록시: 값을 상자에 담기', 0.6], ['커널: 상자를 옮기기', 2], ['스텁: 풀어서 함수 부르기', 3.4]]) }],
    },
    {
      kind: '개념', short: 'AIDL', title: '약속을 적으면 코드가 생깁니다',
      body: ['프록시와 스텁의 코드를 사람이 직접 쓰면 번거롭고 틀리기 쉽습니다. <strong>AIDL</strong> 파일에 함수의 이름과 주고받을 값만 적으면, 앱을 빌드할 때 도구가 둘 다 만들어 줍니다.', '부탁하는 쪽과 받는 쪽이 같은 파일에서 나온 코드를 쓰므로 담는 순서와 푸는 순서가 어긋나지 않습니다.'],
      ...fork('file', 'maps', 'sysserver'), labels: { file: 'ILocation.aidl' }, packets: [data('file', 'maps', 0.3, '프록시'), data('file', 'sysserver', 0.8, '스텁')],
      code: 'interface ILocation {\n  Location getLast(String provider);\n  oneway void stop();\n}',
      cards: [{ title: 'AIDL에 적은 함수', cols: ['함수', '부른 뒤'], lines: still(['getLast', '위치가 올 때까지 기다림'], ['stop (oneway)', '답을 기다리지 않음']) }],
    },
    {
      kind: '개념', short: '이름 찾기', title: '전화번호부가 하나 있습니다',
      body: ['처음 부탁할 상대는 어떻게 찾을까요? 시스템 서버의 관리자들은 켜질 때 전화번호부 같은 <strong>서비스 관리자</strong>에 이름을 등록해 둡니다.', '앱이 <code>getSystemService</code>로 위치 담당의 이름인 <code>location</code>을 대면, 그 이름으로 찾은 연결을 받습니다. 그다음에는 이 연결로 상대에게 바로 부탁합니다. 실제로는 이때도 커널을 거치지만 그림에서는 뺐습니다.'],
      ...fork('maps', 'registry', 'sysserver'), packets: [ask('maps', 'registry', 0, 'location'), answer('registry', 'maps', 1.4, '연결'), ask('maps', 'sysserver', 2.8, '위치?'), answer('sysserver', 'maps', 4.2, '위치 값')],
      cards: [{ title: '서비스 관리자의 목록', lines: marked([['activity', 1, '', 'passed'], ['location', 1.1, '찾음'], ['window', 1, '', 'passed']]) }],
    },
    {
      kind: '개념', short: '신원 확인', title: '누가 불렀는지는 속일 수 없습니다',
      body: ['Binder는 부탁을 전할 때 <strong>보낸 앱의 번호(UID)</strong>를 함께 알려 줍니다. 이 번호는 커널이 적으므로 앱이 바꿀 수 없습니다.', '부탁을 받은 시스템 서버는 이 번호로 그 앱에 권한이 있는지 확인하고, 없으면 거절합니다. 앱 안에서 하는 검사는 누군가 앱을 고쳐 건너뛸 수 있으므로, <strong>받는 쪽에서</strong> 확인하는 것이 원칙입니다.'],
      ...LINE, packets: [ask('maps', 'kernel', 0, '위치?'), ask('kernel', 'sysserver', 1.2, 'UID 10152'), answer('sysserver', 'kernel', 3, '위치 값'), answer('kernel', 'maps', 4.2, '위치 값')], notes: [{ on: 'sysserver', at: 2.3, text: '권한 확인' }],
      cards: [{ title: '위치 권한', cols: ['UID', '앱'], lines: marked([[['10148', '사진 앱'], 2.3, '없음', 'passed'], [['10152', '지도 앱'], 2.4, '있음']]) }],
    },
    {
      kind: '개념', short: '큰 데이터', title: '큰 것은 내용 대신 손잡이를 보냅니다',
      body: ['한 프로세스가 Binder로 주고받을 때 쓰는 공간은, 동시에 오가는 것을 <strong>모두 합쳐 1MB</strong>쯤입니다. 8MB짜리 사진 한 장을 그대로 담기에는 좁습니다.', '그래서 큰 데이터는 파일이나, 두 프로세스가 함께 볼 수 있는 공유 메모리에 둡니다. 그리고 그곳을 <strong>열 수 있는 손잡이</strong>, 곧 아주 작은 값만 Binder로 넘깁니다. 받은 쪽은 복사하지 않고 같은 곳을 읽습니다.'],
      ...fork('photos', 'file', 'sysserver'), labels: { file: '공유 메모리' }, packets: [data('photos', 'file', 0.2, '8MB'), ask('photos', 'sysserver', 1.6, '손잡이')],
      cards: [{ title: 'Binder로 보낸 크기 (예)', cols: ['방법', '크기'], lines: marked([[['사진을 그대로', '8MB'], 0.6, '넘침', 'bad'], [['손잡이만', '수십 바이트'], 2.6, '전달됨']]) }],
    },
    {
      kind: '요약', short: '정리', title: '벽은 그대로, 말은 커널을 거쳐',
      body: ['<dl class="terms"><dt>Binder</dt><dd>프로세스 사이에서 부탁을 전하는 커널의 드라이버</dd><dt>프록시와 스텁</dt><dd>값을 담아 보내는 쪽과, 풀어서 함수를 부르는 쪽</dd><dt>AIDL</dt><dd>프록시와 스텁을 만들어 내는 약속 파일</dd><dt>UID 확인</dt><dd>누가 불렀는지 커널이 알려 줍니다</dd></dl>', '시스템 서버가 이 길로 앱에 자주 하는 말이 있습니다. “이제 화면을 보여 주세요.”'],
      ...LINE, packets: trip(THREE, 0, '부탁', '답'),
    },
  ],
};
