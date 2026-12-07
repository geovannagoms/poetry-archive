// text.js — funções para trabalhar com texto.

export function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function formatWordCount(text) {
  const total = countWords(text);
  return total === 1 ? '1 palavra' : `${total} palavras`;
}
