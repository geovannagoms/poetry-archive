// reader.js — a página de leitura de um poema.

import {
  getAll,
  getById,
  compareChronologically,
  STATUS_LABELS,
} from "../services/poems.js";

import { getAll as getAllVersions } from "../services/poemVersions.js";
import { getById as getEraById } from "../services/eras.js";
import { categories, tags, collections } from "../services/classification.js";

import { el, createEraTag } from "../utils/dom.js";
import { formatDate } from "../utils/date.js";
import { formatWordCount } from "../utils/text.js";

export async function renderPoem(view, id) {
  const poem = await getById(id);

  const back = el("a", "button", "Voltar à biblioteca");
  back.href = "#biblioteca";

  if (!poem) {
    view.replaceChildren(el("h2", null, "Poema não encontrado"), back);
    return;
  }

  const meta = el("p", "poem-meta");

  meta.append(
    el("span", null, formatDate(poem.original_date)),
    el("span", null, STATUS_LABELS[poem.status]),
    el("span", null, formatWordCount(poem.content)),
  );

  const era = poem.era_id ? await getEraById(poem.era_id) : null;

  if (era) {
    meta.append(createEraTag(era));
  }

  const edit = el("a", "button button-primary", "Editar");
  edit.href = `#editor/${poem.id}`;

  const actions = el("div", "poem-actions");
  actions.append(back, edit);

  const article = el("article", "poem-article");

  const eyebrow = el("span", "poem-eyebrow", "ACERVO DA NANA");

  const heading = el("h2", "poem-heading", poem.title);

  const chips = await createChips(poem);

  article.append(eyebrow, heading, meta);

  if (chips.children.length > 0) {
    article.append(chips);
  }

  article.append(el("div", "poem-text", poem.content));

  const history = await createVersionHistory(poem);

  view.replaceChildren(
    article,
    history,
    ...(await createNeighborNav(poem)),
    actions,
  );
}

// Histórico de versões anteriores do poema.
async function createVersionHistory(poem) {
  const section = el("section", "poem-history");

  section.append(el("h3", "section-heading", "Versões anteriores"));

  const versions = await getAllVersions(poem.id);

  if (!versions.length) {
    section.append(
      el(
        "p",
        "empty-message",
        "Este poema ainda não possui versões anteriores.",
      ),
    );

    return section;
  }

  const list = el("div", "version-list");

  for (const version of versions) {
    const snapshot = version.snapshot;
    const details = el("details", "version-item");
    const summary = el("summary", "version-summary");

    const versionDate = el(
      "span",
      "version-date",
      new Date(version.created_at).toLocaleString("pt-BR"),
    );

    const versionTitle = el(
      "span",
      "version-title",
      snapshot.title || "Poema sem título",
    );

    summary.append(versionTitle, versionDate);

    const content = el("div", "version-content");
    const versionMeta = el("p", "poem-meta");

    if (snapshot.original_date) {
      versionMeta.append(el("span", null, formatDate(snapshot.original_date)));
    }

    if (snapshot.status) {
      versionMeta.append(
        el("span", null, STATUS_LABELS[snapshot.status] || snapshot.status),
      );
    }

    if (snapshot.content) {
      versionMeta.append(el("span", null, formatWordCount(snapshot.content)));
    }

    const oldText = el("div", "poem-text version-text", snapshot.content || "");

    content.append(versionMeta, oldText);
    details.append(summary, content);
    list.append(details);
  }

  section.append(list);

  return section;
}

// Links para o poema escrito logo antes e logo depois.
async function createNeighborNav(poem) {
  const all = (await getAll()).sort(compareChronologically);

  const index = all.findIndex((item) => item.id === poem.id);

  const before = all[index - 1];
  const after = all[index + 1];

  if (!before && !after) {
    return [];
  }

  const nav = el("nav", "poem-nav");

  nav.setAttribute("aria-label", "Outros poemas");

  if (before) {
    nav.append(createNeighborLink(before, "Escrito antes", "poem-nav-prev"));
  }

  if (after) {
    nav.append(createNeighborLink(after, "Escrito depois", "poem-nav-next"));
  }

  return [nav];
}

function createNeighborLink(poem, label, className) {
  const link = el("a", className);

  link.href = `#poema/${poem.id}`;

  link.append(
    el("span", "poem-nav-label", label),
    el("span", "poem-nav-title", poem.title),
  );

  return link;
}

// Etiquetas de coleção, categorias e palavras-chave.
async function createChips(poem) {
  const box = el("div", "chips");

  const [allCategories, allTags, collection] = await Promise.all([
    categories.getAll(),
    tags.getAll(),
    poem.collection_id ? collections.getById(poem.collection_id) : null,
  ]);

  if (collection) {
    box.append(
      el("span", "chip chip-collection", `Coleção: ${collection.name}`),
    );
  }

  for (const category of allCategories) {
    if ((poem.category_ids || []).includes(category.id)) {
      box.append(el("span", "chip", category.name));
    }
  }

  for (const tag of allTags) {
    if ((poem.tag_ids || []).includes(tag.id)) {
      box.append(el("span", "chip chip-tag", tag.name));
    }
  }

  return box;
}
