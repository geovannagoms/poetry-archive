import { renderDashboard } from "./modules/dashboard.js";
import { renderLibrary } from "./modules/library.js";
import { renderPoem } from "./modules/reader.js";
import { renderEditor } from "./modules/editor.js";
import { renderEras, renderEraEditor } from "./modules/eras.js";
import {
  renderCategories,
  renderCollections,
} from "./modules/classification.js";
import { renderStatistics } from "./modules/statistics.js";

import {
  signUp,
  signIn,
  signOut,
  getCurrentSession,
  completeEmailVerification,
} from "./services/auth.js";

// Elementos principais
const authScreen = document.getElementById("auth-screen");
const app = document.getElementById("app");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const logoutButton = document.getElementById("logout-button");

const loginMessage = document.getElementById("login-message");
const registerMessage = document.getElementById("register-message");
const verificationMessage = document.getElementById("verification-message");

const views = document.querySelectorAll(".view");
const links = document.querySelectorAll(".nav-link");
const pageTitle = document.getElementById("page-title");
const menuButton = document.getElementById("menu-button");

const renderers = {
  dashboard: renderDashboard,
  biblioteca: renderLibrary,
  poema: renderPoem,
  editor: renderEditor,
  eras: renderEras,
  era: renderEraEditor,
  categorias: renderCategories,
  colecoes: renderCollections,
  estatisticas: renderStatistics,
};

const menuParent = {
  poema: "biblioteca",
  editor: "biblioteca",
  era: "eras",
};

// Mensagens dos formulários
function showMessage(element, message, type = "error") {
  element.textContent = message;
  element.className = `auth-message visible ${type}`;
}

function clearMessage(element) {
  element.textContent = "";
  element.className = "auth-message";
}

function setLoading(button, loading, text) {
  button.disabled = loading;
  button.textContent = loading ? "Aguarde..." : text;
}

// Exibição da autenticação
function showAuth() {
  authScreen.hidden = false;
  app.hidden = true;
}

async function showApp() {
  authScreen.hidden = true;
  app.hidden = false;

  await showView();
}

// Navegação
async function showView() {
  if (!getCurrentSession()) {
    showAuth();
    return;
  }

  const [route, id] = location.hash.slice(1).split("/");

  let name = route || "dashboard";

  if (!document.getElementById("view-" + name)) {
    name = "dashboard";
  }

  const view = document.getElementById("view-" + name);

  if (renderers[name]) {
    await renderers[name](view, id);
  }

  views.forEach((item) => {
    item.hidden = item !== view;
  });

  const menuName = menuParent[name] || name;

  links.forEach((link) => {
    if (link.getAttribute("href") === "#" + menuName) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  pageTitle.textContent = view.dataset.title;
  document.title = view.dataset.title + " | Poetry Archive";

  setMenu(false);
  window.scrollTo(0, 0);
}

// Menu responsivo
function setMenu(open) {
  document.body.classList.toggle("sidebar-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("sidebar-open"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
  }
});

document.body.addEventListener("click", (event) => {
  if (event.target === document.body) {
    setMenu(false);
  }
});

// Busca
document.querySelector(".search").addEventListener("submit", (event) => {
  event.preventDefault();
});

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearMessage(loginMessage);

  const button = loginForm.querySelector('button[type="submit"]');
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;

  setLoading(button, true, "Entrar no arquivo");

  try {
    await signIn(email, password);

    if (!getCurrentSession()) {
      throw new Error("Não foi possível iniciar sua sessão.");
    }

    loginForm.reset();
    await showApp();
  } catch (error) {
    console.error("Erro no login:", error);

    showMessage(
      loginMessage,
      error.message || "Não foi possível entrar. Verifique seus dados.",
    );
  } finally {
    setLoading(button, false, "Entrar no arquivo");
  }
});

// Cadastro
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  clearMessage(registerMessage);

  const button = registerForm.querySelector('button[type="submit"]');

  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById(
    "register-confirm-password",
  ).value;

  if (password !== confirmPassword) {
    showMessage(registerMessage, "As senhas não coincidem.");
    return;
  }

  setLoading(button, true, "Criar minha conta");

  try {
    const result = await signUp(email, password);

    registerForm.reset();

    if (result.requiresEmailVerification) {
      window.showAuthPanel("verification");

      showMessage(
        verificationMessage,
        "Cadastro realizado! Verifique sua caixa de entrada para confirmar seu e-mail.",
        "success",
      );
    } else {
      await showApp();
    }
  } catch (error) {
    console.error("Erro no cadastro:", error);

    showMessage(
      registerMessage,
      error.message || "Não foi possível criar sua conta.",
    );
  } finally {
    setLoading(button, false, "Criar minha conta");
  }
});

// Logout
logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  try {
    await signOut();

    window.location.hash = "";
    showAuth();

    window.showAuthPanel("login");
  } catch (error) {
    console.error("Erro ao sair:", error);

    alert("Não foi possível encerrar a sessão. Tente novamente.");
  } finally {
    logoutButton.disabled = false;
  }
});

// Confirmação de e-mail
async function handleEmailVerification() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");

  if (!code) {
    return false;
  }

  try {
    await completeEmailVerification(code);

    params.delete("code");
    params.delete("verify");

    const query = params.toString();

    const newUrl =
      window.location.pathname +
      (query ? `?${query}` : "") +
      window.location.hash;

    window.history.replaceState({}, document.title, newUrl);

    return true;
  } catch (error) {
    console.error("Erro na confirmação do e-mail:", error);

    showAuth();
    window.showAuthPanel("verification");

    showMessage(
      verificationMessage,
      error.message || "Não foi possível confirmar seu e-mail.",
    );

    return false;
  }
}

// Inicialização
async function initializeApp() {
  try {
    const verified = await handleEmailVerification();

    if (verified) {
      alert("E-mail confirmado com sucesso! Sua conta está pronta.");
    }

    const session = getCurrentSession();

    if (session) {
      await showApp();
    } else {
      showAuth();
    }
  } catch (error) {
    console.error("Erro ao inicializar o Poetry Archive:", error);
    showAuth();
  }
}

// Eventos de navegação
window.addEventListener("hashchange", showView);

// Iniciar aplicação
initializeApp();
