import { categories, tags, collections } from "../services/classification.js";

import { getAll as getAllPoems, removeReference } from "../services/poems.js";

import { el } from "../utils/dom.js";

const CATEGORIES = {
  store: categories,
  poemField: "category_ids",
  title: "Categorias",
  eyebrow: "CLASSIFICAÇÃO",
  lead: "Classificações amplas, como melancolia, delicadeza ou introspecção.",
  label: "categoria",
  empty: "Nenhuma categoria criada ainda.",
  withDescription: true,
};

const TAGS = {
  store: tags,
  poemField: "tag_ids",
  title: "Palavras-chave",
  eyebrow: "INDEXAÇÃO",
  lead: "Conceitos e imagens específicos, como saudade, corpo ou tempo.",
  label: "palavra-chave",
  empty: "Nenhuma palavra-chave criada ainda.",
  withDescription: false,
};

const COLLECTIONS = {
  store: collections,
  poemField: "collection_id",
  title: "Coleções",
  eyebrow: "ORGANIZAÇÃO",
  lead: "Agrupamentos opcionais. Cada poema pode estar em uma coleção.",
  label: "coleção",
  empty: "Nenhuma coleção criada ainda.",
  withDescription: true,
};

// ---------- Páginas ----------

export async function renderCategories(view) {
  const page = el("div", "classification-page");

  page.append(
    createPageHeader(
      "ARQUIVO CRIATIVO",
      "Categorias e palavras-chave",
      "Organize os temas, conceitos e imagens que atravessam sua escrita.",
    ),
  );

  const categoriesSection = el("section", "classification-section");
  const tagsSection = el("section", "classification-section");

  page.append(categoriesSection, tagsSection);
  view.replaceChildren(page);

  await Promise.all([
    renderManager(categoriesSection, CATEGORIES),
    renderManager(tagsSection, TAGS),
  ]);
}

export async function renderCollections(view) {
  const page = el("div", "classification-page");

  const section = el("section", "classification-section");

  page.append(
    createPageHeader(
      "ARQUIVO CRIATIVO",
      "Coleções",
      "Reúna poemas em conjuntos que compartilham uma intenção ou narrativa.",
    ),
    section,
  );

  view.replaceChildren(page);

  await renderManager(section, COLLECTIONS);
}

function createPageHeader(eyebrow, title, description) {
  const header = el("header", "classification-heading");

  header.append(
    el("span", "classification-eyebrow", eyebrow),
    el("h2", "classification-title", title),
    el("p", "classification-description", description),
  );

  return header;
}

// ---------- Gerenciador compartilhado ----------

function usesItem(poem, field, id) {
  const value = poem[field];

  return Array.isArray(value) ? value.includes(id) : value === id;
}

async function renderManager(section, config) {
  section.replaceChildren(el("p", "classification-loading", "Carregando..."));

  let items;
  let poems;

  try {
    [items, poems] = await Promise.all([config.store.getAll(), getAllPoems()]);
  } catch (error) {
    console.error(`Erro ao carregar ${config.title}:`, error);
    showManagerError(section, config);
    return;
  }

  const rerender = () => renderManager(section, config);

  async function saveItem(data) {
    const repeated = items.some(
      (item) =>
        item.id !== data.id &&
        item.name.trim().toLocaleLowerCase("pt-BR") ===
          data.name.trim().toLocaleLowerCase("pt-BR"),
    );

    if (repeated) {
      alert(`Já existe uma ${config.label} com esse nome.`);
      return false;
    }

    try {
      await config.store.save(data);
      await rerender();
      return true;
    } catch (error) {
      console.error(`Erro ao salvar ${config.label}:`, error);
      alert(`Não foi possível salvar a ${config.label}. Tente novamente.`);
      return false;
    }
  }

  section.replaceChildren();

  const heading = el("div", "classification-section-heading");

  heading.append(
    el("span", "classification-section-eyebrow", config.eyebrow),
    el("h3", "classification-section-title", config.title),
    el("p", "classification-section-lead", config.lead),
  );

  const formArea = el("div", "classification-form-area");

  formArea.append(createForm(config, {}, saveItem));

  section.append(heading, formArea);

  if (!items.length) {
    section.append(el("p", "classification-empty", config.empty));
    return;
  }

  const toolbar = el("div", "classification-list-heading");

  toolbar.append(
    el(
      "span",
      "classification-count",
      items.length === 1
        ? "1 item cadastrado"
        : `${items.length} itens cadastrados`,
    ),
  );

  const list = el("ul", "classification-list");

  for (const item of items) {
    const total = poems.filter((poem) =>
      usesItem(poem, config.poemField, item.id),
    ).length;

    list.append(createItem(item, total, config, saveItem, rerender));
  }

  section.append(toolbar, list);
}

function createItem(item, total, config, saveItem, rerender) {
  const row = el("li", "classification-item");

  const info = el("div", "classification-item-info");

  info.append(el("h4", "classification-item-name", item.name));

  if (item.description) {
    info.append(el("p", "classification-item-description", item.description));
  }

  info.append(
    el(
      "span",
      "classification-item-count",
      total === 1 ? "1 poema" : `${total} poemas`,
    ),
  );

  const actions = el("div", "classification-actions");

  const edit = el("button", "button", "Editar");
  edit.type = "button";

  edit.addEventListener("click", () => {
    row.replaceChildren(createForm(config, item, saveItem, () => rerender()));
  });

  const del = el("button", "button", "Excluir");
  del.type = "button";

  del.addEventListener("click", async () => {
    const note =
      total === 0
        ? ""
        : ` Ela será retirada de ${total === 1 ? "1 poema" : `${total} poemas`}.`;

    if (!confirm(`Excluir a ${config.label} "${item.name}"?${note}`)) {
      return;
    }

    del.disabled = true;
    del.textContent = "Excluindo...";

    try {
      await removeReference(config.poemField, item.id);
      await config.store.remove(item.id);
      await rerender();
    } catch (error) {
      console.error(`Erro ao excluir ${config.label}:`, error);
      alert(`Não foi possível excluir a ${config.label}. Tente novamente.`);
      del.disabled = false;
      del.textContent = "Excluir";
    }
  });

  actions.append(edit, del);
  row.append(info, actions);

  return row;
}

// ---------- Formulário compartilhado ----------

function createForm(config, values, onSubmit, onCancel) {
  const form = el("form", "classification-form");

  const name = el("input", "classification-input");
  name.type = "text";
  name.required = true;
  name.maxLength = 80;
  name.value = values.name || "";
  name.placeholder = `Nome da ${config.label}`;
  name.setAttribute("aria-label", `Nome da ${config.label}`);

  form.append(name);

  let description = null;

  if (config.withDescription) {
    description = el("input", "classification-input");
    description.type = "text";
    description.maxLength = 240;
    description.value = values.description || "";
    description.placeholder = "Descrição (opcional)";
    description.setAttribute("aria-label", "Descrição");

    form.append(description);
  }

  const actions = el("div", "classification-form-actions");

  const submit = el(
    "button",
    "button button-primary",
    values.id ? "Salvar" : "Adicionar",
  );

  submit.type = "submit";

  actions.append(submit);

  if (onCancel) {
    const cancel = el("button", "button", "Cancelar");
    cancel.type = "button";
    cancel.addEventListener("click", onCancel);

    actions.append(cancel);
  }

  form.append(actions);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = {
      name: name.value.trim(),
    };

    if (!data.name) {
      name.focus();
      return;
    }

    if (description) {
      data.description = description.value.trim();
    }

    if (values.id) {
      data.id = values.id;
    }

    submit.disabled = true;
    submit.textContent = "Salvando...";

    const success = await onSubmit(data);

    if (!success) {
      submit.disabled = false;
      submit.textContent = values.id ? "Salvar" : "Adicionar";
    }
  });

  return form;
}

function showManagerError(section, config) {
  const box = el("div", "classification-error");

  box.append(
    el(
      "p",
      "classification-error-message",
      `Não foi possível carregar ${config.title.toLowerCase()}.`,
    ),
  );

  const retry = el("button", "button button-primary", "Tentar novamente");
  retry.type = "button";
  retry.addEventListener("click", () => renderManager(section, config));

  box.append(retry);
  section.replaceChildren(box);
}
