// date.js — funções para datas no formato "AAAA-MM-DD" (o mesmo do campo <input type="date">).
// Não usamos new Date('2024-05-01') direto: o navegador o trata como UTC
// e, no Brasil, poderia mostrar o dia anterior.

export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Data de hoje no mesmo formato, usando o fuso do seu computador
export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
