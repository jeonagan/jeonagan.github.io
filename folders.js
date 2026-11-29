// Add another { id, title } entry to create a new folder with the same six categories.
const folders = [
  { id: 'knights-frontier-3', title: 'Knights Frontier 3' },
];

const collection = document.querySelector('#collections');
const template = document.querySelector('[data-folder-template]');
if (collection && template) {
  const fragment = document.createDocumentFragment();
  for (const folder of folders) {
    const section = template.cloneNode(true);
    section.removeAttribute('data-folder-template');
    section.id = folder.id;
    section.querySelector('h2').textContent = folder.title;
    section.querySelectorAll('.category-card').forEach((link) => {
      const url = new URL(link.href);
      url.searchParams.set('folder', folder.id);
      link.href = url.pathname + url.search;
    });
    fragment.appendChild(section);
  }
  template.replaceWith(fragment);
}
