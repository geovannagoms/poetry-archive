import { getAll, STATUS_LABELS } from "../services/poems.js";

import { getAll as getAllEras } from "../services/eras.js";

import { categories, tags, collections } from "../services/classification.js";

import { formatDate } from "../utils/date.js";

export async function renderStatistics(view) {
  view.replaceChildren(
    createElement("h2", null, "Estatísticas"),
    createElement("p", "lead", "Uma visão geral da sua produção literária."),
  );

  let poems;
  let eras;
  let allCategories;
  let allTags;
  let allCollections;

  try {
    [poems, eras, allCategories, allTags, allCollections] = await Promise.all([
      getAll(),
      getAllEras(),
      categories.getAll(),
      tags.getAll(),
      collections.getAll(),
    ]);
  } catch (error) {
    console.error("Erro ao carregar estatísticas:", error);
    showError(view);
    return;
  }

  if (!poems.length) {
    view.append(
      createElement(
        "div",
        "empty",
        "Ainda não há poemas suficientes para gerar estatísticas.",
      ),
    );
    return;
  }

  const totalWords = poems.reduce(
    (total, poem) => total + countWords(poem.content),
    0,
  );

  const averageWords = Math.round(totalWords / poems.length);

  const longestPoem = poems.reduce((longest, poem) => {
    return countWords(poem.content) > countWords(longest.content)
      ? poem
      : longest;
  });

  const summary = createElement("div", "summary");

  summary.append(
    createMetric(poems.length, "Poemas"),
    createMetric(totalWords.toLocaleString("pt-BR"), "Palavras escritas"),
    createMetric(averageWords, "Média de palavras por poema"),
    createMetric(eras.length, "Eras"),
    createMetric(allCategories.length, "Categorias"),
    createMetric(allCollections.length, "Coleções"),
  );

  view.append(summary);

  view.append(
    createBarSection(
      "Produção ao longo dos anos",
      groupByYear(poems),
      "poemas",
    ),
  );

  view.append(
    createBarSection(
      "Poemas por era",
      countRelations(poems, eras, (poem) => poem.era_id, "Sem era"),
      "poemas",
    ),
  );

  view.append(
    createBarSection(
      "Categorias mais utilizadas",
      countManyToMany(poems, allCategories, "category_ids"),
      "poemas",
    ),
  );

  view.append(
    createBarSection(
      "Palavras-chave mais utilizadas",
      countManyToMany(poems, allTags, "tag_ids").slice(0, 10),
      "poemas",
    ),
  );

  view.append(
    createBarSection(
      "Poemas por coleção",
      countRelations(
        poems,
        allCollections,
        (poem) => poem.collection_id,
        "Sem coleção",
      ),
      "poemas",
    ),
  );

  const statusCounts = Object.entries(STATUS_LABELS).map(([status, label]) => ({
    label,
    value: poems.filter((poem) => poem.status === status).length,
  }));

  view.append(createBarSection("Status do acervo", statusCounts, "poemas"));

  const mostRecentPoem = getMostRecentPoem(poems);
  const records = createElement("section", "stat-section");

  records.append(
    createElement("h3", null, "Destaques do acervo"),
    createRecord(
      "Poema mais longo",
      longestPoem.title,
      `${countWords(longestPoem.content)} palavras`,
    ),
    createRecord(
      "Poema mais recente",
      mostRecentPoem.title,
      formatDate(mostRecentPoem.original_date),
    ),
  );

  view.append(records);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function createMetric(value, label) {
  const item = createElement("div", "stat-card");

  item.append(
    createElement("p", "summary-value", String(value)),
    createElement("p", "summary-label", label),
  );

  return item;
}

function countWords(content) {
  const text = String(content || "").trim();

  return text ? text.split(/\s+/).length : 0;
}

function groupByYear(poems) {
  const counts = new Map();

  for (const poem of poems) {
    if (!poem.original_date) continue;

    const year = poem.original_date.slice(0, 4);

    counts.set(year, (counts.get(year) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function countRelations(poems, items, getId, missingLabel) {
  const counts = new Map();

  for (const item of items) {
    counts.set(item.id, {
      label: item.name,
      value: 0,
    });
  }

  for (const poem of poems) {
    const id = getId(poem);

    if (id && counts.has(id)) {
      counts.get(id).value += 1;
    }
  }

  const result = [...counts.values()].sort((a, b) => b.value - a.value);

  const withoutRelation = poems.filter((poem) => !getId(poem)).length;

  if (withoutRelation) {
    result.push({
      label: missingLabel,
      value: withoutRelation,
    });
  }

  return result;
}

function countManyToMany(poems, items, field) {
  const counts = new Map();

  for (const item of items) {
    counts.set(item.id, {
      label: item.name,
      value: 0,
    });
  }

  for (const poem of poems) {
    for (const id of poem[field] || []) {
      if (counts.has(id)) {
        counts.get(id).value += 1;
      }
    }
  }

  return [...counts.values()].sort((a, b) => b.value - a.value);
}

function createBarSection(title, items, unit) {
  const section = createElement("section", "stat-section");

  section.append(createElement("h3", null, title));

  if (!items.length || items.every((item) => item.value === 0)) {
    section.append(
      createElement(
        "p",
        "empty-description",
        "Ainda não há dados para esta seção.",
      ),
    );

    return section;
  }

  const list = createElement("div", "stat-bars");

  const maxValue = Math.max(...items.map((item) => item.value), 1);

  for (const item of items) {
    const row = createElement("div", "stat-bar-row");

    const label = createElement("span", "stat-bar-label", item.label);

    const track = createElement("div", "stat-bar-track");
    const fill = createElement("div", "stat-bar-fill");

    fill.style.width = `${(item.value / maxValue) * 100}%`;

    track.append(fill);

    const value = createElement(
      "span",
      "stat-bar-value",
      `${item.value} ${unit}`,
    );

    row.append(label, track, value);
    list.append(row);
  }

  section.append(list);

  return section;
}

function createRecord(label, title, description) {
  const record = createElement("div", "stat-record");

  record.append(
    createElement("p", "stat-record-label", label),
    createElement("strong", "stat-record-title", title),
    createElement("span", "stat-record-description", description),
  );

  return record;
}

function getMostRecentPoem(poems) {
  return [...poems].sort((a, b) => {
    return (b.original_date || "").localeCompare(a.original_date || "");
  })[0];
}

function showError(view) {
  const box = createElement("div", "empty");

  box.append(
    createElement(
      "p",
      "empty-title",
      "Não foi possível carregar as estatísticas.",
    ),
    createElement("p", null, "Verifique sua conexão e tente novamente."),
  );

  const retry = createElement(
    "button",
    "button button-primary",
    "Tentar novamente",
  );

  retry.type = "button";
  retry.addEventListener("click", () => renderStatistics(view));

  box.append(retry);
  view.append(box);
}
