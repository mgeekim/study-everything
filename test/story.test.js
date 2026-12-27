import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codesOf, languageOf } from '../src/code.js';
import { ending, linesAt } from '../src/story.js';
import { subjects } from '../src/subjects/index.js';
import { books, customers, orders } from '../src/subjects/database/shop.js';
import { why } from '../src/subjects/database/why.js';
import { LOADS, SHAPES, TILES } from '../src/shapes.js';
import { THINGS } from '../src/things.js';

// 아래 공통 검사는 새 주제와 레슨을 추가하면 저절로 함께 적용된다
const lessons = subjects.flatMap((s) => s.lessons);
const steps = lessons.flatMap((l) => l.steps);

const find = (short) => why.steps.find((s) => s.short === short);
const GONE = ['hidden', 'lost'];
const kept = (step) => linesAt(step.cards[0].lines, ending(step)).filter((l) => !GONE.includes(l.state)).map((l) => l.cells[0]);

test('파일에서는 민지의 주문이 사라지고, DB에서는 두 주문이 모두 남는다', () => {
  assert.deepEqual(kept(find('동시 주문')).slice(2), ['3번 준호의 주문']);
  assert.deepEqual(kept(find('다시 동시 주문')).slice(2), ['3번 민지의 주문', '4번 준호의 주문']);
});

test('데이터베이스 레슨에서 저장소의 줄은 점이 도착한 뒤에만 바뀐다', () => {
  for (const step of subjects.find((s) => s.id === 'database').lessons.flatMap((l) => l.steps).filter((s) => s.cards && s.packets?.some((p) => ['file', 'db'].includes(p.to)) && !s.code)) {
    const arrivals = step.packets.filter((p) => ['file', 'db'].includes(p.to) && !p.stop).map((p) => p.end);
    const at = step.cards.flatMap((c) => c.lines).flatMap((l) => [l.at, ...(l.then ?? []).map((c) => c.at)]).filter((x) => x != null);
    assert.ok(Math.min(...at) >= Math.min(...arrivals) - 1e-9, step.short);
  }
});

function shop() {
  const db = new DatabaseSync(':memory:');
  db.exec(`PRAGMA foreign_keys = ON;
    CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price INTEGER, stock INTEGER);
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
    CREATE TABLE orders (id INTEGER PRIMARY KEY, book_id INTEGER REFERENCES books(id), customer_id INTEGER REFERENCES customers(id));`);
  for (const [name, rows] of Object.entries({ books, customers, orders })) {
    for (const r of rows) db.prepare(`INSERT INTO ${name} VALUES (${r.map(() => '?')})`).run(...r);
  }
  return db;
}

test('화면의 SQL을 실제로 실행한 결과가 카드에 보이는 행과 같다', () => {
  let checked = 0;
  for (const step of steps.filter((s) => s.sql || s.cards?.some((c) => c.check))) {
    const db = shop();
    if (step.setup) db.exec(step.setup);
    const result = step.cards?.find((c) => c.check === true);
    const rows = (sql, ...params) => db.prepare(sql).all(...params).map((r) => Object.values(r));
    let own;
    if (step.error) assert.throws(() => db.exec(step.sql), step.error, step.short);
    else if (result) own = rows(step.sql, ...(step.params ?? []));
    else if (step.sql) db.exec(step.sql);
    for (const card of step.cards?.filter((c) => c.check) ?? []) {
      // 골라내는 장면에서는 통과한 행만, 표 전체를 보여 주는 장면에서는 남아 있는 행을 비교한다
      const skip = card.check === true ? [...GONE, 'passed', ''] : step.error ? [...GONE, 'bad'] : GONE;
      const shown = linesAt(card.lines, ending(step)).filter((l) => !skip.includes(l.state)).map((l) => l.cells);
      const real = card.check === true ? own : rows(card.check);
      const line = (list) => (card.ordered ? list : list.toSorted((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)));
      assert.deepEqual(line(shown), line(real), `${step.short} ${card.title}`);
      checked++;
    }
  }
  assert.ok(checked >= 20, `검사한 카드 ${checked}개`);
});

test('표를 잇는 선은 번호가 맞는 행끼리 잇는다', () => {
  for (const step of steps.filter((s) => s.joins)) {
    for (const { from, to } of step.joins) {
      const [a, b] = [from, to].map(([tray, i]) => step.trays[tray].lines[i].cells);
      assert.ok(a.at(-1) === b[0], `${step.short} ${a} → ${b}`);
    }
  }
});

test('점과 연결선, 말풍선은 그 단계에 있는 물체와 선만 쓴다', () => {
  for (const { short, things, links = [], packets = [], notes = [], off = {} } of steps) {
    for (const id of [...links.flatMap(([a, b]) => [a, b]), ...notes.map((n) => n.on), ...Object.keys(off)]) assert.ok(things[id], `${short} ${id}`);
    for (const id of Object.keys(things)) assert.ok(THINGS[id], `${short} ${id}`);
    for (const p of packets) assert.ok(links.some((l) => l.includes(p.from) && l.includes(p.to) && l[2] === p.lane && (l[3]?.[0] ?? 0) <= p.at && p.end <= (l[3]?.[1] ?? Infinity)), `${short} ${p.from}→${p.to}`);
  }
});

test('답은 요청이 도착한 뒤에 출발한다', () => {
  for (const { short, packets = [] } of steps) {
    for (const back of packets.filter((p) => p.kind === 'answer')) {
      assert.ok(packets.some((p) => p.to === back.from && p.end <= back.at), `${short} ${back.from}→${back.to}`);
    }
  }
});

test('주소가 겹치지 않고, 쓰는 점의 종류가 모두 범례에 있다', () => {
  const unique = (ids) => assert.equal(new Set(ids).size, ids.length);
  unique(subjects.map((s) => s.id));
  for (const s of subjects) unique(s.lessons.map((l) => l.id));
  for (const l of lessons) for (const s of l.steps) for (const p of s.packets ?? []) assert.ok((s.legend ?? l.legend)[p.kind], `${l.id} ${p.kind}`);
});

test('요청 점에는 무엇을 보내는지 이름표가 있다', () => {
  for (const l of lessons) for (const s of l.steps) for (const p of s.packets ?? []) if (p.kind === 'ask') assert.ok(p.tag, `${l.id} ${s.short} ${p.from}→${p.to}`);
});

const CAMERA = subjects.filter((s) => s.id.startsWith('camera')).flatMap((s) => s.lessons);
test('카메라 레슨의 답에는 무엇을 돌려주는지 이름표가 있다', () => {
  for (const l of CAMERA) for (const s of l.steps) for (const p of s.packets ?? []) if (p.kind === 'answer') assert.ok(p.tag, `${l.id} ${s.short} ${p.from}→${p.to}`);
});

test('카메라 레슨의 꺼진 물체에서는 점이 출발하지 않는다', () => {
  for (const { short, packets = [], off = {} } of CAMERA.flatMap((l) => l.steps)) {
    for (const p of packets) {
      const [from = Infinity, until = Infinity] = [off[p.from] ?? []].flat();
      assert.ok(p.at < from || p.at >= until, `${short} ${p.from}→${p.to}`);
    }
  }
});

test('코드는 카드에서 넘치지 않게 한 줄이 39자를 넘지 않는다', () => {
  for (const step of steps) for (const line of Object.values(codesOf(step)).join('\n').split('\n')) assert.ok(line.length <= 39, `${step.short}: ${line}`);
});

test('고른 언어로 보여 주고, 그 언어가 없으면 원래 언어로 보여 준다', () => {
  const codes = codesOf({ code: { TypeScript: 'a', Python: 'b' } });
  assert.deepEqual(['Python', 'Kotlin', null, 'toString'].map((name) => languageOf(codes, name)), ['Python', 'TypeScript', 'TypeScript', 'TypeScript']);
  assert.deepEqual([codesOf({ code: 'git init' }), codesOf({ sql: 'SELECT 1' }), codesOf({})], [{ '': 'git init' }, { '': 'SELECT 1' }, {}]);
});

test('언어 탭의 이름은 정해 둔 것만 쓴다', () => {
  for (const { short, code } of steps) if (typeof code === 'object') for (const name of Object.keys(code)) assert.ok(['TypeScript', 'JavaScript', 'Python', 'Java', 'Kotlin'].includes(name), `${short}: ${name}`);
});

test('주제마다 고른 모양은 실제로 있고, 그 이름을 쓰는 물체가 있다', () => {
  for (const { id, look, lessons } of subjects) {
    const all = lessons.flatMap((l) => l.steps);
    const used = new Set(all.flatMap(({ things, labels = {} }) => Object.keys(things).flatMap((k) => (THINGS[k].label ? [k, labels[k] ?? THINGS[k].label[0]] : []))));
    for (const [name, shape] of Object.entries(look.names)) assert.ok(SHAPES[shape] && used.has(name), `${id} ${name} ${shape}`);
    for (const t of all.flatMap((s) => s.trays ?? [])) assert.ok([undefined, ...Object.keys(TILES)].includes(look.tile?.(t.label)), `${id} ${t.label}`);
    for (const p of all.flatMap((s) => s.packets ?? []).filter((q) => q.kind === 'write')) assert.ok([undefined, ...Object.keys(LOADS)].includes(look.load?.(p)), `${id} ${p.tag}`);
  }
});
