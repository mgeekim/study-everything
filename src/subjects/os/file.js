import { answer, ask } from '../../story.js';
import { row, still, timeline } from '../kit.js';
import { CALL, cells, data, legend, TWO } from './kit.js';

export const file = {
  id: 'file',
  title: '파일은 어떻게 저장될까',
  summary: '블록, 아이노드, 폴더, 파일 디스크립터, 페이지 캐시, 저널링, 권한',
  legend,
  steps: [
    {
      kind: '개념', short: '블록', title: '디스크는 번호 붙은 칸입니다',
      body: ['디스크에는 이름도 폴더도 없습니다. <strong>블록</strong>이라는 같은 크기의 칸에 번호만 있습니다. 보통 4KB입니다.', '노래 하나는 여러 블록에 나뉘어 담깁니다. 꼭 이웃한 칸일 필요는 없습니다. 어느 칸이 누구 것인지 정리하는 것이 <strong>파일 시스템</strong>입니다.'],
      things: {}, trays: [cells('디스크의 블록', [['10', null, 'passed'], ['11', 0.4], ['12', 0.8], ['13', null, 'passed'], ['14', 1.2]])],
      cards: [{ title: '노래.mp3가 담긴 곳', cols: ['조각', '블록'], lines: timeline([[['첫째', '11'], 0.4], [['둘째', '12'], 0.8], [['셋째', '14'], 1.2]]) }],
    },
    {
      kind: '개념', short: '아이노드', title: '파일마다 정보 카드가 하나 있습니다',
      body: ['<strong>아이노드</strong>에는 크기, 주인, 권한, 바뀐 시각, 그리고 내용이 담긴 <strong>블록의 위치</strong>가 적혀 있습니다.', '없는 것이 하나 있습니다. 바로 파일의 <strong>이름</strong>입니다. 이름은 폴더에 적습니다. 리눅스에서 쓰는 방식이고, 다른 파일 시스템도 비슷한 표를 둡니다.'],
      things: {}, trays: [{ label: '아이노드 695', at: [0, 190], lines: ['11', '12', '14'].map((b) => ({ cells: [b], tile: b })) }, { ...cells('디스크의 블록', [['10', null, 'passed'], ['11', null, ''], ['12', null, ''], ['13', null, 'passed'], ['14', null, '']]), back: true }], joins: [{ from: [0, 0], to: [1, 1], at: 0.4 }, { from: [0, 1], to: [1, 2], at: 0.9 }, { from: [0, 2], to: [1, 4], at: 1.4 }],
      cards: [{ title: '아이노드 695', cols: ['항목', '값 (예)'], lines: still(['크기', '12KB'], ['주인', '민지'], ['권한', 'rw-r--r--'], ['블록', '11, 12, 14']) }],
    },
    {
      kind: '개념', short: '폴더', title: '폴더는 이름과 번호의 목록입니다',
      body: ['폴더도 파일입니다. 내용이 “이 이름은 몇 번 아이노드”라는 <strong>목록</strong>일 뿐입니다. 경로를 열 때는 맨 위 폴더부터 한 칸씩 찾아 내려갑니다.', '이름을 바꾸거나 같은 디스크 안에서 옮길 때는 목록만 고칩니다. 그래서 큰 파일도 순식간에 옮겨집니다.'],
      things: {}, trays: [{ label: '음악 폴더', at: [0, 190], lines: [{ cells: ['노래', '695'], tile: '노래' }, { cells: ['가사', '702'], tile: '가사' }] }, { ...cells('아이노드', [['695', null, ''], ['702', null, '']]), back: true }], joins: [{ from: [0, 0], to: [1, 0], at: 1.6 }, { from: [0, 1], to: [1, 1], at: 2 }],
      cards: [{ title: '/음악/노래.mp3 찾기', cols: ['찾는 곳', '알아낸 것'], lines: timeline([[['맨 위 폴더 /', '음악 → 40번'], 0.4], [['음악 폴더', '노래.mp3 → 695번'], 1.6], [['아이노드 695', '블록 11, 12, 14'], 2.4]]) }],
    },
    {
      kind: '개념', short: '열기', title: '열면 짧은 번호표를 받습니다',
      body: ['<code>open</code>을 하면 커널이 이름을 찾고 권한을 살핀 뒤 <strong>파일 디스크립터</strong>라는 번호를 줍니다. 그다음부터는 이 번호로 읽고 씁니다.', '0, 1, 2번은 처음부터 정해져 있습니다. 그래서 처음 여는 파일은 보통 3번입니다. 커널은 어디까지 읽었는지도 함께 기억합니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, '열기'), answer('kernel', 'music', 1.2, '3번'), ask('music', 'kernel', 2.4, '3번 읽기'), ask('kernel', 'disk', 3.5, '읽기'), answer('disk', 'kernel', 4.7, '내용'), answer('kernel', 'music', 5.8, '내용')], code: 'fd = open("노래.mp3", O_RDONLY);\nread(fd, buf, 4096);',
      cards: [{ title: '음악 앱이 연 파일', cols: ['번호', '무엇'], lines: [...still(['0', '표준 입력'], ['1', '표준 출력'], ['2', '표준 오류']), { cells: ['3', '노래.mp3'], at: 1.2, state: 'new', note: '새로 받음' }] }],
    },
    {
      kind: '개념', short: '페이지 캐시', title: '한 번 읽은 것은 메모리에 둡니다',
      body: ['커널은 디스크에서 읽은 내용을 남는 메모리에 둡니다. 이것이 <strong>페이지 캐시</strong>입니다. 같은 파일을 다시 읽으면 디스크까지 가지 않습니다.', '앱을 두 번째 켤 때 더 빠른 까닭입니다. 메모리가 필요해지면 언제든 비울 수 있습니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, '읽기'), ask('kernel', 'disk', 1.1, '읽기'), answer('disk', 'kernel', 2.2, '내용'), answer('kernel', 'music', 3.3, '내용'), ask('music', 'kernel', 4.6, '또 읽기'), answer('kernel', 'music', 5.7, '내용')],
      cards: [{ title: '노래.mp3 읽기', cols: ['때', '어디서'], lines: timeline([[['처음', '디스크'], 4.3, '느림', 'checking'], [['두 번째', '페이지 캐시'], 6.7, '빠름']]) }],
    },
    {
      kind: '개념', short: '쓰기', title: '썼다고 해도 아직 메모리입니다',
      body: ['<code>write</code>는 보통 페이지 캐시에 적고 바로 돌아옵니다. 디스크에는 커널이 <strong>조금 뒤에 모아서</strong> 씁니다. 빠르지만 그 사이 전원이 나가면 사라집니다.', '꼭 남아야 하는 것은 <code>fsync</code>로 “디스크에 다 쓸 때까지 기다릴게”라고 합니다. 데이터베이스가 이렇게 합니다.'],
      ...CALL, packets: [data('music', 'kernel', 0, 'write'), answer('kernel', 'music', 1.2, '받음'), ask('music', 'kernel', 2.4, 'fsync'), data('kernel', 'disk', 3.5, '내용'), answer('disk', 'kernel', 4.7, '다 씀'), answer('kernel', 'music', 5.8, '끝')],
      cards: [{ title: '새 재생 목록', cols: ['때', '어디까지'], lines: timeline([[['write 뒤', '메모리'], 1, '꺼지면 사라짐', 'checking'], [['fsync 뒤', '디스크'], 4.5, '남음']]) }],
    },
    {
      kind: '개념', short: '저널링', title: '할 일을 먼저 적고 고칩니다',
      body: ['파일 하나를 늘리려면 블록 표, 아이노드, 폴더를 모두 고쳐야 합니다. 중간에 꺼지면 <strong>서로 어긋납니다</strong>.', '그래서 “이렇게 고치겠다”를 <strong>저널</strong>에 먼저 적습니다. 다시 켜졌을 때 저널에 다 적힌 일은 마저 하고, 덜 적힌 일은 버립니다.'],
      ...row('kernel', 'disk'), packets: [data('kernel', 'disk', 0, '저널'), { ...data('kernel', 'disk', 1.4, '고치기'), stop: 0.5 }, data('kernel', 'disk', 4, '고치기')], off: { kernel: [1.9, 3.4] },
      cards: [{ title: '디스크', cols: ['무엇', '상태'], lines: [{ cells: ['저널', '비어 있음'], then: [{ at: 1, state: 'new', cells: ['저널', '적음'], note: '먼저' }] }, { cells: ['진짜 자리', '옛 내용'], then: [{ at: 2, state: 'bad', cells: ['진짜 자리', '고치다 멈춤'], note: '꺼짐' }, { at: 5, state: 'new', cells: ['진짜 자리', '새 내용'], note: '마저 함' }] }] }],
    },
    {
      kind: '개념', short: '권한', title: '누가 무엇을 할 수 있는지 적습니다',
      body: ['리눅스는 파일마다 <strong>주인, 그룹, 나머지</strong>에게 읽기(r), 쓰기(w), 실행(x)을 따로 허락합니다. 커널은 파일을 <strong>열 때</strong> 이것을 살핍니다.', '<code>rw-r--r--</code>는 세 글자씩 끊어 읽습니다. 주인은 읽고 쓰고, 그룹과 나머지는 읽기만 합니다. 숫자로는 644입니다. 읽기 4, 쓰기 2, 실행 1을 더해서 주인은 4+2로 6, 나머지는 4가 됩니다.'],
      ...TWO, labels: { music: '민지의 앱', browser: '준호의 앱' }, packets: [ask('music', 'kernel', 0, '쓰기'), ask('browser', 'kernel', 1.4, '쓰기'), answer('kernel', 'browser', 2.8, '거절')],
      cards: [{ title: '노래.mp3 (주인 민지)', cols: ['누구', '권한'], lines: [{ cells: ['주인', 'rw-'], then: [{ at: 1, state: 'new', note: '민지: 됨' }] }, { cells: ['그룹', 'r--'] }, { cells: ['나머지', 'r--'], then: [{ at: 2.4, state: 'bad', note: '준호: 안 됨' }] }] }],
    },
    {
      kind: '요약', short: '정리', title: '이름, 정보 카드, 그리고 블록',
      body: ['<dl class="terms"><dt>아이노드</dt><dd>크기와 권한, 블록 위치를 적은 카드</dd><dt>폴더</dt><dd>이름과 아이노드 번호의 목록</dd><dt>파일 디스크립터</dt><dd>열어 둔 파일을 가리키는 번호</dd><dt>페이지 캐시</dt><dd>읽고 쓴 내용을 담아 두는 메모리</dd></dl>', '이 번호표는 파일에만 쓰이지 않습니다. 다음에는 프로세스끼리 이야기하는 데에도 씁니다.'],
      ...CALL, packets: [ask('music', 'kernel', 0, '읽기'), ask('kernel', 'disk', 1.1, '읽기'), answer('disk', 'kernel', 2.2, '내용'), answer('kernel', 'music', 3.3, '내용')],
    },
  ],
};
