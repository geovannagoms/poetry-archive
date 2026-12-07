// dom.js — atalho para criar elementos HTML.
// Usamos textContent (e não innerHTML) para textos digitados por você:
// assim, qualquer caractere do poema é mostrado como texto, nunca interpretado como código.

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
