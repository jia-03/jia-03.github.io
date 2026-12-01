const titleLines = ['前端面试', '笔记'] as const;

export const site = {
  author: 'jia-03',
  title: titleLines.join(''),
  titleLines,
  intro: '这是我备考时留下的技术笔记，记录前端原理、手写题和工程实践。',
};

export const categories = [
  { id: 'fundamentals', title: '前端基础' },
  { id: 'frameworks', title: '前端框架' },
  { id: 'web', title: '浏览器与网络' },
  { id: 'engineering', title: '工程实践' },
  { id: 'coding', title: '算法与手写题' },
  { id: 'misc', title: '杂项' },
] as const;

export const noteUrl = (id: string) => `/notes/${id}/`;
