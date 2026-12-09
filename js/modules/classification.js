// classification.js — páginas de Categorias, Palavras-chave e Coleções.
// As três funcionam igual: um formulário para adicionar e uma lista com editar/excluir.
// Por isso existe UMA função (renderManager) e cada página só a configura de um jeito.
import { categories, tags, collections } from '../services/classification.js';
import { getAll as getAllPoems, removeReference } from '../services/poems.js';
import { el } from '../utils/dom.js';

const CATEGORIES = {
  store: categories,
  poemField: 'category_ids',
  title: 'Categorias',
  lead: 'Classificações amplas, como melancolia, delicadeza ou introspecção.',
  label: 'categoria',
  empty: 'Nenhuma categoria criada ainda.',
  withDescription: true,
};

const TAGS = {
  store: tags,
  poemField: 'tag_ids',
  title: 'Palavras-chave',
  lead: 'Conceitos e imagens específicos, como saudade, corpo ou tempo.',
  label: 'palavra-chave',
  empty: 'Nenhuma palavra-chave criada ainda.',
  withDescription: false,
};

const COLLECTIONS = {
  store: collections,
  poemField: 'collection_id',
  title: null, // a página já tem o título "Coleções"
  lead: 'Agrupamentos opcionais. Cada poema pode estar em uma coleção.',
  label: 'coleção',
  empty: 'Nenhuma coleção criada ainda.',
  withDescription: true,
};

export async function renderCategories(view) {
  const categoriesSection = el('div', 'label-section');
  const tagsSection = el('div', 'label-section');
  view.replaceChildren(el('h2', null, 'Categorias e palavras-chave'), categoriesSection, tagsSection);
  await Promise.all([renderManager(categoriesSection, CATEGORIES), renderManager(tagsSection, TAGS)]);
}

export async function renderCollections(view) {
  const section = el('div', 'label-section');
  view.replaceChildren(el('h2', null, 'Coleções'), section);
  await renderManager(section, COLLECTIONS);
}

// Verifica se um poema usa o item (campos de lista usam includes; campo único usa ===)
function usesItem(poem, field, id) {
  const value = poem[field];
  return Array.isArray(value) ? value.includes(id) : value === id;
}

async function renderManager(section, config) {
  const [items, poems] = await Promise.all([config.store.getAll(), getAllPoems()]);
  const rerender = () => renderManager(section, config);

  // Salva um item novo ou editado, impedindo nomes repetidos
  async function saveItem(data) {
    const repeated = items.some((item) => item.id !== data.id && item.name.toLowerCase() === data.name.toLowerCase());
    if (repeated) {
      alert(`Já existe uma ${config.label} com esse nome.`);
      return;
    }
    await config.store.save(data);
    rerender();
  }

  section.replaceChildren();
  if (config.title) section.append(el('h3', null, config.title));
  section.append(el('p', 'lead', config.lead), createForm(config, {}, saveItem));

  if (items.length === 0) {
    section.append(el('p', 'empty-note', config.empty));
    return;
  }

  const list = el('ul', 'label-list');
  for (const item of items) {
    const total = poems.filter((poem) => usesItem(poem, config.poemField, item.id)).length;
    list.append(createItem(item, total, config, saveItem, rerender));
  }
  section.append(list);
}

function createItem(item, total, config, saveItem, rerender) {
  const row = el('li', 'label-item');

  const info = el('div');
  info.append(el('span', 'label-name', item.name));
  if (item.description) info.append(el('p', 'label-detail', item.description));
  info.append(el('p', 'label-detail', total === 1 ? '1 poema' : `${total} poemas`));

  const actions = el('div', 'poem-actions');
  const edit = el('button', 'button', 'Editar');
  edit.type = 'button';
  // Editar troca a linha por um formulário já preenchido
  edit.addEventListener('click', () => row.replaceChildren(createForm(config, item, saveItem, rerender)));
  const del = el('button', 'button', 'Excluir');
  del.type = 'button';
  del.addEventListener('click', async () => {
    const note = total === 0 ? '' : ` Ela será retirada de ${total === 1 ? '1 poema' : total + ' poemas'}.`;
    if (confirm(`Excluir a ${config.label} "${item.name}"?${note}`)) {
      await removeReference(config.poemField, item.id); // primeiro solta os poemas...
      await config.store.remove(item.id); // ...depois apaga o item
      rerender();
    }
  });
  actions.append(edit, del);

  row.append(info, actions);
  return row;
}

// Formulário usado para adicionar (values vazio) e para editar (values = item existente)
function createForm(config, values, onSubmit, onCancel) {
  const form = el('form', 'label-form');

  const name = el('input');
  name.required = true;
  name.maxLength = 80;
  name.value = values.name || '';
  name.placeholder = `Nome da ${config.label}`;
  name.setAttribute('aria-label', `Nome da ${config.label}`);
  form.append(name);

  let description = null;
  if (config.withDescription) {
    description = el('input');
    description.value = values.description || '';
    description.placeholder = 'Descrição (opcional)';
    description.setAttribute('aria-label', 'Descrição');
    form.append(description);
  }

  const submit = el('button', 'button button-primary', values.id ? 'Salvar' : 'Adicionar');
  submit.type = 'submit';
  form.append(submit);

  if (onCancel) {
    const cancel = el('button', 'button', 'Cancelar');
    cancel.type = 'button';
    cancel.addEventListener('click', onCancel);
    form.append(cancel);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = { name: name.value.trim() };
    if (!data.name) return;
    if (description) data.description = description.value.trim();
    if (values.id) data.id = values.id;
    onSubmit(data);
  });

  return form;
}
