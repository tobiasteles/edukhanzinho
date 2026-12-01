// Números do painel do professor (só servidor). Só lê alunos das turmas do próprio professor.
import db from "@/db/drizzle";
import { challengeProgress, userStickers, wrongAnswers } from "@/db/schema";
import { getTurma } from "@/lib/professor";
import { idDoAluno } from "@/lib/sessao";
import { and, count, eq, gt, inArray, max } from "drizzle-orm";

const DIA = 24 * 60 * 60 * 1000;
export const LIMITE_ERROS_SEMANA = 8;

export type Situacao = "sem-atividade" | "parado" | "dificuldade" | "bem";

export const getPainel = async (teacherUserId: string, turmaId: number) => {
  const dados = await getTurma(teacherUserId, turmaId);
  if (!dados) return null;

  const ids = dados.alunos.map((a) => idDoAluno(a.id));
  const agora = Date.now();
  const desde7 = new Date(agora - 7 * DIA);
  const desde30 = new Date(agora - 30 * DIA);

  if (ids.length === 0) return { turma: dados.turma, linhas: [], dificeis: [], resumo: { alunos: 0, ativos: 0, atividades: 0, atencao: 0 } };

  const [prog, figurinhas, erros, errosSemana] = await Promise.all([
    db
      .select({ userId: challengeProgress.userId, n: count(), ultimo: max(challengeProgress.completedAt) })
      .from(challengeProgress)
      .where(and(inArray(challengeProgress.userId, ids), eq(challengeProgress.completed, true)))
      .groupBy(challengeProgress.userId),
    db.select().from(userStickers).where(inArray(userStickers.userId, ids)),
    db
      .select({ userId: wrongAnswers.userId, habilidade: wrongAnswers.habilidade, n: count(), ultimo: max(wrongAnswers.createdAt) })
      .from(wrongAnswers)
      .where(and(inArray(wrongAnswers.userId, ids), gt(wrongAnswers.createdAt, desde30)))
      .groupBy(wrongAnswers.userId, wrongAnswers.habilidade),
    db
      .select({ userId: wrongAnswers.userId, n: count() })
      .from(wrongAnswers)
      .where(and(inArray(wrongAnswers.userId, ids), gt(wrongAnswers.createdAt, desde7)))
      .groupBy(wrongAnswers.userId),
  ]);

  const linhas = dados.alunos.map((aluno) => {
    const uid = idDoAluno(aluno.id);
    const p = prog.find((x) => x.userId === uid);
    const meusErros = erros.filter((e) => e.userId === uid).sort((a, b) => b.n - a.n);
    const ultimas = [p?.ultimo, ...meusErros.map((e) => e.ultimo)].filter((d): d is Date => !!d).map((d) => new Date(d).getTime());
    const ultimaAtividade = ultimas.length ? new Date(Math.max(...ultimas)) : null;
    const semana = errosSemana.find((x) => x.userId === uid)?.n ?? 0;
    const meusStick = figurinhas.filter((s) => s.userId === uid);

    let situacao: Situacao = "bem";
    if (!ultimaAtividade) situacao = "sem-atividade";
    else if (semana >= LIMITE_ERROS_SEMANA) situacao = "dificuldade";
    else if (ultimaAtividade.getTime() < desde7.getTime()) situacao = "parado";

    return {
      id: aluno.id,
      nome: aluno.nomeInterno,
      apelido: aluno.apelido,
      animal: aluno.animal,
      atividades: p?.n ?? 0,
      figurinhas: meusStick.length,
      dominadas: meusStick.filter((s) => s.times >= 3).length,
      ultimaAtividade,
      errosSemana: semana,
      principais: meusErros.slice(0, 3).map((e) => ({ habilidade: e.habilidade, n: e.n })),
      situacao,
    };
  });

  // o que a turma mais erra (últimos 30 dias)
  const porHabilidade = new Map<string, { n: number; alunos: Set<string> }>();
  for (const e of erros) {
    const atual = porHabilidade.get(e.habilidade) ?? { n: 0, alunos: new Set<string>() };
    atual.n += e.n;
    atual.alunos.add(e.userId);
    porHabilidade.set(e.habilidade, atual);
  }
  const dificeis = Array.from(porHabilidade.entries())
    .map(([habilidade, v]) => ({ habilidade, n: v.n, alunos: v.alunos.size }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 8);

  return {
    turma: dados.turma,
    linhas,
    dificeis,
    resumo: {
      alunos: linhas.length,
      ativos: linhas.filter((l) => l.ultimaAtividade && l.ultimaAtividade.getTime() >= desde7.getTime()).length,
      atividades: linhas.reduce((s, l) => s + l.atividades, 0),
      atencao: linhas.filter((l) => l.situacao === "dificuldade" || l.situacao === "parado").length,
    },
  };
};
