const topics = {
  development: ['개발', '만들고 개선하며 배운 것'],
  ctf: ['CTF/Wargame', '문제를 풀며 남긴 사고 과정'],
  bounty: ['Bug Bounty', '취약점을 탐구한 기록'],
  writing: ['블로그/기술문서', '지식을 정리한 글과 문서'],
  research: ['논문/컨퍼런스', '새로운 관점을 만난 자리'],
  challenge: ['공모전/자격증', '도전과 준비의 과정'],
};

const params = new URLSearchParams(location.search);
const topicId = params.get('topic');
const folderId = params.get('folder') || 'knights-frontier-3';
const topic = topics[topicId];
const category = getCategories(folderId).find(item => item.id === topicId);
const folder = folders.find(item => item.id === folderId);
const list = document.querySelector('#post-list');
const empty = document.querySelector('#empty-state');

if (category) {
  const categoryName = category.title;
  document.title = `${categoryName} | 기록의 전선`;
  document.querySelector('#category-title').textContent = categoryName;
  document.querySelector('#category-description').textContent = topic && categoryName === topic[0] ? topic[1] : '자료와 기록을 모아둔 공간입니다.';
}
if (folder) {
  document.querySelector('#folder-title').textContent = folder.title;
  document.querySelector('#back-to-folder').href = `index.html#${folder.id}`;
}

const posts = (typeof publishedPosts === 'undefined' ? [] : publishedPosts)
  .filter(post => post.folder === folderId && post.topic === topicId && /^https:\/\//.test(post.url));
empty.hidden = posts.length > 0;
for (const post of posts) {
  const card = document.createElement('a');
  card.className = 'post-card published-post';
  card.href = post.url;
  card.target = '_blank';
  card.rel = 'noopener noreferrer';
  const heading = document.createElement('h2');
  heading.textContent = post.title;
  const summary = document.createElement('p');
  summary.textContent = post.summary;
  const action = document.createElement('span');
  action.className = 'post-link-label';
  action.textContent = '전체 학습 기록 보기 ↗';
  card.append(heading, summary, action);
  list.append(card);
}
