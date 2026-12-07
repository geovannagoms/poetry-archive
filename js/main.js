// main.js — navegação entre as seções, sem recarregar a página.
// Cada link da barra lateral aponta para um "#nome" (ex.: #biblioteca).
// O navegador avisa quando esse # muda (evento "hashchange") e mostramos a seção certa.

const views = document.querySelectorAll('.view');
const links = document.querySelectorAll('.nav-link');
const pageTitle = document.getElementById('page-title');
const menuButton = document.getElementById('menu-button');

function showView() {
  // Lê o nome na URL; se não existir seção com esse nome, volta ao dashboard
  let name = location.hash.slice(1) || 'dashboard';
  if (!document.getElementById('view-' + name)) name = 'dashboard';

  // Mostra só a seção atual
  views.forEach((view) => {
    view.hidden = view.id !== 'view-' + name;
  });

  // Marca o link atual no menu
  links.forEach((link) => {
    if (link.getAttribute('href') === '#' + name) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  // Atualiza o título do cabeçalho e da aba do navegador
  const title = document.getElementById('view-' + name).dataset.title;
  pageTitle.textContent = title;
  document.title = title + ' | Poetry Archive';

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
