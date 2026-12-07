// library.js — a lista de poemas da Biblioteca.
import { getAll, remove, STATUS_LABELS } from '../services/poems.js';
import { el } from '../utils/dom.js';
import { formatDate } from '../utils/date.js';
import { formatWordCount } from '../utils/text.js';

export async function renderLibrary(view) {
  // Mais recentes primeiro, pela data em que o poema foi escrito
  const poems = (await getAll()).sort((a, b) => b.original_date.localeCompare(a.original_date));

  view.replaceChildren(el('h2', null, 'Biblioteca'));

  if (poems.length === 0) {
    const empty = el('div', 'empty');
    const link = el('a', 'button button-primary', 'Escrever o primeiro poema');
    link.href = '#editor';
    empty.append(el('p', 'empty-title', 'Nenhum poema por aqui ainda.'), link);
    view.append(empty);
    return;
  }

  view.append(el('p', 'lead', poems.length === 1 ? '1 poema no acervo.' : `${poems.length} poemas no acervo.`));
  const list = el('ul', 'poem-list');
  poems.forEach((poem) => list.append(createPoemItem(poem, view)));
  view.append(list);
}

function createPoemItem(poem, view) {
  const item = el('li', 'poem-item');

  const info = el('div');
  const title = el('a', 'poem-title', poem.title);
  title.href = `#poema/${poem.id}`;
  const meta = el('p', 'poem-meta');
  meta.append(
    el('span', null, formatDate(poem.original_date)),
    el('span', null, STATUS_LABELS[poem.status]),
    el('span', null, formatWordCount(poem.content))
  );
  info.append(title, meta);

  const actions = el('div', 'poem-actions');
  const edit = el('a', 'button', 'Editar');
  edit.href = `#editor/${poem.id}`;
  const del = el('button', 'button', 'Excluir');
  del.type = 'button';
  del.addEventListener('click', async () => {
    if (confirm(`Excluir "${poem.title}"? Esta ação não pode ser desfeita.`)) {
      await remove(poem.id);
      renderLibrary(view);
    }
  });
  actions.append(edit, del);

  item.append(info, actions);
  return item;
}
