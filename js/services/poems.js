// poems.js — a "porta de entrada" para os dados dos poemas.
// Os outros arquivos só chamam estas funções e não sabem ONDE os dados ficam.
//
// POR ENQUANTO os poemas ficam no localStorage (memória do navegador, só neste computador).
// Na Fase 4, trocaremos o miolo destas funções pelo Supabase, sem mexer no resto do código.
// Por isso as funções já são "async": falar com um banco leva tempo, e assim já nascem prontas.
//
// Os nomes dos campos seguem a tabela "poems" do README.

const STORAGE_KEY = 'poetry-archive:poems';

export const STATUS_LABELS = {
  rascunho: 'Rascunho',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeAll(poems) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(poems));
}

export async function getAll() {
  return readAll();
}

export async function getById(id) {
  return readAll().find((poem) => poem.id === id);
}

// Cria o poema (se não tiver id) ou atualiza o existente (se tiver)
export async function save(data) {
  const poems = readAll();
  const now = new Date().toISOString();

  if (data.id) {
    const index = poems.findIndex((poem) => poem.id === data.id);
    // created_at e original_date são preservados: só updated_at muda
    poems[index] = { ...poems[index], ...data, updated_at: now };
    writeAll(poems);
    return poems[index];
  }

  const poem = { ...data, id: crypto.randomUUID(), created_at: now, updated_at: now };
  poems.push(poem);
  writeAll(poems);
  return poem;
}

export async function remove(id) {
  writeAll(readAll().filter((poem) => poem.id !== id));
}

// Ordem cronológica: pela data em que o poema foi escrito.
// Se duas datas forem iguais, desempata pelo momento em que foi salvo no app.
export function compareChronologically(a, b) {
  return a.original_date.localeCompare(b.original_date) || a.created_at.localeCompare(b.created_at);
}

// Tira a era de todos os poemas que a usavam (chamado ao excluir uma era).
// No Supabase isso será automático (chave estrangeira com "on delete set null").
export async function clearEra(eraId) {
  writeAll(readAll().map((poem) => (poem.era_id === eraId ? { ...poem, era_id: null } : poem)));
}

// Tira um id (de categoria, palavra-chave ou coleção) de todos os poemas que o usavam.
// "field" é o campo do poema: 'category_ids' e 'tag_ids' guardam listas; 'collection_id' guarda um só.
// No Supabase, as listas viram as tabelas poem_categories e poem_tags (relação muitos-para-muitos).
export async function removeReference(field, id) {
  writeAll(
    readAll().map((poem) => {
      if (Array.isArray(poem[field])) return { ...poem, [field]: poem[field].filter((item) => item !== id) };
      return poem[field] === id ? { ...poem, [field]: null } : poem;
    })
  );
}
