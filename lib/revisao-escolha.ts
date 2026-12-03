// Regras da revisão inteligente (sem banco, para poder testar): quais habilidades revisar e quais atividades escolher.
const DIA = 86_400_000;

// Habilidades com mais erros nos últimos 30 dias; erros com mais de 14 dias valem metade.
export const pontuarHabilidades = (erros: { habilidade: string; createdAt: Date | string }[], agora: number, limite = 4) => {
  const pontos = new Map<string, number>();
  for (const e of erros) {
    if (e.habilidade === "outros") continue;
    const dias = (agora - new Date(e.createdAt).getTime()) / DIA;
    pontos.set(e.habilidade, (pontos.get(e.habilidade) ?? 0) + (dias <= 14 ? 1 : 0.5));
  }
  return Array.from(pontos.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limite)
    .map(([habilidade]) => habilidade);
};

const embaralha = <T,>(lista: T[], seed: number) => {
  const a = [...lista];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const hashTexto = (texto: string) => {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// Revezando entre as habilidades, escolhe atividades NOVAS primeiro (as que a criança ainda não concluiu).
// A ordem muda a cada dia (seed), mas não muda a cada recarregamento da página.
export const escolherDesafios = <T extends { id: number }>(
  porHabilidade: Map<string, T[]>,
  habilidades: string[],
  feitos: Set<number>,
  seed: number,
  tamanho: number
) => {
  const filas = habilidades.map((h, i) => {
    const lista = embaralha(porHabilidade.get(h) ?? [], seed + i);
    return [...lista.filter((c) => !feitos.has(c.id)), ...lista.filter((c) => feitos.has(c.id))];
  });
  const escolhidos: T[] = [];
  const usados = new Set<number>();
  while (escolhidos.length < tamanho && filas.some((f) => f.length > 0)) {
    for (const fila of filas) {
      while (fila.length > 0 && usados.has(fila[0].id)) fila.shift();
      const proximo = fila.shift();
      if (proximo && escolhidos.length < tamanho) {
        escolhidos.push(proximo);
        usados.add(proximo.id);
      }
    }
  }
  return embaralha(escolhidos, seed + 99);
};
