// editor.js — formulário para escrever e editar poemas.
import { getById, save } from '../services/poems.js';
import { getAll as getAllEras } from '../services/eras.js';
import { el } from '../utils/dom.js';
import { todayISO } from '../utils/date.js';
import { formatWordCount } from '../utils/text.js';

export async function renderEditor(view, id) {
  const poem = id ? await getById(id) : null;

  if (id && !poem) {
    const back = el('a', 'button', 'Voltar à biblioteca');
    back.href = '#biblioteca';
    view.replaceChildren(el('h2', null, 'Poema não encontrado'), back);
    return;
  }

  // Este HTML é fixo (sem texto seu dentro). Seus textos entram depois, via .value.
  view.innerHTML = `
    <h2>${poem ? 'Editar poema' : 'Novo poema'}</h2>
    <form class="editor">
      <label class="field">Título
        <input name="title" required maxlength="150">
      </label>
      <div class="field-row">
        <label class="field">Data em que foi escrito
          <input name="original_date" type="date" required>
        </label>
        <label class="field">Status
          <select name="status">
            <option value="rascunho">Rascunho</option>
            <option value="concluido">Concluído</option>
            <option value="arquivado">Arquivado</option>
          </select>
        </label>
        <label class="field">Era
          <select name="era_id"><option value="">Sem era</option></select>
        </label>
      </div>
      <label class="field">Poema
        <textarea name="content" rows="16" required></textarea>
      </label>
      <div class="editor-footer">
        <p class="editor-status" aria-live="polite">
          <span id="word-count"></span> <span id="dirty-note"></span>
        </p>
        <a class="button" id="cancel" href="#biblioteca">Cancelar</a>
        <button class="button button-primary" type="submit">Salvar</button>
      </div>
    </form>`;

  const form = view.querySelector('form');
  form.title.value = poem ? poem.title : '';
  form.original_date.value = poem ? poem.original_date : todayISO();
  form.status.value = poem ? poem.status : 'rascunho';
  form.content.value = poem ? poem.content : '';

  // Preenche a lista de eras (os nomes entram como texto, nunca como HTML)
  for (const era of await getAllEras()) {
    const option = el('option', null, era.name);
    option.value = era.id;
    form.era_id.append(option);
  }
  form.era_id.value = poem?.era_id || '';

  const wordCount = view.querySelector('#word-count');
  const dirtyNote = view.querySelector('#dirty-note');
  let dirty = false; // true quando há alterações ainda não salvas

  const updateWordCount = () => (wordCount.textContent = formatWordCount(form.content.value));
  updateWordCount();

  form.addEventListener('input', () => {
    dirty = true;
    dirtyNote.textContent = 'Alterações não salvas';
    updateWordCount();
  });

  // Avisa se você tentar fechar a aba com texto não salvo
  window.onbeforeunload = (event) => {
    if (dirty) {
      event.preventDefault();
      return '';
    }
  };

  view.querySelector('#cancel').addEventListener('click', (event) => {
    if (dirty && !confirm('Descartar as alterações não salvas?')) event.preventDefault();
    else window.onbeforeunload = null;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // impede o navegador de recarregar a página
    const data = {
      title: form.title.value.trim(),
      original_date: form.original_date.value,
      status: form.status.value,
      era_id: form.era_id.value || null, // "Sem era" vira null
      content: form.content.value,
    };
    if (poem) data.id = poem.id;
    const saved = await save(data);
    dirty = false;
    window.onbeforeunload = null;
    location.hash = `#poema/${saved.id}`; // abre o poema salvo
  });
}
