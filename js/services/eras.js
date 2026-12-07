// eras.js — dados das eras (fases da escrita). Mesma ideia do services/poems.js:
// por enquanto no localStorage; na Fase 4 o miolo vira Supabase.
// Campos seguem a tabela "eras" do README: id, name, description, start_date, end_date, color.

const STORAGE_KEY = 'poetry-archive:eras';

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function writeAll(eras) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(eras));
}

// Ordem cronológica pela data de início; eras sem início vêm depois, em ordem alfabética
function compareEras(a, b) {
  if (a.start_date && !b.start_date) return -1;
  if (!a.start_date && b.start_date) return 1;
  return (a.start_date || '').localeCompare(b.start_date || '') || a.name.localeCompare(b.name, 'pt-BR');
}

export async function getAll() {
  return readAll().sort(compareEras);
}

export async function getById(id) {
  return readAll().find((era) => era.id === id);
}

export async function save(data) {
  const eras = readAll();
  const now = new Date().toISOString();

  if (data.id) {
    const index = eras.findIndex((era) => era.id === data.id);
    eras[index] = { ...eras[index], ...data, updated_at: now };
    writeAll(eras);
    return eras[index];
  }

  const era = { ...data, id: crypto.randomUUID(), created_at: now, updated_at: now };
  eras.push(era);
  writeAll(eras);
  return era;
}

export async function remove(id) {
  writeAll(readAll().filter((era) => era.id !== id));
}
