// 홈(주제 목록)과 주제(레슨 목록), 검색 화면
import { version } from '../package.json';
import { $, make } from './dom.js';
import { box, g, plate, svg } from './iso.js';
import { collect, excerpt, search, split, withoutTail, wordsOf } from './search.js';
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
    make('p', { className: 'version', textContent: `V${version}` }),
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

const LIMIT = 50;
let entries; // 글은 처음 검색할 때 한 번만 모은다

// encoded는 주소에 적힌 검색어
export function openSearch(encoded = '') {
  let query = encoded;
  try { query = decodeURIComponent(encoded); } catch {} // 잘못된 % 주소는 적힌 그대로 찾는다
  const input = make('input', { id: 'query', type: 'search', value: query, autocomplete: 'off' });
  const count = make('p', { className: 'count', ariaLive: 'polite' });
  const list = make('ul', { className: 'found' });
  const more = make('p', { className: 'count' });

  function show(composing) {
    let words = wordsOf(input.value);
    if (words.length) entries ??= collect(subjects);
    let found = words.length ? search(entries, words) : [];
    if (composing && !found.length) {
      words = wordsOf(withoutTail(input.value));
      found = words.length ? search(entries, words) : [];
    }
    const marked = (text) => split(text, words).map((part, i) => (i % 2 ? make('mark', { textContent: part }) : part));
    count.textContent = !words.length ? '찾고 싶은 낱말을 적어 보세요. 여러 개를 적으면 모두 들어 있는 것만 찾습니다.' : found.length ? `${found.length}개를 찾았습니다.` : '찾은 것이 없습니다. 다른 낱말로 찾아보세요.';
    list.replaceChildren(...found.slice(0, LIMIT).map(({ href, where, name, title, text }) => {
      const near = excerpt(text, words);
      return make('li', {}, make('a', { href }, make('small', { textContent: where }), make('strong', {}, ...marked(name)), ' ', make('span', {}, ...marked(title)), ...(near ? [make('p', {}, ...marked(near))] : [])));
    }));
    more.textContent = found.length > LIMIT ? `외 ${found.length - LIMIT}개, 낱말을 더 적어 보세요.` : '';
  }

  function update(e) {
    show(e.isComposing);
    history.replaceState(null, '', `#/search${input.value ? `/${encodeURIComponent(input.value)}` : ''}`);
  }
  input.addEventListener('input', update);
  input.addEventListener('compositionend', update); // 조합이 끝날 때는 input이 오지 않는다
  $('page').replaceChildren(make('h1', { textContent: '검색', tabIndex: -1 }), make('label', { htmlFor: 'query', className: 'lead', textContent: '모든 주제와 레슨에서 찾습니다.' }), input, count, list, more);
  show();
  input.focus();
}
