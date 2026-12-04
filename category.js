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
const dialog = document.querySelector('#post-dialog');
const form = document.querySelector('#post-form');
const errorBox = document.querySelector('#post-error');
const loginFields = document.querySelector('#login-fields');
const postFields = document.querySelector('#post-fields');
const textFields = document.querySelector('#post-text-fields');
const linkFields = document.querySelector('#post-link-fields');
const config = window.BLOG_SUPABASE || {};
const configured = Boolean(config.url && config.publishableKey && window.supabase);
const client = configured ? window.supabase.createClient(config.url, config.publishableKey) : null;
let adminSignedIn = false;
let editingId = null;

const staticPosts = folderId === 'knights-frontier-3' && topicId === 'development'
  ? [{
      id: 'time-complexity',
      title: '시간 복잡도 줄이기',
      summary: '시간 복잡도와 점근 표기법, 정올 문제 8개의 단순 풀이와 개선 과정을 정리한 기록',
      content: '@file:time-complexity-reduction.md',
      created_at: '2026-12-04T00:00:00+09:00',
      static: true,
    }]
  : [];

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

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

function notionUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && (
      host === 'notion.site' || host.endsWith('.notion.site') ||
      host === 'notion.so' || host.endsWith('.notion.so') ||
      host === 'app.notion.com' || host === 'www.notion.com'
    );
  } catch {
    return false;
  }
}

function selectedType() {
  return form.querySelector('input[name="post-type"]:checked').value;
}

function showPostType() {
  const isText = selectedType() === 'text';
  textFields.hidden = !isText;
  linkFields.hidden = isText;
  document.querySelector('#post-content').required = isText;
  document.querySelector('#post-url').required = !isText;
}

form.querySelectorAll('input[name="post-type"]').forEach(input => input.addEventListener('change', showPostType));

function renderPosts(posts) {
  list.replaceChildren();
  empty.hidden = posts.length > 0;
  for (const post of posts) {
    const card = document.createElement('article');
    card.className = 'post-card published-post';
    const link = document.createElement('a');
    link.className = 'post-card-link';
    const isText = Boolean(post.content);
    link.href = isText ? `post.html?id=${encodeURIComponent(post.id)}` : post.url;
    if (!isText) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    const heading = document.createElement('h2');
    heading.textContent = post.title;
    const summary = document.createElement('p');
    summary.textContent = post.summary;
    const action = document.createElement('span');
    action.className = 'post-link-label';
    action.textContent = isText ? '글 읽기 →' : '전체 학습 기록 보기 ↗';
    link.append(heading);
    if (post.summary) link.append(summary);
    link.append(action);
    card.append(link);
    if (adminSignedIn && !post.static) {
      const controls = document.createElement('div');
      controls.className = 'post-actions';
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.textContent = '수정';
      edit.addEventListener('click', () => openEditor(post));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '삭제';
      remove.addEventListener('click', async () => {
        if (!confirm(`“${post.title}” 글을 삭제할까요?`)) return;
        const { error } = await client.from('blog_posts').delete().eq('id', post.id);
        if (error) alert('삭제하지 못했습니다. 다시 시도해 주세요.');
        else loadPosts();
      });
      controls.append(edit, remove);
      card.append(controls);
    }
    list.append(card);
  }
}

async function loadPosts() {
  if (!configured) {
    renderPosts(staticPosts);
    return;
  }
  const { data, error } = await client.from('blog_posts')
    .select('id,title,summary,url,content,created_at')
    .eq('folder', folderId).eq('topic', topicId)
    .order('created_at', { ascending: false });
  if (error) {
    renderPosts(staticPosts);
    return;
  }
  const posts = data || [];
  const hasStaticArticle = posts.some(post =>
    String(post.id) === '2' ||
    post.content === '@file:time-complexity-reduction.md' ||
    post.title.includes('시간 복잡도 줄이기')
  );
  renderPosts(hasStaticArticle ? posts : [...staticPosts, ...posts]);
}

async function refreshAdmin() {
  if (!configured) return;
  const { data } = await client.auth.getUser();
  const { data: admin } = data.user
    ? await client.from('blog_admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
    : { data: null };
  adminSignedIn = Boolean(admin);
  loginFields.hidden = adminSignedIn;
  postFields.hidden = !adminSignedIn;
}

async function openEditor(post = null) {
  editingId = post?.id || null;
  form.reset();
  showError('');
  document.querySelector('#post-dialog-title').textContent = post ? '글 수정' : '글 추가';
  document.querySelector('#post-save').textContent = post ? '수정하기' : '공개하기';
  document.querySelector('#post-title').value = post?.title || '';
  document.querySelector('#post-summary').value = post?.summary || '';
  const content = post?.content === '@file:time-complexity-reduction.md'
    ? await fetch('time-complexity-reduction.md').then(response => response.ok ? response.text() : '')
    : post?.content || '';
  document.querySelector('#post-content').value = content;
  document.querySelector('#post-url').value = post?.url || '';
  form.querySelector(`input[name="post-type"][value="${post?.content ? 'text' : post ? 'link' : 'text'}"]`).checked = true;
  showPostType();
  loginFields.hidden = adminSignedIn;
  postFields.hidden = !adminSignedIn;
  dialog.showModal();
}

document.querySelector('#add-post').addEventListener('click', async () => {
  if (!configured) {
    alert('공개 글 저장소를 연결하는 중입니다. 설정이 완료되면 이 버튼으로 글을 추가할 수 있습니다.');
    return;
  }
  await refreshAdmin();
  openEditor();
});
document.querySelector('#post-dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#admin-login').addEventListener('click', async () => {
  showError('');
  const email = document.querySelector('#admin-email').value.trim();
  const password = document.querySelector('#admin-password').value;
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return showError('로그인 정보를 확인해 주세요.');
  await refreshAdmin();
  if (!adminSignedIn) {
    await client.auth.signOut();
    return showError('이 계정에는 글을 추가할 권한이 없습니다.');
  }
  showError('');
  loadPosts();
});
document.querySelector('#admin-logout').addEventListener('click', async () => {
  await client.auth.signOut();
  adminSignedIn = false;
  dialog.close();
  loadPosts();
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!adminSignedIn) return showError('관리자 로그인이 필요합니다.');
  const title = document.querySelector('#post-title').value.trim();
  const summary = document.querySelector('#post-summary').value.trim();
  const isText = selectedType() === 'text';
  const content = isText ? document.querySelector('#post-content').value.trim() : '';
  const url = isText ? '' : document.querySelector('#post-url').value.trim();
  if (!title || (isText ? !content : !notionUrl(url))) return showError(isText ? '제목과 본문을 입력해 주세요.' : '제목과 공개 노션 주소를 확인해 주세요.');
  const saveButton = document.querySelector('#post-save');
  saveButton.disabled = true;
  showError('');
  const query = editingId
    ? client.from('blog_posts').update({ title, summary, url, content }).eq('id', editingId)
    : client.from('blog_posts').insert({ folder: folderId, topic: topicId, title, summary, url, content });
  const { error } = await query;
  saveButton.disabled = false;
  if (error) return showError('저장하지 못했습니다. 권한과 입력값을 확인해 주세요.');
  dialog.close();
  loadPosts();
});

if (configured) {
  refreshAdmin().then(loadPosts);
} else {
  loadPosts();
}
