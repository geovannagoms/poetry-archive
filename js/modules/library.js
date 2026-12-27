import {
  getAll,
  remove,
  compareChronologically,
  STATUS_LABELS,
} from "../services/poems.js";

import { getAll as getAllEras } from "../services/eras.js";

import { categories, tags, collections } from "../services/classification.js";

import { el, createEraTag } from "../utils/dom.js";
import { formatDate } from "../utils/date.js";
import { formatWordCount } from "../utils/text.js";

// Opções de ordenação.
const SORT_OPTIONS = {
  "data-desc": {
    label: "Data original: mais recentes",
    compare: (a, b) => compareChronologically(b, a),
  },

  "data-asc": {
    label: "Data original: mais antigas",
    compare: compareChronologically,
  },

  "cadastro-desc": {
    label: "Cadastro: mais recentes",
    compare: (a, b) => compareCreatedAt(b, a),
  },

  "cadastro-asc": {
    label: "Cadastro: mais antigos",
    compare: compareCreatedAt,
  },

  titulo: {
    label: "Título (A a Z)",
    compare: (a, b) => a.title.localeCompare(b.title, "pt-BR"),
  },

  era: {
    label: "Era",
    compare: compareByEra,
  },
};

let currentSort = "data-desc";
let erasById = new Map();

// Filtros da biblioteca.
const FILTERS = {
  todos: {
    label: "Todos os poemas",
    test: () => true,
  },

  "sem-classificacao": {
    label: "Sem classificação",
    test: isUnclassified,
  },
};

export async function renderLibrary(view) {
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
    console.error("Erro ao carregar a biblioteca:", error);

    showError(
      view,
      "Não foi possível carregar os poemas e suas classificações. Verifique a conexão e tente novamente.",
    );

    return;
  }

  erasById = new Map(eras.map((era) => [era.id, era]));

  view.replaceChildren(createLibraryHeader());

  if (poems.length === 0) {
    const empty = el("div", "empty");
    const link = el("a", "button button-primary", "Escrever o primeiro poema");

    link.href = "#editor";

    empty.append(el("p", "empty-title", "Nenhum poema por aqui ainda."), link);

    view.append(empty);
    return;
  }

  // Estado dos filtros desta visualização.
  const filters = {
    search: "",
    classification: "todos",
    era: "todos",
    category: "todos",
    tag: "todos",
    collection: "todos",
    status: "todos",
  };

  const list = el("ul", "poem-list");

  const toolbarElements = createToolbar({
    total: poems.length,
    eras,
    categories: allCategories,
    tags: allTags,
    collections: allCollections,
    onChange: fillList,
    filters,
  });

  function fillList() {
    const search = normalizeText(filters.search);

    const visible = poems
      .filter((poem) => {
        // Busca por título e conteúdo.
        if (search) {
          const searchableText = normalizeText(`${poem.title} ${poem.content}`);

          if (!searchableText.includes(search)) {
            return false;
          }
        }

        // Classificação geral.
        if (!FILTERS[filters.classification].test(poem)) {
          return false;
        }

        // Era.
        if (filters.era !== "todos" && poem.era_id !== filters.era) {
          return false;
        }

        // Categoria.
        if (
          filters.category !== "todos" &&
          !poem.category_ids?.includes(filters.category)
        ) {
          return false;
        }

        // Palavra-chave.
        if (filters.tag !== "todos" && !poem.tag_ids?.includes(filters.tag)) {
          return false;
        }

        // Coleção.
        if (
          filters.collection !== "todos" &&
          poem.collection_id !== filters.collection
        ) {
          return false;
        }

        // Status.
        if (filters.status !== "todos" && poem.status !== filters.status) {
          return false;
        }

        return true;
      })
      .sort(SORT_OPTIONS[currentSort].compare);

    toolbarElements.count.textContent =
      visible.length === poems.length
        ? `${poems.length} ${poems.length === 1 ? "poema" : "poemas"} no acervo.`
        : `${visible.length} de ${poems.length} poemas encontrados.`;

    if (visible.length === 0) {
      list.replaceChildren(
        el(
          "li",
          "poem-item",
          "Nenhum poema corresponde aos filtros selecionados.",
        ),
      );

      return;
    }

    list.replaceChildren(
      ...visible.map((poem) =>
        createPoemItem(poem, view, erasById.get(poem.era_id)),
      ),
    );
  }

  fillList();

  view.append(toolbarElements.toolbar, list);
}

// Cabeçalho editorial da biblioteca.
function createLibraryHeader() {
  const header = el("header", "library-heading");

  const eyebrow = el("span", "library-eyebrow", "ACERVO DA NANA");
  const title = el("h2", "library-heading-title", "Biblioteca");

  header.append(eyebrow, title);

  return header;
}

// Mensagem de erro com botão para tentar novamente.
function showError(view, message) {
  const retry = el("button", "button button-primary", "Tentar de novo");

  retry.type = "button";
  retry.addEventListener("click", () => renderLibrary(view));

  const box = el("div", "empty");

  box.append(
    el("p", "empty-title", "Algo deu errado."),
    el("p", null, message),
    retry,
  );

  view.replaceChildren(createLibraryHeader(), box);
}

// Cria a barra de busca, filtros e ordenação.
function createToolbar({
  total,
  eras,
  categories,
  tags,
  collections,
  onChange,
  filters,
}) {
  const toolbar = el("div", "library-toolbar");

  const count = el(
    "p",
    "library-count",
    `${total} ${total === 1 ? "poema" : "poemas"} no acervo.`,
  );

  const controls = el("div", "toolbar-controls");

  // Busca.
  const searchLabel = el("label", "sort", "Buscar");

  const searchInput = el("input");
  searchInput.type = "search";
  searchInput.placeholder = "Título ou conteúdo...";
  searchInput.setAttribute("aria-label", "Buscar por título ou conteúdo");

  searchInput.addEventListener("input", () => {
    filters.search = searchInput.value;
    onChange();
  });

  searchLabel.append(searchInput);

  // Filtro de classificação.
  const classificationSelect = createSelect(
    "Mostrar",
    FILTERS,
    filters.classification,
    (value) => {
      filters.classification = value;
      onChange();
    },
  );

  // Filtros de entidades.
  const eraSelect = createEntitySelect("Era", eras, filters.era, (value) => {
    filters.era = value;
    onChange();
  });

  const categorySelect = createEntitySelect(
    "Categoria",
    categories,
    filters.category,
    (value) => {
      filters.category = value;
      onChange();
    },
  );

  const tagSelect = createEntitySelect(
    "Palavra-chave",
    tags,
    filters.tag,
    (value) => {
      filters.tag = value;
      onChange();
    },
  );

  const collectionSelect = createEntitySelect(
    "Coleção",
    collections,
    filters.collection,
    (value) => {
      filters.collection = value;
      onChange();
    },
  );

  const statusSelect = createSelect(
    "Status",
    {
      todos: { label: "Todos os status" },
      ...Object.fromEntries(
        Object.entries(STATUS_LABELS).map(([value, label]) => [
          value,
          { label },
        ]),
      ),
    },
    filters.status,
    (value) => {
      filters.status = value;
      onChange();
    },
  );

  // Ordenação.
  const sortSelect = createSelect(
    "Ordenar por",
    SORT_OPTIONS,
    currentSort,
    (value) => {
      currentSort = value;
      onChange();
    },
  );

  controls.append(
    searchLabel,
    classificationSelect,
    eraSelect,
    categorySelect,
    tagSelect,
    collectionSelect,
    statusSelect,
    sortSelect,
  );

  toolbar.append(count, controls);

  return {
    toolbar,
    count,
  };
}

// Cria um select a partir de opções simples.
function createSelect(labelText, options, selectedValue, onChange) {
  const label = el("label", "sort", labelText);
  const select = el("select");

  for (const [value, option] of Object.entries(options)) {
    const item = el("option", null, option.label);

    item.value = value;
    select.append(item);
  }

  select.value = selectedValue;

  select.addEventListener("change", () => {
    onChange(select.value);
  });

  label.append(select);

  return label;
}

// Cria um select com entidades vindas do banco.
function createEntitySelect(label, items, selectedValue, onChange) {
  const placeholders = {
    Era: "Todas as eras",
    Categoria: "Todas as categorias",
    "Palavra-chave": "Todas as palavras-chave",
    Coleção: "Todas as coleções",
  };

  const options = {
    todos: {
      label: placeholders[label] || `Todos: ${label.toLowerCase()}`,
    },
  };

  for (const item of items) {
    options[item.id] = {
      label: item.name,
    };
  }

  return createSelect(label, options, selectedValue, onChange);
}

// Cria um item da lista de poemas.
function createPoemItem(poem, view, era) {
  const item = el("li", "poem-item");

  const info = el("div");

  const title = el("a", "poem-title", poem.title);
  title.href = `#poema/${poem.id}`;

  const meta = el("p", "poem-meta");

  meta.append(
    el("span", null, formatDate(poem.original_date)),
    el("span", null, STATUS_LABELS[poem.status]),
    el("span", null, formatWordCount(poem.content)),
  );

  if (era) {
    meta.append(createEraTag(era));
  }

  info.append(title, meta);

  const actions = el("div", "poem-actions");

  const edit = el("a", "button", "Editar");
  edit.href = `#editor/${poem.id}`;

  const del = el("button", "button", "Excluir");
  del.type = "button";

  del.addEventListener("click", async () => {
    if (!confirm(`Excluir "${poem.title}"? Esta ação não pode ser desfeita.`)) {
      return;
    }

    del.disabled = true;

    try {
      await remove(poem.id);
    } catch (error) {
      console.error("Erro ao excluir poema:", error);

      del.disabled = false;

      alert(
        "Não foi possível excluir o poema. Verifique a conexão e tente novamente.",
      );

      return;
    }

    renderLibrary(view);
  });

  actions.append(edit, del);

  item.append(info, actions);

  return item;
}

// Ordena poemas por data de cadastro.
function compareCreatedAt(a, b) {
  const dateA = new Date(a.created_at || 0).getTime();
  const dateB = new Date(b.created_at || 0).getTime();

  return dateA - dateB;
}

// Agrupa por era em ordem alfabética.
function compareByEra(a, b) {
  const eraA = erasById.get(a.era_id);
  const eraB = erasById.get(b.era_id);

  if (eraA && !eraB) return -1;
  if (!eraA && eraB) return 1;

  const byName = eraA && eraB ? eraA.name.localeCompare(eraB.name, "pt-BR") : 0;

  return byName || compareChronologically(a, b);
}

// Identifica poemas sem era, categoria ou palavra-chave.
function isUnclassified(poem) {
  return !poem.era_id && !poem.category_ids?.length && !poem.tag_ids?.length;
}

// Normaliza texto para busca sem diferença entre acentos e maiúsculas.
function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}
