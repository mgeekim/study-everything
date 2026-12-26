import { answer, ask } from '../../story.js';
import { timeline } from '../kit.js';
import { legend, push, REMOTE, TEAM } from './kit.js';

const state = (rows) => [{ title: '기록', cols: ['어디', '기록'], lines: rows }];

export const remote = {
  id: 'remote',
  title: '함께 쓰는 저장소',
  summary: 'clone, push, fetch와 pull, origin/main, 거절된 push, 풀 리퀘스트',
  legend,
  steps: [
    {
      kind: '개념', short: 'clone', title: '저장소를 통째로 받아 옵니다',
      body: ['<code>git clone</code>은 원격 저장소의 모든 커밋을 받아 내 컴퓨터에 저장소를 만듭니다. 받아 온 곳은 <strong>origin</strong>이라는 이름으로 기억합니다.', '원격 저장소도 특별한 것이 아니라 <strong>다른 컴퓨터에 있는 저장소</strong>입니다. 내 저장소처럼 커밋과 이름표가 들어 있습니다.'],
      ...REMOTE, packets: [ask('laptop', 'server', 0, 'clone'), push('server', 'laptop', 1.4, 'A B')], code: 'git clone https://git.example/shop.git',
      cards: state([{ cells: ['원격', 'A B'] }, { cells: ['내 저장소', 'A B'], at: 2.4, state: 'new', note: '받음' }]),
    },
    {
      kind: '개념', short: 'push', title: '내 커밋을 올립니다',
      body: ['커밋해도 처음에는 내 컴퓨터에만 있습니다. <code>git push</code>를 해야 원격 저장소에 <strong>없던 커밋</strong>이 올라가고, 원격의 main 이름표도 새 커밋으로 옮겨 갑니다.', '그래서 커밋은 자주 하고, 올리는 것은 남에게 보여도 될 때 하면 됩니다.'],
      ...REMOTE, packets: [push('laptop', 'server', 0.6, 'C')], code: 'git push',
      cards: state([{ cells: ['내 저장소', 'A B C'] }, { cells: ['원격', 'A B'], then: [{ at: 1.6, state: 'new', cells: ['원격', 'A B C'], note: '올라감' }] }]),
    },
    {
      kind: '개념', short: 'origin/main', title: '마지막으로 본 원격의 모습',
      body: ['민지의 저장소에는 이름표가 둘 있습니다. <strong>main</strong>은 민지의 것이고, <strong>origin/main</strong>은 원격 저장소와 마지막으로 주고받았을 때 원격의 main이 있던 자리입니다.', 'origin/main은 저절로 따라가지 않습니다. 준호가 D를 올려도, 민지가 원격에 새 커밋이 있는지 다시 물을 때까지 B에 있습니다.'],
      ...TEAM, packets: [push('laptopB', 'server', 0.4, 'D')],
      cards: [{ title: '이름표가 가리키는 커밋', cols: ['이름표', '커밋'], lines: [{ cells: ['원격의 main', 'B'], then: [{ at: 1.4, state: 'new', cells: ['원격의 main', 'D'], note: '옮겨 감' }] }, { cells: ['민지의 origin/main', 'B'], then: [{ at: 1.8, state: 'checking', note: '예전 자리' }] }] }],
    },
    {
      kind: '개념', short: 'fetch와 pull', title: '받아만 오기, 받아서 합치기',
      body: ['<code>git fetch</code>는 새 커밋을 받아 origin/main만 옮깁니다. 내 main과 작업 폴더는 <strong>그대로</strong>라 언제 해도 안전합니다.', '<code>git pull</code>은 fetch를 한 뒤 바로 내 main에 합칩니다. 합치기 전에 무엇이 왔는지 보고 싶으면 fetch만 먼저 합니다.'],
      ...REMOTE, packets: [ask('laptop', 'server', 0, 'fetch'), push('server', 'laptop', 1.4, 'D')], code: 'git fetch\ngit merge origin/main',
      cards: [{ title: '내 저장소의 이름표', cols: ['이름표', '커밋'], lines: [{ cells: ['origin/main', 'B'], then: [{ at: 2.4, state: 'new', cells: ['origin/main', 'D'], note: 'fetch' }] }, { cells: ['main', 'B'], then: [{ at: 3.6, state: 'new', cells: ['main', 'D'], note: 'merge' }] }] }],
    },
    {
      kind: '문제', short: '거절된 push', title: '원격에 내가 모르는 커밋이 있습니다',
      body: ['준호가 먼저 D를 올렸습니다. 민지가 C를 올리려 하면 원격은 <strong>거절합니다</strong>. 그대로 받으면 원격의 main이 C로 옮겨 가고, D를 가리키는 이름표가 없어지기 때문입니다. 준호의 커밋이 기록에서 보이지 않게 됩니다.', '앞에서 본 “덮어쓰기”를 막아 주는 장치입니다. <code>--force</code>로 밀어붙이면 준호의 일이 사라집니다.'],
      ...TEAM, packets: [push('laptopB', 'server', 0, 'D'), push('laptop', 'server', 1.4, 'C'), answer('server', 'laptop', 2.8, '거절')],
      cards: state([{ cells: ['원격', 'A B'], then: [{ at: 1, state: 'new', cells: ['원격', 'A B D'], note: '준호가 올림' }] }, { cells: ['민지', 'A B C'], then: [{ at: 2.4, state: 'bad', note: 'D가 없음' }] }]),
    },
    {
      kind: '해결', short: '받고 올리기', title: '먼저 받아 합치고 다시 올립니다',
      body: ['민지는 D를 받아 C와 합치고, 병합 커밋 M을 만듭니다. 이제 민지의 기록에는 원격에 있던 커밋이 <strong>모두 들어 있으니</strong> 원격이 받아 줍니다.', '결과적으로 두 사람의 일이 모두 남습니다. 두 사람이 같은 곳을 다르게 고쳤다면 합칠 때 충돌이 나니, 브랜치에서 본 것처럼 풉니다.'],
      ...TEAM, packets: [push('server', 'laptop', 0.2, 'D'), push('laptop', 'server', 2.4, 'C M')],
      cards: state([{ cells: ['민지', 'A B C'], then: [{ at: 1.2, state: 'checking', cells: ['민지', 'A B C D'], note: '받음' }, { at: 1.8, state: 'new', cells: ['민지', 'A B C D M'], note: '합침' }] }, { cells: ['원격', 'A B D'], then: [{ at: 3.4, state: 'new', cells: ['원격', 'A B C D M'], note: '받아 줌' }] }]),
    },
    {
      kind: '개념', short: '풀 리퀘스트', title: '합치기 전에 보여 주고 묻습니다',
      body: ['main에 바로 올리지 않고 브랜치를 올린 뒤 “합쳐도 될까요?”라고 묻는 것이 <strong>풀 리퀘스트</strong>(PR)입니다.', '동료가 바뀐 코드를 읽고 의견을 답니다. 테스트를 저절로 돌리는 자동 검사를 걸어 둘 수도 있습니다. 모두 통과하면 합칩니다. Git의 기능이 아니라 GitHub 같은 서비스가 주는 기능입니다.'],
      ...TEAM, labels: { ...TEAM.labels, server: 'GitHub' }, packets: [push('laptop', 'server', 0, 'cart'), ask('server', 'laptopB', 1.3, '봐 주세요'), answer('laptopB', 'server', 2.9, '좋아요')],
      cards: [{ title: '풀 리퀘스트: 장바구니', lines: timeline([['cart 브랜치 올림', 1], ['자동 검사', 1.8, '통과'], ['준호의 검토', 3.9, '승인'], ['main에 합침', 4.4]]) }],
    },
    {
      kind: '개념', short: 'fork', title: '권한이 없으면 내 것으로 복사합니다',
      body: ['남의 공개 저장소에는 바로 올릴 수 없습니다. 서비스에서 <strong>내 계정으로 복사</strong>한 것이 fork입니다. 여기에는 마음껏 올립니다.', '고친 뒤 원래 저장소에 풀 리퀘스트를 보냅니다. 누구나 보고 고칠 수 있게 코드를 공개한 오픈 소스는 이렇게 모르는 사람끼리 함께 만듭니다.'],
      things: { laptop: [0, 0], serverB: [-290, 0], server: [-290, -290] }, links: [['laptop', 'serverB'], ['serverB', 'server']], labels: { laptop: '내 컴퓨터', serverB: '내 fork', server: '원래 저장소' }, packets: [push('server', 'serverB', 0, 'fork'), push('serverB', 'laptop', 1.2, 'clone'), push('laptop', 'serverB', 2.8, 'push'), ask('serverB', 'server', 4, 'PR')],
      cards: [{ title: '순서', lines: timeline([['fork로 복사', 1], ['clone으로 받기', 2.2], ['고쳐서 push', 3.8], ['원래 저장소에 PR', 5]]) }],
    },
    {
      kind: '요약', short: '정리', title: '받고, 합치고, 올립니다',
      body: ['<dl class="terms"><dt>clone</dt><dd>기록 전체를 받아 옵니다</dd><dt>push</dt><dd>원격에 없는 커밋을 올립니다</dd><dt>fetch와 pull</dt><dd>받아만 오기, 받아서 합치기</dd><dt>풀 리퀘스트</dt><dd>합치기 전에 검토를 부탁합니다</dd></dl>', '합칠 때마다 병합 커밋이 늘어 기록이 복잡해집니다. 마지막 레슨은 기록을 다듬는 방법입니다.'],
      ...TEAM, packets: [push('laptop', 'server', 0, 'C'), push('server', 'laptopB', 1.4, 'C')],
    },
  ],
};
