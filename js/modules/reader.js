// reader.js — a página de leitura de um poema.
import { getById, STATUS_LABELS } from '../services/poems.js';
import { el } from '../utils/dom.js';
import { formatDate } from '../utils/date.js';
import { formatWordCount } from '../utils/text.js';

export async function renderPoem(view, id) {
  const poem = await getById(id);
  const back = el('a', 'button', 'Voltar à biblioteca');
  back.href = '#biblioteca';

  if (!poem) {
    view.replaceChildren(el('h2', null, 'Poema não encontrado'), back);
    return;
  }

  const meta = el('p', 'poem-meta');
  meta.append(
    el('span', null, formatDate(poem.original_date)),
    el('span', null, STATUS_LABELS[poem.status]),
    el('span', null, formatWordCount(poem.content))
  );

  const edit = el('a', 'button button-primary', 'Editar');
  edit.href = `#editor/${poem.id}`;
  const actions = el('div', 'poem-actions');
  actions.append(back, edit);

  const article = el('article');
  // O texto fica em um elemento com white-space: pre-wrap (ver components.css),
  // que preserva as quebras de linha e os espaços do poema.
  article.append(el('h2', 'poem-heading', poem.title), meta, el('div', 'poem-text', poem.content));
  view.replaceChildren(article, actions);
}
