// library.js — a lista de poemas da Biblioteca.
import { getAll, remove, compareChronologically, STATUS_LABELS } from '../services/poems.js';
import { getAll as getAllEras } from '../services/eras.js';
import { el, createEraTag } from '../utils/dom.js';
import { formatDate } from '../utils/date.js';
import { formatWordCount } from '../utils/text.js';

// Formas de ordenar a lista. "compare" diz qual de dois poemas vem primeiro.
// A ordenação por era entra na Fase 3, quando as eras existirem.
const SORT_OPTIONS = {
  'data-desc': { label: 'Mais recentes primeiro', compare: (a, b) => compareChronologically(b, a) },
  'data-asc': { label: 'Mais antigos primeiro', compare: compareChronologically },
  titulo: { label: 'Título (A a Z)', compare: (a, b) => a.title.localeCompare(b.title, 'pt-BR') },
  era: { label: 'Era', compare: compareByEra },
};

let currentSort = 'data-desc'; // lembra a escolha enquanto a página estiver aberta
let erasById = new Map(); // eras indexadas pelo id, atualizado a cada renderização
let currentFilter = 'todos';

// Filtros da lista. "Sem classificação" = sem era, sem categoria e sem palavra-chave.
const FILTERS = {
  todos: { label: 'Todos os poemas', test: () => true },
  'sem-classificacao': { label: 'Sem classificação', test: isUnclassified },
};

export async function renderLibrary(view) {
  const poems = await getAll();
  erasById = new Map((await getAllEras()).map((era) => [era.id, era]));

  view.replaceChildren(el('h2', null, 'Biblioteca'));

  if (poems.length === 0) {
    const empty = el('div', 'empty');
    const link = el('a', 'button button-primary', 'Escrever o primeiro poema');
    link.href = '#editor';
    empty.append(el('p', 'empty-title', 'Nenhum poema por aqui ainda.'), link);
    view.append(empty);
    return;
  }

  const list = el('ul', 'poem-list');
  const fillList = () => {
    // .filter devolve uma lista nova, então ordenar aqui não mexe na original
    const visible = poems.filter(FILTERS[currentFilter].test).sort(SORT_OPTIONS[currentSort].compare);
    if (visible.length === 0) {
      list.replaceChildren(el('li', 'poem-item', 'Nenhum poema nesta seleção.'));
      return;
    }
    list.replaceChildren(...visible.map((poem) => createPoemItem(poem, view, erasById.get(poem.era_id))));
  };
  fillList();

  view.append(createToolbar(poems.length, fillList), list);
}

function createToolbar(total, onChange) {
  const toolbar = el('div', 'library-toolbar');
  const count = el('p', 'library-count', total === 1 ? '1 poema no acervo.' : `${total} poemas no acervo.`);

  const label = el('label', 'sort', 'Ordenar por');
  const select = el('select');
  for (const [value, option] of Object.entries(SORT_OPTIONS)) {
    const item = el('option', null, option.label);
    item.value = value;
    select.append(item);
  }
  select.value = currentSort;
  select.addEventListener('change', () => {
    currentSort = select.value;
    onChange();
  });

  label.append(select);

  const filterLabel = el('label', 'sort', 'Mostrar');
  const filterSelect = el('select');
  for (const [value, option] of Object.entries(FILTERS)) {
    const item = el('option', null, option.label);
    item.value = value;
    filterSelect.append(item);
  }
  filterSelect.value = currentFilter;
  filterSelect.addEventListener('change', () => {
    currentFilter = filterSelect.value;
    onChange();
  });
  filterLabel.append(filterSelect);

  const controls = el('div', 'toolbar-controls');
  controls.append(filterLabel, label);
  toolbar.append(count, controls);
  return toolbar;
}

function createPoemItem(poem, view, era) {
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
  if (era) meta.append(createEraTag(era));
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

// Agrupa por era (ordem alfabética); poemas sem era ficam por último
function compareByEra(a, b) {
  const eraA = erasById.get(a.era_id);
  const eraB = erasById.get(b.era_id);
  if (eraA && !eraB) return -1;
  if (!eraA && eraB) return 1;
  const byName = eraA && eraB ? eraA.name.localeCompare(eraB.name, 'pt-BR') : 0;
  return byName || compareChronologically(a, b);
}

function isUnclassified(poem) {
  return !poem.era_id && !poem.category_ids?.length && !poem.tag_ids?.length;
}
