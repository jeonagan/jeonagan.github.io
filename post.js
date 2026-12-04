const id = new URLSearchParams(location.search).get('id');
const config = window.BLOG_SUPABASE || {};
const status = document.querySelector('#post-status');

async function loadPost() {
  let post;

  if (id === 'time-complexity') {
    post = {
      title: '시간 복잡도 줄이기',
      summary: '시간 복잡도와 점근 표기법, 정올 문제 8개의 단순 풀이와 개선 과정을 정리한 기록',
      content: '@file:time-complexity-reduction.md',
      folder: 'knights-frontier-3',
      topic: 'development',
      created_at: '2026-12-04T00:00:00+09:00',
    };
  } else {
    if (!/^\d+$/.test(id || '') || !config.url || !config.publishableKey || !window.supabase) {
      status.textContent = '글을 찾을 수 없습니다.';
      return;
    }

    const client = window.supabase.createClient(config.url, config.publishableKey);
    const result = await client.from('blog_posts')
      .select('title,summary,content,folder,topic,created_at')
      .eq('id', id).maybeSingle();
    if (result.error || !result.data || !result.data.content) {
      status.textContent = '글을 찾을 수 없습니다.';
      return;
    }
    post = result.data;
  }

  // The first long-form article lives in the published site as Markdown.
  // Once edited through the admin form, the database copy takes precedence.
  const staticArticle = id === '2' || post.content === '@file:time-complexity-reduction.md';
  if (staticArticle) {
    const response = await fetch('time-complexity-reduction.md');
    if (!response.ok) {
      status.textContent = '글을 불러오지 못했습니다.';
      return;
    }
    post.content = await response.text();
  }

  document.title = `${post.title} | 기록의 전선`;
  document.querySelector('#post-title').textContent = post.title;
  document.querySelector('#post-category').textContent = '개발 · Knights Frontier 3';
  const summary = document.querySelector('#post-summary');
  summary.textContent = post.summary;
  summary.hidden = !post.summary;
  const date = document.querySelector('#post-date');
  date.dateTime = post.created_at;
  date.textContent = new Date(post.created_at).toLocaleDateString('ko-KR');
  document.querySelector('#post-back').href = `category.html?topic=${encodeURIComponent(post.topic)}&folder=${encodeURIComponent(post.folder)}`;

  const body = document.querySelector('#post-body');
  if (window.marked && window.DOMPurify?.isSupported) {
    body.innerHTML = window.DOMPurify.sanitize(window.marked.parse(post.content));
    body.querySelectorAll('a[href]').forEach(link => {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    });
  } else {
    for (const paragraph of post.content.split(/\n\s*\n/)) {
      const element = document.createElement('p');
      element.textContent = paragraph;
      body.append(element);
    }
  }
  document.querySelector('#article').hidden = false;
  status.hidden = true;
  if (window.MathJax?.startup?.promise) {
    window.MathJax.startup.promise.then(() => window.MathJax.typesetPromise([body]));
  }
}

loadPost();
