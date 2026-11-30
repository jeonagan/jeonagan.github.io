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
const postKey = 'knights-frontier-posts';
const list = document.querySelector('#post-list');
const empty = document.querySelector('#empty-state');
const dialog = document.querySelector('#post-dialog');
const form = document.querySelector('#post-form');
const titleInput = document.querySelector('#post-title');
const bodyInput = document.querySelector('#post-body');
const error = document.querySelector('#post-error');
let editingId = null;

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

function readPosts() {
  try {
    const value = JSON.parse(localStorage.getItem(postKey) || '[]');
    return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.body === 'string') : [];
  } catch {
    return [];
  }
}
function savePosts(posts) {
  try {
    localStorage.setItem(postKey, JSON.stringify(posts));
    return true;
  } catch {
    error.textContent = '브라우저 저장 공간에 글을 저장하지 못했습니다.';
    error.hidden = false;
    return false;
  }
}
function renderPosts() {
  list.replaceChildren();
  const posts = readPosts().filter(item => item.folder === folderId && item.topic === topicId);
  empty.hidden = posts.length > 0;
  posts.forEach(post => {
    const card = document.createElement('article');
    card.className = 'post-card';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'post-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    const name = document.createElement('strong');
    name.textContent = post.title;
    const date = document.createElement('small');
    date.textContent = post.date || '';
    toggle.append(name, date);
    const content = document.createElement('div');
    content.className = 'post-content';
    content.hidden = true;
    const body = document.createElement('p');
    body.textContent = post.body;
    const actions = document.createElement('div');
    actions.className = 'post-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = '수정';
    edit.addEventListener('click', () => openEditor(post));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '삭제';
    remove.addEventListener('click', () => {
      if (!confirm(`“${post.title}” 글을 삭제할까요?`)) return;
      if (savePosts(readPosts().filter(item => item.id !== post.id))) renderPosts();
    });
    actions.append(edit, remove);
    content.append(body, actions);
    toggle.addEventListener('click', () => {
      content.hidden = !content.hidden;
      toggle.setAttribute('aria-expanded', String(!content.hidden));
      card.classList.toggle('is-open', !content.hidden);
    });
    card.append(toggle, content);
    list.append(card);
  });
}
function openEditor(post = null) {
  editingId = post?.id || null;
  form.reset();
  error.hidden = true;
  document.querySelector('#post-dialog-title').textContent = post ? '글 수정' : '글 추가';
  titleInput.value = post?.title || '';
  bodyInput.value = post?.body || '';
  dialog.showModal();
  titleInput.focus();
}

document.querySelector('#add-post').addEventListener('click', () => openEditor());
document.querySelector('#post-dialog-close').addEventListener('click', () => dialog.close());
form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title || !body) return;
  const posts = readPosts();
  const existing = posts.find(item => item.id === editingId);
  if (existing) {
    existing.title = title;
    existing.body = body;
  } else {
    posts.unshift({ id: `post-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, folder: folderId, topic: topicId, title, body, date: new Date().toLocaleDateString('ko-KR') });
  }
  if (!savePosts(posts)) return;
  dialog.close();
  renderPosts();
});
renderPosts();
