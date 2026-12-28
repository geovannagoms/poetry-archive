import { getAll, getById, save, remove } from "../services/eras.js";

import { getAll as getAllPoems, clearEra } from "../services/poems.js";

import { el } from "../utils/dom.js";
import { formatDate } from "../utils/date.js";

const DEFAULT_COLOR = "#713B46";

// ---------- Lista de eras ----------

export async function renderEras(view) {
  const page = el("div", "eras-page");

  const header = createPageHeader(
    "ARQUIVO CRIATIVO",
    "Eras",
    "As diferentes fases, mudanças e atmosferas da sua escrita.",
  );

  page.append(header);
  view.replaceChildren(page);

  let eras;
  let poems;

  try {
    [eras, poems] = await Promise.all([getAll(), getAllPoems()]);
  } catch (error) {
    console.error("Erro ao carregar eras:", error);
    showListError(page, view);
    return;
  }

  if (!eras.length) {
    const empty = el("div", "eras-empty");

    const link = el("a", "button button-primary", "Criar a primeira era");

    link.href = "#era";

    empty.append(
      el("p", "eras-empty-title", "Nenhuma era criada."),
      el(
        "p",
        "eras-empty-description",
        "Uma era é uma fase da sua escrita: um período, um estilo, uma mudança.",
      ),
      link,
    );

    page.append(empty);
    return;
  }

  const toolbar = el("div", "eras-toolbar");

  const count = el(
    "p",
    "eras-count",
    eras.length === 1 ? "1 era no acervo" : `${eras.length} eras no acervo`,
  );

  const newEra = el("a", "button button-primary", "Nova era");
  newEra.href = "#era";

  toolbar.append(count, newEra);

  const list = el("ul", "eras-list");

  for (const era of eras) {
    const total = poems.filter((poem) => poem.era_id === era.id).length;

    list.append(createEraItem(era, total, view));
  }

  page.append(toolbar, list);
}

function createPageHeader(eyebrowText, titleText, descriptionText) {
  const header = el("header", "eras-heading");

  header.append(
    el("span", "eras-eyebrow", eyebrowText),
    el("h2", "eras-title", titleText),
    el("p", "eras-description", descriptionText),
  );

  return header;
}

function createEraItem(era, total, view) {
  const item = el("li", "eras-item");

  item.style.setProperty("--era-color", era.color || DEFAULT_COLOR);

  const identity = el("div", "eras-identity");

  const marker = el("span", "eras-marker");
  marker.setAttribute("aria-hidden", "true");

  const info = el("div", "eras-info");

  const name = el("h3", "eras-name", era.name);

  const meta = el("p", "eras-meta");

  meta.append(
    el("span", null, formatPeriod(era)),
    el("span", null, formatPoemCount(total)),
  );

  info.append(name, meta);

  if (era.description) {
    info.append(el("p", "eras-item-description", era.description));
  }

  identity.append(marker, info);

  const actions = el("div", "eras-actions");

  const edit = el("a", "button", "Editar");
  edit.href = `#era/${era.id}`;

  const del = el("button", "button", "Excluir");
  del.type = "button";

  del.addEventListener("click", async () => {
    let note = "";

    if (total === 1) {
      note = " O poema ficará sem era.";
    } else if (total > 1) {
      note = ` Os ${total} poemas ficarão sem era.`;
    }

    if (!confirm(`Excluir a era "${era.name}"?${note}`)) {
      return;
    }

    del.disabled = true;
    del.textContent = "Excluindo...";

    try {
      await clearEra(era.id);
      await remove(era.id);
      await renderEras(view);
    } catch (error) {
      console.error("Erro ao excluir era:", error);
      alert("Não foi possível excluir esta era. Tente novamente.");
      del.disabled = false;
      del.textContent = "Excluir";
    }
  });

  actions.append(edit, del);
  item.append(identity, actions);

  return item;
}

function formatPeriod(era) {
  if (era.start_date && era.end_date) {
    return `${formatDate(era.start_date)} a ${formatDate(era.end_date)}`;
  }

  if (era.start_date) {
    return `Desde ${formatDate(era.start_date)}`;
  }

  if (era.end_date) {
    return `Até ${formatDate(era.end_date)}`;
  }

  return "Sem período definido";
}

function formatPoemCount(total) {
  if (total === 0) return "Nenhum poema";

  return total === 1 ? "1 poema" : `${total} poemas`;
}

function showListError(page, view) {
  const box = el("div", "eras-empty");

  const retry = el("button", "button button-primary", "Tentar novamente");

  retry.type = "button";
  retry.addEventListener("click", () => renderEras(view));

  box.append(
    el("p", "eras-empty-title", "Não foi possível carregar as eras."),
    el(
      "p",
      "eras-empty-description",
      "Verifique sua conexão e tente novamente.",
    ),
    retry,
  );

  page.append(box);
}

// ---------- Formulário de era ----------

export async function renderEraEditor(view, id) {
  let era = null;

  try {
    era = id ? await getById(id) : null;
  } catch (error) {
    console.error("Erro ao carregar era:", error);
    renderEditorError(view);
    return;
  }

  if (id && !era) {
    const back = el("a", "button", "Voltar às eras");
    back.href = "#eras";

    view.replaceChildren(
      createPageHeader(
        "ARQUIVO CRIATIVO",
        "Era não encontrada",
        "Esta era não está disponível no acervo.",
      ),
      back,
    );

    return;
  }

  const page = el("div", "era-editor-page");

  const header = createPageHeader(
    "ARQUIVO CRIATIVO",
    era ? "Editar era" : "Nova era",
    era
      ? "Atualize as informações desta fase da sua escrita."
      : "Registre uma nova fase da sua trajetória literária.",
  );

  const form = document.createElement("form");
  form.className = "editor era-form";

  form.innerHTML = `
    <label class="field">
      Nome da era
      <input
        name="name"
        type="text"
        required
        maxlength="80"
        placeholder="Ex.: Sagrado Profano"
      >
    </label>

    <label class="field">
      Descrição
      <textarea
        name="description"
        rows="4"
        placeholder="Descreva esta fase da sua escrita..."
      ></textarea>
    </label>

    <div class="era-form-details">
      <label class="field">
        Início
        <input name="start_date" type="date">
        <span class="era-field-hint">Opcional</span>
      </label>

      <label class="field">
        Encerramento
        <input name="end_date" type="date">
        <span class="era-field-hint">Opcional</span>
      </label>

      <label class="field era-color-field">
        Cor de identificação
        <input name="color" type="color">
        <span class="era-field-hint">Escolha a cor desta era.</span>
      </label>
    </div>

    <p class="era-form-error" role="alert" hidden></p>

    <div class="editor-footer">
      <a class="button" href="#eras">Cancelar</a>
      <button class="button button-primary" type="submit">
        Salvar era
      </button>
    </div>
  `;

  page.append(header, form);
  view.replaceChildren(page);

  const fields = form.elements;
  const errorMessage = form.querySelector(".era-form-error");
  const submitButton = form.querySelector('[type="submit"]');

  fields.namedItem("name").value = era?.name || "";
  fields.namedItem("description").value = era?.description || "";
  fields.namedItem("start_date").value = era?.start_date || "";
  fields.namedItem("end_date").value = era?.end_date || "";
  fields.namedItem("color").value = era?.color || DEFAULT_COLOR;

  form.addEventListener("input", () => {
    fields.namedItem("end_date").setCustomValidity("");
    errorMessage.hidden = true;
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const startDate = fields.namedItem("start_date").value;
    const endDate = fields.namedItem("end_date").value;

    if (startDate && endDate && endDate < startDate) {
      fields
        .namedItem("end_date")
        .setCustomValidity("O encerramento não pode ser antes do início.");

      fields.namedItem("end_date").reportValidity();
      return;
    }

    const data = {
      name: fields.namedItem("name").value.trim(),
      description: fields.namedItem("description").value.trim(),
      start_date: startDate || null,
      end_date: endDate || null,
      color: fields.namedItem("color").value,
    };

    if (era) {
      data.id = era.id;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Salvando...";
    errorMessage.hidden = true;

    try {
      await save(data);
      location.hash = "#eras";
    } catch (error) {
      console.error("Erro ao salvar era:", error);

      errorMessage.textContent =
        "Não foi possível salvar a era. Verifique sua conexão e tente novamente.";

      errorMessage.hidden = false;
      submitButton.disabled = false;
      submitButton.textContent = "Salvar era";
    }
  });
}

function renderEditorError(view) {
  const page = el("div", "era-editor-page");

  const back = el("a", "button", "Voltar às eras");
  back.href = "#eras";

  page.append(
    createPageHeader(
      "ARQUIVO CRIATIVO",
      "Erro ao abrir era",
      "Não foi possível carregar as informações. Tente novamente.",
    ),
    back,
  );

  view.replaceChildren(page);
}
