import { getAll, STATUS_LABELS } from "../services/poems.js";
import { getAll as getAllEras } from "../services/eras.js";
import { categories, tags, collections } from "../services/classification.js";
import { formatDate } from "../utils/date.js";

export async function renderStatistics(view) {
  const page = createElement("div", "statistics-page");

  const header = createElement("header", "statistics-heading");
  header.append(
    createElement("span", "statistics-eyebrow", "ACERVO DA NANA"),
    createElement("h2", "statistics-title", "Estatísticas"),
    createElement(
      "p",
      "statistics-description",
      "Uma visão geral da sua produção literária.",
    ),
  );

  page.append(header);
  view.replaceChildren(page);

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
    showError(page, view);
    return;
  }

  if (!poems.length) {
    page.append(
      createEmptyState(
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

  const longestPoem = poems.reduce((longest, poem) =>
    countWords(poem.content) > countWords(longest.content) ? poem : longest,
  );

  const mostRecentPoem = getMostRecentPoem(poems);

  const summary = createElement("section", "statistics-summary");
  summary.setAttribute("aria-label", "Resumo do acervo");

  summary.append(
    createMetric(poems.length, "Poemas"),
    createMetric(totalWords.toLocaleString("pt-BR"), "Palavras escritas"),
    createMetric(averageWords, "Média de palavras por poema"),
    createMetric(eras.length, "Eras"),
    createMetric(allCategories.length, "Categorias"),
    createMetric(allCollections.length, "Coleções"),
  );

  page.append(summary);

  const charts = createElement("div", "statistics-charts");

  charts.append(
    createBarSection(
      "Produção ao longo dos anos",
      groupByYear(poems),
      "poemas",
    ),
    createBarSection(
      "Poemas por era",
      countRelations(poems, eras, (poem) => poem.era_id, "Sem era"),
      "poemas",
    ),
    createBarSection(
      "Categorias mais utilizadas",
      countManyToMany(poems, allCategories, "category_ids"),
      "poemas",
    ),
    createBarSection(
      "Palavras-chave mais utilizadas",
      countManyToMany(poems, allTags, "tag_ids").slice(0, 10),
      "poemas",
    ),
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

  charts.append(createBarSection("Status do acervo", statusCounts, "poemas"));

  page.append(charts);

  const records = createElement("section", "statistics-records");

  records.append(
    createElement("h3", "statistics-section-title", "Destaques do acervo"),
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

  page.append(records);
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
  const item = createElement("article", "statistics-metric");

  item.append(
    createElement("p", "statistics-metric-value", String(value)),
    createElement("p", "statistics-metric-label", label),
  );

  return item;
}

function createEmptyState(message) {
  const empty = createElement("div", "statistics-empty");

  empty.append(createElement("p", "statistics-empty-message", message));

  return empty;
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

  let withoutRelation = 0;

  for (const poem of poems) {
    const id = getId(poem);

    if (id && counts.has(id)) {
      counts.get(id).value += 1;
    } else {
      withoutRelation += 1;
    }
  }

  const result = [...counts.values()].sort((a, b) => b.value - a.value);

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
  const section = createElement("section", "statistics-section");

  section.append(createElement("h3", "statistics-section-title", title));

  if (!items.length || items.every((item) => item.value === 0)) {
    section.append(
      createElement(
        "p",
        "statistics-no-data",
        "Ainda não há dados para esta seção.",
      ),
    );

    return section;
  }

  const list = createElement("div", "statistics-bars");
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  for (const item of items) {
    const row = createElement("div", "statistics-bar-row");

    const label = createElement("span", "statistics-bar-label", item.label);

    const track = createElement("div", "statistics-bar-track");
    const fill = createElement("div", "statistics-bar-fill");

    const percentage = (item.value / maxValue) * 100;

    fill.style.width = `${percentage}%`;
    fill.setAttribute("aria-hidden", "true");

    track.setAttribute("role", "meter");
    track.setAttribute("aria-label", item.label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(maxValue));
    track.setAttribute("aria-valuenow", String(item.value));

    track.append(fill);

    const value = createElement(
      "span",
      "statistics-bar-value",
      `${item.value} ${unit}`,
    );

    row.append(label, track, value);
    list.append(row);
  }

  section.append(list);

  return section;
}

function createRecord(label, title, description) {
  const record = createElement("article", "statistics-record");

  record.append(
    createElement("p", "statistics-record-label", label),
    createElement("strong", "statistics-record-title", title),
    createElement("span", "statistics-record-description", description),
  );

  return record;
}

function getMostRecentPoem(poems) {
  return [...poems].sort((a, b) => {
    return (b.original_date || "").localeCompare(a.original_date || "");
  })[0];
}

function showError(page, view) {
  const box = createElement("div", "statistics-empty");

  box.append(
    createElement(
      "p",
      "statistics-empty-message",
      "Não foi possível carregar as estatísticas.",
    ),
    createElement(
      "p",
      "statistics-error-description",
      "Verifique sua conexão e tente novamente.",
    ),
  );

  const retry = createElement(
    "button",
    "button button-primary",
    "Tentar novamente",
  );

  retry.type = "button";
  retry.addEventListener("click", () => renderStatistics(view));

  box.append(retry);
  page.append(box);
}
