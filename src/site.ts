const titleLines = ['前端面试', '笔记'] as const;

export const site = {
  title: titleLines.join(''),
  titleLines,
  intro: '把以前准备前端面试时整理的笔记放在这里。从基础知识到工程实践，按专题查阅。',
};

export const categories = [
  { id: 'fundamentals', title: '前端基础', description: 'HTML、CSS、JavaScript' },
  { id: 'frameworks', title: '前端框架', description: 'Vue、React 与核心原理' },
  { id: 'web', title: '浏览器与网络', description: '浏览器原理、HTTP' },
  { id: 'engineering', title: '工程实践', description: '构建、性能、Hybrid' },
  { id: 'coding', title: '算法与手写题', description: '手写实现、排序与查找' },
] as const;

export const noteUrl = (id: string) => `/notes/${id}/`;
