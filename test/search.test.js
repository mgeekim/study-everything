import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collect, excerpt, search, split, withoutTail, wordsOf } from '../src/search.js';

const step = (short, title, body, rest) => ({ short, title, body: [body], ...rest });
const entries = collect([{
  id: 's', title: '운영체제', summary: '컴퓨터를 나눠 쓰는 법',
  lessons: [{
    id: 'l', title: '이야기하기', summary: '프로세스끼리',
    steps: [
      step('소켓', '문을 엽니다', '<strong>파이프</strong>와 다릅니다. a &lt; b', { code: { JavaScript: 'docker run', Python: 'docker ps' } }),
      step('시그널', '파이프보다 짧습니다', '알립니다'),
      step('파이프', '한 줄로 잇습니다', '글을 보냅니다', { cards: [{ title: '통로', cols: ['칸'], lines: [{ cells: [null], then: [{ at: 1, cells: ['도착'] }] }] }] }),
    ],
  }],
}]);
const find = (query) => search(entries, wordsOf(query)).map((e) => e.href);

test('이름, 제목, 본문 순서로 찾는다', () => assert.deepEqual(find('파이프'), ['#/s/l/3', '#/s/l/2', '#/s/l/1']));
test('주제 이름과 함께 적어도 그 안의 단계를 찾는다', () => assert.deepEqual(find('운영체제 소켓'), ['#/s/l/1']));
test('주제와 레슨도 찾는다', () => assert.deepEqual([find('운영체제')[0], find('프로세스끼리')], ['#/s', ['#/s/l/1']]));
test('낱말이 모두 있어야 하고, 대소문자와 한글 저장 방식은 가리지 않는다', () => {
  assert.deepEqual(find(' DOCKER  파이프와 '), ['#/s/l/1']);
  assert.deepEqual(find('docker ps'), ['#/s/l/1']);
  assert.deepEqual(find('docker 시그널'), []);
  assert.deepEqual(find('소켓'.normalize('NFD')), ['#/s/l/1']);
});
test('카드의 칸은 찾고, 태그 안의 글자와 없는 말은 찾지 않는다', () => {
  assert.deepEqual([find('통로 도착'), find('null')], [['#/s/l/3'], ['#/s/l/3']]);
  assert.deepEqual(find('a < b'), ['#/s/l/1']);
  for (const query of ['strong', '<b>', '%', '(.*', '없는말없는말']) assert.deepEqual(find(query), [], query);
});
test('맞은 낱말의 앞뒤 글을 나눠 준다', () => {
  assert.deepEqual(split('Docker와 docker', ['docker']), ['', 'Docker', '와 ', 'docker', '']);
  assert.equal(excerpt(`${'가'.repeat(50)}나${'다'.repeat(100)}`, ['나']), `…${'가'.repeat(30)}나${'다'.repeat(89)}…`);
  assert.equal(excerpt('가', ['나']), '');
});
test('조합하는 중인 끝 글자를 덜어 낸다', () => assert.deepEqual(['볼ㄹ', '프롯', 'ㅂ', 'fmq'].map(withoutTail), ['볼', '프로', '', 'fmq']));
