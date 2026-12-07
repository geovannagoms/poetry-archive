// eras.js — a lista de eras e o formulário para criar ou editar uma era.
import { getAll, getById, save, remove } from '../services/eras.js';
import { getAll as getAllPoems, clearEra } from '../services/poems.js';
import { el } from '../utils/dom.js';
import { formatDate } from '../utils/date.js';

const DEFAULT_COLOR = '#713B46'; // borgonha, a cor de assinatura do projeto

// ---------- Lista ----------

export async function renderEras(view) {
  const eras = await getAll();
  const poems = await getAllPoems();

  view.replaceChildren(el('h2', null, 'Eras'));

  if (eras.length === 0) {
    const empty = el('div', 'empty');
    const link = el('a', 'button button-primary', 'Criar a primeira era');
    link.href = '#era';
    empty.append(
      el('p', 'empty-title', 'Nenhuma era criada.'),
      el('p', null, 'Uma era é uma fase da sua escrita: um período, um estilo, uma mudança.'),
      link
    );
    view.append(empty);
    return;
  }

  const newEra = el('a', 'button button-primary', 'Nova era');
  newEra.href = '#era';
  const toolbar = el('div', 'library-toolbar');
  toolbar.append(el('p', 'library-count', eras.length === 1 ? '1 era.' : `${eras.length} eras.`), newEra);

  const list = el('ul', 'era-list');
  for (const era of eras) {
    const total = poems.filter((poem) => poem.era_id === era.id).length;
    list.append(createEraItem(era, total, view));
  }
  view.append(toolbar, list);
}

function createEraItem(era, total, view) {
  const item = el('li', 'era-item');
  // A cor da era vira uma variável CSS só deste item (usada em components.css)
  item.style.setProperty('--era-color', era.color);

  const info = el('div');
  const meta = el('p', 'poem-meta');
  meta.append(el('span', null, formatPeriod(era)), el('span', null, formatPoemCount(total)));
  info.append(el('h3', 'era-name', era.name), meta);
  if (era.description) info.append(el('p', 'era-description', era.description));

  const actions = el('div', 'poem-actions');
  const edit = el('a', 'button', 'Editar');
  edit.href = `#era/${era.id}`;
  const del = el('button', 'button', 'Excluir');
  del.type = 'button';
  del.addEventListener('click', async () => {
    let note = '';
    if (total === 1) note = ' O poema dela ficará sem era.';
    if (total > 1) note = ` Os ${total} poemas dela ficarão sem era.`;

    if (confirm(`Excluir a era "${era.name}"?${note}`)) {
      await clearEra(era.id); // primeiro solta os poemas...
      await remove(era.id); // ...depois apaga a era
      renderEras(view);
    }
  });
  actions.append(edit, del);

  item.append(info, actions);
  return item;
}

function formatPeriod(era) {
  if (era.start_date && era.end_date) return `${formatDate(era.start_date)} a ${formatDate(era.end_date)}`;
  if (era.start_date) return `Desde ${formatDate(era.start_date)}`;
  if (era.end_date) return `Até ${formatDate(era.end_date)}`;
  return 'Sem período definido';
}

function formatPoemCount(total) {
  if (total === 0) return 'Nenhum poema';
  return total === 1 ? '1 poema' : `${total} poemas`;
}

// ---------- Formulário ----------

export async function renderEraEditor(view, id) {
  const era = id ? await getById(id) : null;

  if (id && !era) {
    const back = el('a', 'button', 'Voltar às eras');
    back.href = '#eras';
    view.replaceChildren(el('h2', null, 'Era não encontrada'), back);
    return;
  }

  view.innerHTML = `
    <h2>${era ? 'Editar era' : 'Nova era'}</h2>
    <form class="editor">
      <label class="field">Nome
        <input name="name" required maxlength="80">
      </label>
      <label class="field">Descrição
        <textarea name="description" rows="4"></textarea>
      </label>
      <div class="field-row">
        <label class="field">Início (opcional)
          <input name="start_date" type="date">
        </label>
        <label class="field">Encerramento (opcional)
          <input name="end_date" type="date">
        </label>
        <label class="field">Cor
          <input name="color" type="color">
        </label>
      </div>
      <div class="editor-footer">
        <a class="button" href="#eras">Cancelar</a>
        <button class="button button-primary" type="submit">Salvar</button>
      </div>
    </form>`;

  const form = view.querySelector('form');
  const f = form.elements; // acesso seguro aos campos pelo nome (f.name, f.color...)
  f.name.value = era ? era.name : '';
  f.description.value = era ? era.description : '';
  f.start_date.value = era?.start_date || '';
  f.end_date.value = era?.end_date || '';
  f.color.value = era ? era.color : DEFAULT_COLOR;

  // Limpa o aviso de data inválida assim que a pessoa mexe em qualquer campo
  form.addEventListener('input', () => f.end_date.setCustomValidity(''));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (f.start_date.value && f.end_date.value && f.end_date.value < f.start_date.value) {
      f.end_date.setCustomValidity('O encerramento não pode ser antes do início.');
      f.end_date.reportValidity();
      return;
    }

    const data = {
      name: f.name.value.trim(),
      description: f.description.value.trim(),
      start_date: f.start_date.value || null, // campo vazio vira null (sem data)
      end_date: f.end_date.value || null,
      color: f.color.value,
    };
    if (era) data.id = era.id;
    await save(data);
    location.hash = '#eras';
  });
}
