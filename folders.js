// Add a { id, title } entry here to publish another file for every visitor.
const publishedFolders = [
  { id: 'knights-frontier-3', title: 'Knights Frontier 3' },
];
const localFolderKey = 'knights-frontier-local-folders';

function readLocalFolders() {
  try {
    const value = JSON.parse(localStorage.getItem(localFolderKey) || '[]');
    return Array.isArray(value) ? value.filter(item => item && /^local-[a-z0-9-]+$/.test(item.id) && typeof item.title === 'string') : [];
  } catch {
    return [];
  }
}

const folders = [...publishedFolders, ...readLocalFolders()];
const collection = document.querySelector('#collections');
const template = document.querySelector('[data-folder-template]');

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
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    content.hidden = isOpen;
    section.classList.toggle('is-open', !isOpen);
  });
  section.querySelectorAll('.category-card').forEach(link => {
    const url = new URL(link.href);
    url.searchParams.set('folder', folder.id);
    link.href = url.pathname + url.search;
  });
  if (folder.id.startsWith('local-')) {
    const remove = document.createElement('button');
    remove.className = 'folder-remove';
    remove.type = 'button';
    remove.textContent = '이 브라우저에서 파일 삭제';
    remove.addEventListener('click', () => {
      const index = folders.findIndex(item => item.id === folder.id);
      if (index < 0) return;
      try {
        localStorage.setItem(localFolderKey, JSON.stringify(folders.filter(item => item.id.startsWith('local-') && item.id !== folder.id)));
        folders.splice(index, 1);
        section.remove();
      } catch {
        remove.textContent = '삭제하지 못했습니다. 저장 공간을 확인해 주세요.';
      }
    });
    section.querySelector('.folder-body').append(remove);
  }
  return section;
}

if (collection && template) {
  const fragment = document.createDocumentFragment();
  folders.forEach(folder => fragment.append(renderFolder(folder)));
  template.replaceWith(fragment);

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
    try {
      localStorage.setItem(localFolderKey, JSON.stringify([...readLocalFolders(), folder]));
    } catch {
      error.textContent = '브라우저 저장 공간에 파일을 저장하지 못했습니다.';
      error.hidden = false;
      return;
    }
    folders.push(folder);
    const section = renderFolder(folder);
    collection.append(section);
    dialog.close();
    section.querySelector('.folder-tab').focus();
    section.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
}
