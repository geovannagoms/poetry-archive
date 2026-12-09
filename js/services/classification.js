// classification.js — categorias, palavras-chave e coleções.
// As três têm o mesmo formato (id, name, ...), então usam a mesma "fábrica" de serviço.
// No Supabase serão as tabelas categories, tags e collections do README.

function createStore(storageKey) {
  function readAll() {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch {
      return [];
    }
  }

  function writeAll(items) {
    localStorage.setItem(storageKey, JSON.stringify(items));
  }

  return {
    async getAll() {
      return readAll().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    },

    async getById(id) {
      return readAll().find((item) => item.id === id);
    },

    async save(data) {
      const items = readAll();
      const now = new Date().toISOString();
      if (data.id) {
        const index = items.findIndex((item) => item.id === data.id);
        items[index] = { ...items[index], ...data, updated_at: now };
        writeAll(items);
        return items[index];
      }
      const item = { ...data, id: crypto.randomUUID(), created_at: now, updated_at: now };
      items.push(item);
      writeAll(items);
      return item;
    },

    async remove(id) {
      writeAll(readAll().filter((item) => item.id !== id));
    },
  };
}

export const categories = createStore('poetry-archive:categories');
export const tags = createStore('poetry-archive:tags');
export const collections = createStore('poetry-archive:collections');
