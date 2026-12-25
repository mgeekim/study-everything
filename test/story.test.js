import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ending, linesAt } from '../src/story.js';
import { subjects } from '../src/subjects/index.js';
import { why } from '../src/subjects/database/why.js';
import { THINGS } from '../src/things.js';

// 아래 공통 검사는 새 주제와 레슨을 추가하면 저절로 함께 적용된다
const lessons = subjects.flatMap((s) => s.lessons);
const steps = lessons.flatMap((l) => l.steps);

const find = (short) => why.steps.find((s) => s.short === short);
const kept = (step) => linesAt(step, ending(step)).filter((l) => !['hidden', 'lost'].includes(l.state)).map((l) => l.text);

test('파일에서는 민지의 주문이 사라지고, DB에서는 두 주문이 모두 남는다', () => {
  assert.deepEqual(kept(find('동시 주문')).slice(2), ['3번 준호의 주문']);
  assert.deepEqual(kept(find('다시 동시 주문')).slice(2), ['3번 민지의 주문', '4번 준호의 주문']);
});

test('저장소의 줄은 점이 도착한 뒤에만 바뀐다', () => {
  for (const step of why.steps.filter((s) => s.card)) {
    const arrivals = step.packets.filter((p) => ['file', 'db'].includes(p.to) && !p.stop).map((p) => p.end);
    const changes = step.card.lines.flatMap((l) => [l.at, ...(l.then ?? []).map((c) => c.at)]).filter((at) => at != null).sort((a, b) => a - b);
    assert.ok(changes[0] >= Math.min(...arrivals) - 1e-9, step.short);
    const added = step.card.lines.filter((l) => l.at != null);
    for (const l of added) assert.ok(arrivals.filter((a) => a <= l.at + 1e-9).length >= added.filter((x) => x.at <= l.at).length, `${step.short} ${l.text}`);
  }
});

test('점과 연결선, 말풍선은 그 단계에 있는 물체와 선만 쓴다', () => {
  for (const { short, things, links, packets, notes = [], off = {} } of steps) {
    for (const id of [...links.flat(), ...notes.map((n) => n.on), ...Object.keys(off)]) assert.ok(things[id], `${short} ${id}`);
    for (const id of Object.keys(things)) assert.ok(THINGS[id], `${short} ${id}`);
    for (const p of packets) assert.ok(links.some((l) => l.includes(p.from) && l.includes(p.to)), `${short} ${p.from}→${p.to}`);
  }
});

test('답은 요청이 도착한 뒤에 출발한다', () => {
  for (const { short, packets } of steps) {
    for (const back of packets.filter((p) => p.kind === 'answer')) {
      assert.ok(packets.some((p) => p.to === back.from && p.end <= back.at), `${short} ${back.from}→${back.to}`);
    }
  }
});

test('주소가 겹치지 않고, 쓰는 점의 종류가 모두 범례에 있다', () => {
  const unique = (ids) => assert.equal(new Set(ids).size, ids.length);
  unique(subjects.map((s) => s.id));
  for (const s of subjects) unique(s.lessons.map((l) => l.id));
  for (const l of lessons) for (const p of l.steps.flatMap((s) => s.packets)) assert.ok(l.legend[p.kind], `${l.id} ${p.kind}`);
});
