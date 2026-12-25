// 홈(주제 목록)과 주제(레슨 목록) 화면
import { $, make } from './dom.js';
import { box, g, plate, svg } from './iso.js';
import { subjects } from './subjects/index.js';

const island = (cls, ...shapes) => svg('svg', { class: 'art', viewBox: '-170 -155 340 275', 'aria-hidden': 'true' }, g(cls, ...shapes));
const artOf = (subject) => island('float', box('sand', 92, 92, 12, 14), ...subject.art());

function tint(e, subject) {
  e.style.setProperty('--accent', subject.color);
  return e;
}

export function openHome() {
  $('page').replaceChildren(
    make('h1', { textContent: '움직이는 그림으로 배웁니다', tabIndex: -1 }),
    make('p', { className: 'lead', textContent: '배우고 싶은 주제를 고르세요.' }),
    make('ul', { className: 'subjects' },
      ...subjects.map((s) =>
        make('li', {}, tint(make('a', { className: 'subject', href: `#/${s.id}` }, artOf(s),
          make('div', {}, make('h2', { textContent: s.title }), make('p', { textContent: s.summary }), make('b', { textContent: `레슨 ${s.lessons.length}개` }))), s)),
      ),
      make('li', {}, make('div', { className: 'subject empty' }, island('plot', plate('', -92, -92, 92, 92, 14)),
        make('div', {}, make('h2', { textContent: '다음 주제' }), make('p', { textContent: '새로운 주제가 이 자리에 놓입니다.' })))),
    ),
  );
}

export function openSubject(subject) {
  const row = (n, title, summary, end) => [make('i', { textContent: n }), make('span', {}, make('strong', { textContent: title }), ...(summary ? [make('small', { textContent: summary })] : [])), make('small', { textContent: end })];
  $('page').replaceChildren(
    tint(make('section', { className: 'intro' }, artOf(subject),
      make('div', {}, make('h1', { textContent: subject.title, tabIndex: -1 }), make('p', { className: 'lead', textContent: subject.summary }))), subject),
    tint(make('ol', { className: 'lessons' },
      ...subject.lessons.map((l, i) => make('li', {}, make('a', { href: `#/${subject.id}/${l.id}/1` }, ...row(i + 1, l.title, l.summary, `${l.steps.length}단계`)))),
      ...subject.soon.map((title, i) => make('li', {}, make('div', { className: 'soon' }, ...row(subject.lessons.length + i + 1, title, '', '준비 중')))),
    ), subject),
  );
}
