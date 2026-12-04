const id = new URLSearchParams(location.search).get('id');
const config = window.BLOG_SUPABASE || {};
const status = document.querySelector('#post-status');

async function loadPost() {
  if (!/^\d+$/.test(id || '') || !config.url || !config.publishableKey || !window.supabase) {
    status.textContent = '글을 찾을 수 없습니다.';
    return;
  }

  const client = window.supabase.createClient(config.url, config.publishableKey);
  const { data: post, error } = await client.from('blog_posts')
    .select('title,summary,content,folder,topic,created_at')
    .eq('id', id).maybeSingle();
  if (error || !post || !post.content) {
    status.textContent = '글을 찾을 수 없습니다.';
    return;
  }

  document.title = `${post.title} | 기록의 전선`;
  document.querySelector('#post-title').textContent = post.title;
  document.querySelector('#post-category').textContent = '기록';
  const summary = document.querySelector('#post-summary');
  summary.textContent = post.summary;
  summary.hidden = !post.summary;
  const date = document.querySelector('#post-date');
  date.dateTime = post.created_at;
  date.textContent = new Date(post.created_at).toLocaleDateString('ko-KR');
  document.querySelector('#post-back').href = `category.html?topic=${encodeURIComponent(post.topic)}&folder=${encodeURIComponent(post.folder)}`;

  const body = document.querySelector('#post-body');
  for (const paragraph of post.content.split(/\n\s*\n/)) {
    const element = document.createElement('p');
    element.textContent = paragraph;
    body.append(element);
  }
  document.querySelector('#article').hidden = false;
  status.hidden = true;
}

loadPost();
