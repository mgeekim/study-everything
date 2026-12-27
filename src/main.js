// 주소에 맞는 화면을 연다: #/ 홈, #/database 주제, #/database/why/3 레슨의 3단계, #/search/표 검색
import { version } from '../package.json';
import { $, make } from './dom.js';
import { closeLesson, openLesson } from './lesson.js';
import { openHome, openSearch, openSubject } from './pages.js';
import { subjects } from './subjects/index.js';
import './theme.js';

let shown;

function render() {
  const [, subjectId, lessonId, n] = location.hash.split('/');
  const subject = subjects.find((s) => s.id === subjectId);
  const lesson = subject?.lessons.find((l) => l.id === lessonId);
  const searching = subjectId === 'search';
  const title = searching ? '검색' : subject?.title;
  const page = searching ? 'search' : lesson ? `${subject.id}/${lesson.id}` : (subject?.id ?? '');
  if (page !== shown) {
    document.body.className = lesson ? 'in-lesson' : title ? 'in-subject' : 'in-home';
    $('lesson').hidden = !lesson;
    $('page').hidden = !!lesson;
    $('crumbs').replaceChildren(
      ...(lesson ? [make('a', { href: `#/${subject.id}`, textContent: subject.title }), make('h1', { textContent: lesson.title, tabIndex: -1 })] : []),
      ...(title && !lesson ? [make('span', { textContent: title })] : []),
    );
    document.title = [lesson?.title, title, 'Study Everything'].filter(Boolean).join(' | ');
    if (!lesson) {
      closeLesson();
      if (!searching) subject ? openSubject(subject) : openHome();
    }
  }
  if (searching) openSearch(lessonId);
  if (lesson) {
    const next = subject.lessons[subject.lessons.indexOf(lesson) + 1];
    openLesson(subject, lesson, (Math.trunc(Number(n)) || 1) - 1, next ? { href: `#/${subject.id}/${next.id}/1`, label: `다음 레슨: ${next.title}` } : { href: `#/${subject.id}`, label: '레슨 목록으로' });
  }
  if (lesson && page === shown) {
    const view = document.querySelector('.view');
    if (view.getBoundingClientRect().top < 0) view.scrollIntoView(); // 좁은 화면에서 설명을 읽던 자리에 머물면 새 그림이 가려진다
  }
  if (shown !== undefined && page !== shown) {
    scrollTo(0, 0);
    document.querySelector(lesson ? '#crumbs h1' : searching ? '#query' : '#page h1').focus({ preventScroll: true }); // 화면이 바뀐 것을 화면 낭독기에 알린다
  }
  shown = page;
}

function goSearch() {
  if (shown === 'search') $('query').focus();
  else location.hash = '#/search';
}
$('search').addEventListener('click', goSearch);
addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return;
  e.preventDefault();
  goSearch();
});
$('version').textContent = `V${version}`;
addEventListener('hashchange', render);
render();
