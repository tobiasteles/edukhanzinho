"use server";

import db from "@/db/drizzle";
import { challengeOptions, challenges, wrongAnswers } from "@/db/schema";
import { habilidadeDe } from "@/lib/habilidade";
import { getSessionUserId } from "@/lib/sessao";
import { and, count, eq, gt } from "drizzle-orm";

// Registra um erro do ALUNO (só alunos, para o painel do professor). Adultos não geram registro.
export const registrarErro = async (challengeId: number) => {
  const userId = await getSessionUserId();
  if (!userId || !userId.startsWith("aluno_") || !Number.isInteger(challengeId)) return;

  // freio simples contra repetição absurda
  const [recentes] = await db
    .select({ n: count() })
    .from(wrongAnswers)
    .where(and(eq(wrongAnswers.userId, userId), gt(wrongAnswers.createdAt, new Date(Date.now() - 60_000))));
  if ((recentes?.n ?? 0) >= 40) return;

  const [challenge] = await db.select().from(challenges).where(eq(challenges.id, challengeId));
  if (!challenge) return;
  const ops = await db.select().from(challengeOptions).where(eq(challengeOptions.challengeId, challengeId));

  await db.insert(wrongAnswers).values({
    userId,
    challengeId,
    habilidade: habilidadeDe(challenge.type, challenge.question, ops),
  });
};
