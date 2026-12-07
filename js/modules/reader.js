// reader.js — a página de leitura de um poema.
import { getAll, getById, compareChronologically, STATUS_LABELS } from '../services/poems.js';
import { getById as getEraById } from '../services/eras.js';
import { el, createEraTag } from '../utils/dom.js';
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

  const era = poem.era_id ? await getEraById(poem.era_id) : null;
  if (era) meta.append(createEraTag(era));

  const edit = el('a', 'button button-primary', 'Editar');
  edit.href = `#editor/${poem.id}`;
  const actions = el('div', 'poem-actions');
  actions.append(back, edit);

  const article = el('article');
  // O texto fica em um elemento com white-space: pre-wrap (ver components.css),
  // que preserva as quebras de linha e os espaços do poema.
  article.append(el('h2', 'poem-heading', poem.title), meta, el('div', 'poem-text', poem.content));

  view.replaceChildren(article, ...(await createNeighborNav(poem)), actions);
}

// Links para o poema escrito logo antes e logo depois, em ordem cronológica
async function createNeighborNav(poem) {
  const all = (await getAll()).sort(compareChronologically);
  const index = all.findIndex((item) => item.id === poem.id);
  const before = all[index - 1]; // undefined se este for o primeiro poema
  const after = all[index + 1]; // undefined se este for o último

  if (!before && !after) return [];

  const nav = el('nav', 'poem-nav');
  nav.setAttribute('aria-label', 'Outros poemas');
  if (before) nav.append(createNeighborLink(before, 'Escrito antes', 'poem-nav-prev'));
  if (after) nav.append(createNeighborLink(after, 'Escrito depois', 'poem-nav-next'));
  return [nav];
}

function createNeighborLink(poem, label, className) {
  const link = el('a', className);
  link.href = `#poema/${poem.id}`;
  link.append(el('span', 'poem-nav-label', label), el('span', 'poem-nav-title', poem.title));
  return link;
}
