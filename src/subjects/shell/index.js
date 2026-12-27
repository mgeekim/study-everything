import { box, onFace, put, svg } from '../../iso.js';
import { SHAPES } from '../../shapes.js';
import { pipe } from './pipe.js';
import { place } from './place.js';
import { quote } from './quote.js';
import { right } from './right.js';
import { script } from './script.js';
import { server } from './server.js';
import { why } from './why.js';

export const shell = {
  id: 'shell',
  title: '터미널과 셸',
  summary: '글로 컴퓨터에 일을 시키고, 작은 명령을 이어 되풀이하는 일을 맡기는 방법',
  color: 'var(--moss)',
  // 커서가 깜박이는 터미널과 그 앞에 나란히 선 명령 낱말
  art: () => [
    put(-6, -30, 12, svg('g', { transform: 'scale(1.4)' }, ...SHAPES.terminal('green'))),
    ...[['gold', 13, -46], ['violet', 13, -4], ['blue', 24, 48]].map(([tone, w, x]) => put(x, 50, 12, svg('g', {}, box(tone, w, 14, 14, 4), onFace(-w, 14, 14, svg('path', { class: 'icon', d: `M6 7h${w * 2 - 12}` }))))),
  ],
  look: {
    names: {
      터미널: 'browser', '파일 창': 'browser', 셸: 'terminal', '서버의 셸': 'terminal', '새 셸': 'terminal', '신청 앱': 'listPhone',
      '새 녹음': 'cabinet', sop: 'cabinet', '/': 'cabinet', home: 'cabinet', etc: 'cabinet', 'minji 집': 'cabinet', choir: 'cabinet', '~/bin': 'cabinet', '/usr/bin': 'cabinet', '지금 폴더': 'cabinet', 휴지통: 'bin', 'USB 메모리': 'connector', 시스템: 'building',
      ls: 'cog', cut: 'cog', grep: 'funnel', sort: 'belt', uniq: 'calculator', rm: 'cog', sudo: 'gate', 변환: 'reels', tmux: 'layers', systemd: 'robot', cron: 'clock',
      '명령 기록': 'papers', 변수: 'directory', 'list.txt': 'papers', 'ok.txt': 'papers', 'tidy.sh': 'papers', '임시 파일': 'papers', '설정 파일': 'papers',
    },
    tile: (label) => (/파일/.test(label) ? 'sheet' : undefined),
    load: () => 'sheet',
  },
  lessons: [why, place, quote, pipe, right, script, server],
  soon: [],
};
