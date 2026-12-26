import { box, iso, paper, put, svg } from '../../iso.js';
import { shape } from './shape.js';
import { trust } from './trust.js';
import { what } from './what.js';
import { work } from './work.js';

const at = (x, y) => iso(x, y, 12).join(' ');

export const llmWiki = {
  id: 'llm-wiki',
  title: 'LLM 위키',
  summary: '읽은 글을 LLM이 이어진 페이지로 정리해 쌓는, 자라는 지식 창고',
  color: 'var(--plum)',
  // 서로 이어진 페이지들과 뒤에 세운 원문
  art: () => [
    put(-14, -44, 12, paper(44, 62)),
    svg('path', { class: 'icon', d: `M${at(-52, 14)}L${at(44, 4)}M${at(-52, 14)}L${at(8, 62)}M${at(44, 4)}L${at(8, 62)}` }),
    put(-52, 14, 12, box('violet', 24, 24, 16, 7)),
    put(44, 4, 12, box('blue', 24, 24, 16, 7)),
    put(8, 62, 12, box('green', 24, 24, 16, 7)),
  ],
  look: {
    names: { LLM: 'robot', 원문: 'papers', 위키: 'books', 검색: 'lens' },
    tile: () => 'sheet',
    load: () => 'sheet',
  },
  lessons: [what, shape, work, trust],
  soon: [],
};
