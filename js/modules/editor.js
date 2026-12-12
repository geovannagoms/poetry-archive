// editor.js — formulário para escrever e editar poemas.
import { getById, save } from "../services/poems.js";
import { getAll as getAllEras } from "../services/eras.js";
import { categories, tags, collections } from "../services/classification.js";
import { el } from "../utils/dom.js";
import { todayISO } from "../utils/date.js";
import { formatWordCount } from "../utils/text.js";

export async function renderEditor(view, id) {
  let poem = null;
  let eras;
  let collectionList;
  let categoryList;
  let tagList;

  // Busca tudo de uma vez (Promise.all faz os pedidos em paralelo, o que é mais rápido).
  // Se qualquer um falhar, o catch mostra uma mensagem em vez de deixar a tela quebrada.
  try {
    [poem, eras, collectionList, categoryList, tagList] = await Promise.all([
      id ? getById(id) : null,
      getAllEras(),
      collections.getAll(),
      categories.getAll(),
      tags.getAll(),
    ]);
  } catch {
    // Os detalhes técnicos já foram registrados no console pelo graphql.js
    showLoadError(
      view,
      "Não foi possível carregar o editor. Verifique a conexão e tente de novo.",
    );
    return;
  }

  if (id && !poem) {
    const back = el("a", "button", "Voltar à biblioteca");
    back.href = "#biblioteca";
    view.replaceChildren(el("h2", null, "Poema não encontrado"), back);
    return;
  }

  // Este HTML é fixo (sem texto seu dentro). Seus textos entram depois, via .value.
  view.innerHTML = `
    <h2>${poem ? "Editar poema" : "Novo poema"}</h2>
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
        <label class="field">Coleção
          <select name="collection_id"><option value="">Sem coleção</option></select>
        </label>
      </div>
      <label class="field">Poema
        <textarea name="content" rows="16" required></textarea>
      </label>
      <fieldset class="choices" id="category-choices"><legend>Categorias</legend></fieldset>
      <fieldset class="choices" id="tag-choices"><legend>Palavras-chave</legend></fieldset>
      <div class="editor-footer">
        <p class="editor-status" aria-live="polite">
          <span id="word-count"></span> <span id="dirty-note"></span>
        </p>
        <a class="button" id="cancel" href="#biblioteca">Cancelar</a>
        <button class="button button-primary" type="submit">Salvar</button>
      </div>
    </form>`;

  const form = view.querySelector("form");
  form.title.value = poem ? poem.title : "";
  form.original_date.value = poem ? poem.original_date : todayISO();
  form.status.value = poem ? poem.status : "rascunho";
  form.content.value = poem ? poem.content : "";

  // Preenche a lista de eras (os nomes entram como texto, nunca como HTML)
  for (const era of eras) {
    const option = el("option", null, era.name);
    option.value = era.id;
    form.era_id.append(option);
  }
  form.era_id.value = poem?.era_id || "";

  for (const collection of collectionList) {
    const option = el("option", null, collection.name);
    option.value = collection.id;
    form.collection_id.append(option);
  }
  form.collection_id.value = poem?.collection_id || "";

  const categoryBoxes = view.querySelector("#category-choices");
  const tagBoxes = view.querySelector("#tag-choices");
  fillChoices(
    categoryBoxes,
    categoryList,
    poem?.category_ids,
    "Nenhuma categoria criada ainda. Crie na página Categorias.",
  );
  fillChoices(
    tagBoxes,
    tagList,
    poem?.tag_ids,
    "Nenhuma palavra-chave criada ainda. Crie na página Categorias.",
  );

  const wordCount = view.querySelector("#word-count");
  const dirtyNote = view.querySelector("#dirty-note");
  const saveButton = view.querySelector('button[type="submit"]');
  let dirty = false; // true quando há alterações ainda não salvas

  const updateWordCount = () =>
    (wordCount.textContent = formatWordCount(form.content.value));
  updateWordCount();

  form.addEventListener("input", () => {
    dirty = true;
    dirtyNote.textContent = "Alterações não salvas";
    updateWordCount();
  });

  // Avisa se você tentar fechar a aba com texto não salvo
  window.onbeforeunload = (event) => {
    if (dirty) {
      event.preventDefault();
      return "";
    }
  };

  view.querySelector("#cancel").addEventListener("click", (event) => {
    if (dirty && !confirm("Descartar as alterações não salvas?"))
      event.preventDefault();
    else window.onbeforeunload = null;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault(); // impede o navegador de recarregar a página
    if (saveButton.disabled) return; // já está salvando: ignora o clique repetido

    // Desativa o botão enquanto o pedido está em andamento (evita poemas duplicados)
    saveButton.disabled = true;
    saveButton.textContent = "Salvando…";

    const data = {
      title: form.title.value.trim(),
      original_date: form.original_date.value,
      status: form.status.value,
      era_id: form.era_id.value || null, // "Sem era" vira null
      collection_id: form.collection_id.value || null,
      category_ids: checkedValues(categoryBoxes),
      tag_ids: checkedValues(tagBoxes),
      content: form.content.value,
    };
    if (poem) data.id = poem.id;

    // try/catch: se salvar der erro, o código cai no catch em vez de parar em silêncio
    try {
      const saved = await save(data);
      dirty = false;
      window.onbeforeunload = null;
      location.hash = `#poema/${saved.id}`; // abre o poema salvo
    } catch {
      // O texto continua no formulário: nada se perde. Os detalhes técnicos estão no console.
      dirtyNote.textContent =
        "Não foi possível salvar. Verifique a conexão e tente de novo.";
      saveButton.disabled = false;
      saveButton.textContent = "Salvar";
    }
  });
}

// Mostra uma mensagem no lugar do editor quando os dados não puderam ser carregados
function showLoadError(view, message) {
  const back = el("a", "button", "Voltar à biblioteca");
  back.href = "#biblioteca";
  view.replaceChildren(
    el("h2", null, "Algo deu errado"),
    el("p", "lead", message),
    back,
  );
}

// Cria a lista de caixinhas (categorias ou palavras-chave) dentro de um <fieldset>
function fillChoices(fieldset, items, selectedIds = [], emptyMessage) {
  if (items.length === 0) {
    fieldset.append(el("p", "choices-empty", emptyMessage));
    return;
  }
  for (const item of items) {
    const label = el("label", "choice");
    const box = el("input");
    box.type = "checkbox";
    box.value = item.id;
    box.checked = selectedIds.includes(item.id);
    label.append(box, item.name);
    fieldset.append(label);
  }
}

// Devolve os ids das caixinhas marcadas
function checkedValues(fieldset) {
  return [...fieldset.querySelectorAll("input:checked")].map(
    (box) => box.value,
  );
}
