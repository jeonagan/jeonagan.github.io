// Add { id, title } here to publish a file. Only Knights Frontier starts with categories.
const publishedFolders = [{ id: 'knights-frontier-3', title: 'Knights Frontier 3' }];
const localFolderKey = 'knights-frontier-local-folders';
const categoryKey = 'knights-frontier-folder-categories';
const legacyNameKey = 'knights-frontier-category-names';
const folderPostKey = 'knights-frontier-posts';
const defaultCategories = [
  { id: 'development', title: '개발' }, { id: 'ctf', title: 'CTF/Wargame' },
  { id: 'bounty', title: 'Bug Bounty' }, { id: 'writing', title: '블로그/기술문서' },
  { id: 'research', title: '논문/컨퍼런스' }, { id: 'challenge', title: '공모전/자격증' },
];

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}
function readLocalFolders() {
  const value = readJson(localFolderKey, []);
  return Array.isArray(value) ? value.filter(item => item && /^local-[a-z0-9-]+$/.test(item.id) && typeof item.title === 'string') : [];
}
function readPostsForFolders() {
  const value = readJson(folderPostKey, []);
  return Array.isArray(value) ? value : [];
}
function readCategoryStore() {
  const value = readJson(categoryKey, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}
function getCategories(folderId) {
  const stored = readCategoryStore()[folderId];
  if (Array.isArray(stored)) {
    return stored.filter(item => item && /^[a-z0-9-]+$/.test(item.id) && typeof item.title === 'string');
  }
  if (folderId === 'knights-frontier-3') {
    const oldNames = readJson(legacyNameKey, {})[folderId] || {};
    return defaultCategories.map(item => ({ ...item, title: oldNames[item.id] || item.title }));
  }
  // Preserve notes made in local files before categories became optional.
  const used = new Set(readPostsForFolders().filter(item => item.folder === folderId).map(item => item.topic));
  const oldNames = readJson(legacyNameKey, {})[folderId] || {};
  return defaultCategories.filter(item => used.has(item.id)).map(item => ({ ...item, title: oldNames[item.id] || item.title }));
}

const folders = [...readLocalFolders().reverse(), ...publishedFolders];
const collection = document.querySelector('#collections');
const stack = document.querySelector('#folder-stack');
const template = document.querySelector('[data-folder-template]');
const iconTemplates = template ? [...template.querySelectorAll('.category-card')].map(link => [new URL(link.href).searchParams.get('topic'), link.cloneNode(true)]) : [];

function layoutStack() {
  if (!stack) return;
  const sections = [...stack.querySelectorAll('.folder-section')];
  sections.forEach((section, index) => {
    section.style.setProperty('--folder-order', index);
    section.style.zIndex = index + 1;
  });
  const step = matchMedia('(max-width:650px)').matches ? 56 : 64;
  const front = sections.at(-1);
  stack.style.height = front ? `${(sections.length - 1) * step + front.offsetHeight}px` : '0px';
}
function bringToFront(section) { stack.append(section); layoutStack(); }

function renderCategoryCard(folderId, category) {
  const saved = iconTemplates.find(([id]) => id === category.id)?.[1];
  const link = saved ? saved.cloneNode(true) : document.createElement('a');
  if (!saved) {
    link.className = 'category-card';
    link.innerHTML = '<span class="card-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M12 6h18l7 7v29H12zM30 6v8h7M18 23h13M18 30h13M18 37h9"/></svg></span><h3></h3>';
  }
  link.href = `category.html?topic=${encodeURIComponent(category.id)}&folder=${encodeURIComponent(folderId)}`;
  link.querySelector('h3').textContent = category.title;
  return link;
}
function updateCategoryPanel(section, folderId) {
  const categories = getCategories(folderId);
  const grid = section.querySelector('.category-grid');
  grid.replaceChildren(...categories.map(category => renderCategoryCard(folderId, category)));
  section.querySelector('.empty-categories').hidden = categories.length > 0;
  layoutStack();
}

function renderFolder(folder) {
  const section = template.cloneNode(true);
  section.removeAttribute('data-folder-template');
  section.id = folder.id;
  const button = section.querySelector('.folder-tab');
  const content = section.querySelector('.category-grid');
  button.textContent = folder.title;
  content.id = `${folder.id}-content`;
  button.setAttribute('aria-controls', content.id);
  button.addEventListener('click', () => {
    bringToFront(section);
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    stack.querySelectorAll('.folder-section').forEach(other => {
      if (other === section) return;
      other.classList.remove('is-open');
      other.querySelector('.folder-tab').setAttribute('aria-expanded', 'false');
      other.querySelector('.category-grid').hidden = true;
    });
    button.setAttribute('aria-expanded', String(!isOpen));
    content.hidden = isOpen;
    section.classList.toggle('is-open', !isOpen);
    layoutStack();
  });
  const empty = document.createElement('p');
  empty.className = 'empty-categories';
  empty.textContent = '아직 카테고리가 없습니다. 아래 버튼을 눌러 직접 추가해 주세요.';
  section.querySelector('.folder-body').append(empty);
  const manage = document.createElement('button');
  manage.className = 'category-edit-button';
  manage.type = 'button';
  manage.textContent = '카테고리 관리';
  manage.addEventListener('click', () => openCategoryEditor(folder, section));
  section.querySelector('.folder-body').append(manage);
  if (folder.id.startsWith('local-')) {
    const remove = document.createElement('button');
    remove.className = 'folder-delete';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `${folder.title} 삭제`);
    remove.addEventListener('click', () => {
      if (!confirm(`“${folder.title}” 파일과 이 브라우저에 저장한 글을 삭제할까요?`)) return;
      try {
        localStorage.setItem(localFolderKey, JSON.stringify(readLocalFolders().filter(item => item.id !== folder.id)));
        localStorage.setItem(folderPostKey, JSON.stringify(readPostsForFolders().filter(item => item.folder !== folder.id)));
        const all = readCategoryStore();
        delete all[folder.id];
        localStorage.setItem(categoryKey, JSON.stringify(all));
        const index = folders.findIndex(item => item.id === folder.id);
        if (index >= 0) folders.splice(index, 1);
        section.remove();
        layoutStack();
      } catch { alert('삭제하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.'); }
    });
    section.querySelector('.folder-heading').append(remove);
  }
  updateCategoryPanel(section, folder.id);
  return section;
}

function addCategoryRow(category = { id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, title: '' }) {
  const row = document.createElement('div');
  row.className = 'category-row';
  row.dataset.id = category.id;
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 40;
  input.required = true;
  input.placeholder = '카테고리 이름';
  input.value = category.title;
  input.setAttribute('aria-label', '카테고리 이름');
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '삭제';
  remove.setAttribute('aria-label', `${category.title || '새 카테고리'} 삭제`);
  remove.addEventListener('click', () => row.remove());
  row.append(input, remove);
  document.querySelector('#category-fields').append(row);
  return input;
}
function openCategoryEditor(folder, section) {
  const dialog = document.querySelector('#category-dialog');
  const form = document.querySelector('#category-form');
  const fields = document.querySelector('#category-fields');
  fields.replaceChildren();
  getCategories(folder.id).forEach(addCategoryRow);
  document.querySelector('#category-dialog-folder').textContent = folder.title;
  dialog.showModal();
  document.querySelector('#category-add').onclick = () => addCategoryRow().focus();
  form.onsubmit = event => {
    event.preventDefault();
    const categories = [...fields.querySelectorAll('.category-row')].map(row => ({ id: row.dataset.id, title: row.querySelector('input').value.trim() }));
    if (categories.some(item => !item.title)) return;
    const removed = getCategories(folder.id).filter(item => !categories.some(next => next.id === item.id));
    const removedIds = new Set(removed.map(item => item.id));
    const posts = readPostsForFolders();
    if (posts.some(item => item.folder === folder.id && removedIds.has(item.topic)) && !confirm('삭제한 카테고리의 글도 함께 지울까요?')) return;
    try {
      const all = readCategoryStore();
      all[folder.id] = categories;
      localStorage.setItem(categoryKey, JSON.stringify(all));
      if (removedIds.size) localStorage.setItem(folderPostKey, JSON.stringify(posts.filter(item => !(item.folder === folder.id && removedIds.has(item.topic)))));
      updateCategoryPanel(section, folder.id);
      dialog.close();
    } catch { alert('카테고리를 저장하지 못했습니다.'); }
  };
}

if (collection && stack && template) {
  const fragment = document.createDocumentFragment();
  folders.forEach(folder => fragment.append(renderFolder(folder)));
  template.replaceWith(fragment);
  layoutStack();
  window.addEventListener('resize', layoutStack);
  const dialog = document.querySelector('#folder-dialog');
  const form = document.querySelector('#folder-form');
  const nameInput = document.querySelector('#folder-name');
  const error = document.querySelector('#folder-error');
  document.querySelector('#add-folder-button').addEventListener('click', () => {
    error.hidden = true;
    form.reset();
    dialog.showModal();
    nameInput.focus();
  });
  document.querySelector('#folder-dialog-close').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const title = nameInput.value.trim();
    if (!title) return;
    if (folders.some(item => item.title.toLocaleLowerCase() === title.toLocaleLowerCase())) {
      error.textContent = '같은 이름의 파일이 이미 있습니다.';
      error.hidden = false;
      return;
    }
    const folder = { id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, title };
    try { localStorage.setItem(localFolderKey, JSON.stringify([...readLocalFolders(), folder])); }
    catch { error.textContent = '브라우저 저장 공간에 파일을 저장하지 못했습니다.'; error.hidden = false; return; }
    folders.push(folder);
    const section = renderFolder(folder);
    stack.prepend(section);
    layoutStack();
    dialog.close();
    section.querySelector('.folder-tab').focus();
    stack.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  document.querySelector('#category-dialog-close').addEventListener('click', () => document.querySelector('#category-dialog').close());
}
