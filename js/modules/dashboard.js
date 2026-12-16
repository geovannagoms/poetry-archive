
import { getAll as getAllPoems } from "../services/poems.js";
import { getAll as getAllEras } from "../services/eras.js";
import {
  categories,
  collections,
} from "../services/classification.js";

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

function createLink(href, text, className = "button") {
  const link = createElement("a", className, text);
  link.href = href;
  return link;
}

function formatDate(value) {
  if (!value) return "Data não informada";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Data não informada";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function createSummaryCard(value, label, description) {
  const card = createElement("article", "dashboard-card");

  card.append(
    createElement("p", "dashboard-card-value", value),
    createElement("h3", "dashboard-card-label", label),
    createElement("p", "dashboard-card-description", description),
  );

  return card;
}

function renderRecentActivity(poems) {
  const section = createElement("section", "dashboard-section");

  section.append(
    createElement("h3", "dashboard-section-title", "Atividade recente"),
    createElement(
      "p",
      "dashboard-section-description",
      "Os últimos poemas que receberam alguma atualização.",
    ),
  );

  if (poems.length === 0) {
    const empty = createElement("div", "empty");

    empty.append(
      createElement(
        "h4",
        "empty-title",
        "Sua história começa aqui.",
      ),
      createElement(
        "p",
        "",
        "Você ainda não cadastrou poemas. Quando começar a alimentar seu arquivo, suas atividades aparecerão nesta seção.",
      ),
      createLink("#editor", "Escrever primeiro poema", "button button-primary"),
    );

    section.append(empty);
    return section;
  }

  const list = createElement("ul", "dashboard-activity-list");

  const recentPoems = [...poems]
    .sort((a, b) => {
      const dateA = new Date(a.updated_at || a.created_at || 0);
      const dateB = new Date(b.updated_at || b.created_at || 0);

      return dateB - dateA;
    })
    .slice(0, 5);

  recentPoems.forEach((poem) => {
    const item = createElement("li", "dashboard-activity-item");

    const information = createElement(
      "div",
      "dashboard-activity-information",
    );

    const title = createLink(
      `#poema/${poem.id}`,
      poem.title || "Poema sem título",
      "dashboard-activity-title",
    );

    const date = createElement(
      "p",
      "dashboard-activity-date",
      `Atualizado em ${formatDate(poem.updated_at || poem.created_at)}`,
    );

    information.append(title, date);

    const indicator = createElement(
      "span",
      "dashboard-activity-indicator",
      "Poema",
    );

    item.append(information, indicator);
    list.append(item);
  });

  section.append(list);

  section.append(
    createLink("#biblioteca", "Ver biblioteca completa"),
  );

  return section;
}

function renderShortcuts() {
  const section = createElement("section", "dashboard-section");

  section.append(
    createElement("h3", "dashboard-section-title", "Acessos rápidos"),
    createElement(
      "p",
      "dashboard-section-description",
      "Continue trabalhando no seu arquivo.",
    ),
  );

  const shortcuts = createElement("div", "dashboard-shortcuts");

  shortcuts.append(
    createLink("#editor", "Novo poema", "button button-primary"),
    createLink("#biblioteca", "Biblioteca", "button"),
    createLink("#estatisticas", "Estatísticas", "button"),
  );

  section.append(shortcuts);

  return section;
}

function renderDashboardContent(view, data) {
  const { poems, eras, categoryList, collectionList } = data;

  view.replaceChildren();

  view.append(
    createElement("h2", "", "Seu acervo"),
    createElement(
      "p",
      "lead",
      "Uma visão geral da sua produção literária e da organização do seu arquivo.",
    ),
  );

  const summary = createElement("section", "dashboard-summary");

  summary.setAttribute("aria-label", "Resumo do acervo");

  summary.append(
    createSummaryCard(
      poems.length,
      "Poemas",
      "Textos registrados no arquivo",
    ),
    createSummaryCard(
      eras.length,
      "Eras",
      "Períodos da sua trajetória",
    ),
    createSummaryCard(
      categoryList.length,
      "Categorias",
      "Classificações disponíveis",
    ),
    createSummaryCard(
      collectionList.length,
      "Coleções",
      "Conjuntos de poemas",
    ),
  );

  view.append(summary);

  const content = createElement("div", "dashboard-content");

  content.append(
    renderRecentActivity(poems),
    renderShortcuts(),
  );

  view.append(content);
}

function renderError(view) {
  view.replaceChildren();

  view.append(
    createElement("h2", "", "Seu acervo"),
    createElement(
      "p",
      "lead",
      "Não foi possível carregar os dados do seu arquivo.",
    ),
  );

  const error = createElement("div", "empty");

  error.append(
    createElement(
      "h3",
      "empty-title",
      "O arquivo não respondeu.",
    ),
    createElement(
      "p",
      "",
      "Verifique sua conexão e tente carregar os dados novamente.",
    ),
  );

  const retry = createElement(
    "button",
    "button button-primary",
    "Tentar novamente",
  );

  retry.type = "button";
  retry.addEventListener("click", () => renderDashboard(view));

  error.append(retry);
  view.append(error);
}

export async function renderDashboard(view) {
  view.setAttribute("aria-busy", "true");

  try {
    const [
      poems,
      eras,
      categoryList,
      collectionList,
    ] = await Promise.all([
      getAllPoems(),
      getAllEras(),
      categories.getAll(),
      collections.getAll(),
    ]);

    renderDashboardContent(view, {
      poems,
      eras,
      categoryList,
      collectionList,
    });
  } catch (error) {
    console.error("Erro ao carregar o dashboard:", error);
    renderError(view);
  } finally {
    view.setAttribute("aria-busy", "false");
  }
}
