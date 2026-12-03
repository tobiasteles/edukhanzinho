// Revisão inteligente (só servidor): monta uma lição com atividades das habilidades que a criança mais erra.
import db from "@/db/drizzle";
import { challengeOptions, challengeProgress, challenges, wrongAnswers } from "@/db/schema";
import { habilidadeDe } from "@/lib/habilidade";
import { escolherDesafios, hashTexto, pontuarHabilidades } from "@/lib/revisao-escolha";
import { getSessionUserId } from "@/lib/sessao";
import { and, eq, gt } from "drizzle-orm";

export const TAMANHO_REVISAO = 6;
const DIA = 86_400_000;

type Desafio = typeof challenges.$inferSelect & {
  completed: boolean;
  challengeOptions: (typeof challengeOptions.$inferSelect)[];
};

export const getRevisao = async (): Promise<{ habilidades: string[]; desafios: Desafio[] } | null> => {
  const userId = await getSessionUserId();
  if (!userId) return null;

  const agora = Date.now();
  const erros = await db
    .select({ habilidade: wrongAnswers.habilidade, createdAt: wrongAnswers.createdAt })
    .from(wrongAnswers)
    .where(and(eq(wrongAnswers.userId, userId), gt(wrongAnswers.createdAt, new Date(agora - 30 * DIA))))
    .limit(1000);

  const habilidades = pontuarHabilidades(erros, agora);
  if (habilidades.length === 0) return { habilidades: [], desafios: [] };

  const [todos, opcoes, concluidos] = await Promise.all([
    db.select().from(challenges),
    db.select().from(challengeOptions),
    db
      .select({ id: challengeProgress.challengeId })
      .from(challengeProgress)
      .where(and(eq(challengeProgress.userId, userId), eq(challengeProgress.completed, true))),
  ]);

  const opcoesDoDesafio = new Map<number, (typeof opcoes)[number][]>();
  for (const o of opcoes) {
    const lista = opcoesDoDesafio.get(o.challengeId) ?? [];
    lista.push(o);
    opcoesDoDesafio.set(o.challengeId, lista);
  }

  const porHabilidade = new Map<string, Desafio[]>();
  for (const c of todos) {
    const ops = opcoesDoDesafio.get(c.id) ?? [];
    const h = habilidadeDe(c.type, c.question, ops);
    if (!habilidades.includes(h)) continue;
    const lista = porHabilidade.get(h) ?? [];
    lista.push({ ...c, completed: false, challengeOptions: ops }); // completed=false: a revisão começa sempre da primeira
    porHabilidade.set(h, lista);
  }

  const dia = new Date(agora).toISOString().slice(0, 10);
  const desafios = escolherDesafios(
    porHabilidade,
    habilidades,
    new Set(concluidos.map((c) => c.id)),
    hashTexto(`${userId}:${dia}`),
    TAMANHO_REVISAO
  );

  return { habilidades, desafios };
};
