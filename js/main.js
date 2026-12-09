// main.js — ponto de partida do app: decide qual seção mostrar.
// Endereços possíveis: #dashboard, #biblioteca, #poema/ID, #editor, #editor/ID ...
// "import" traz funções de outros arquivos (módulos).

import { renderLibrary } from './modules/library.js';
import { renderPoem } from './modules/reader.js';
import { renderEditor } from './modules/editor.js';
import { renderEras, renderEraEditor } from './modules/eras.js';
import { renderCategories, renderCollections } from './modules/classification.js';

const views = document.querySelectorAll('.view');
const links = document.querySelectorAll('.nav-link');
const pageTitle = document.getElementById('page-title');
const menuButton = document.getElementById('menu-button');

// Seções que o JavaScript preenche a cada visita
const renderers = {
  biblioteca: renderLibrary,
  poema: renderPoem,
  editor: renderEditor,
  eras: renderEras,
  era: renderEraEditor,
  categorias: renderCategories,
  colecoes: renderCollections,
};

// Em "poema" e "editor", o item do menu destacado é "Biblioteca"
const menuParent = { poema: 'biblioteca', editor: 'biblioteca', era: 'eras' };

async function showView() {
  // "#poema/123" vira route = "poema" e id = "123"
  const [route, id] = location.hash.slice(1).split('/');
  let name = route || 'dashboard';
  if (!document.getElementById('view-' + name)) name = 'dashboard';

  const view = document.getElementById('view-' + name);
  if (renderers[name]) await renderers[name](view, id);

  views.forEach((item) => {
    item.hidden = item !== view;
  });

  const menuName = menuParent[name] || name;
  links.forEach((link) => {
    if (link.getAttribute('href') === '#' + menuName) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  pageTitle.textContent = view.dataset.title;
  document.title = view.dataset.title + ' | Poetry Archive';

  setMenu(false);
  window.scrollTo(0, 0);
}

// Abre ou fecha o menu lateral (usado no celular)
function setMenu(open) {
  document.body.classList.toggle('sidebar-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => {
  setMenu(!document.body.classList.contains('sidebar-open'));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

// Clicar no fundo escurecido fecha o menu
document.body.addEventListener('click', (event) => {
  if (event.target === document.body) setMenu(false);
});

// A busca ainda não funciona (Fase 5): por ora, só evita recarregar a página
document.querySelector('.search').addEventListener('submit', (event) => {
  event.preventDefault();
});

window.addEventListener('hashchange', showView);
showView();
