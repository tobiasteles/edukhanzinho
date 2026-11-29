// Quem é o usuário agora? Dois tipos, no mesmo lugar:
//  - adultos (professores, responsável): login do Clerk;
//  - alunos: sessão PRÓPRIA (cookie + tabela student_sessions), sem Clerk. Os dados das crianças ficam só no nosso banco.
// Todo o app pergunta "quem é?" por aqui (getSessionUserId), e o aluno vira o id "aluno_<número>".
import db from "@/db/drizzle";
import { classStudents, studentSessions } from "@/db/schema";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import { cache } from "react";

export const COOKIE_SESSAO = "aluno_sessao"; // credencial (httpOnly)
export const COOKIE_ATIVO = "aluno_ativo"; // só avisa a tela que há um aluno logado (não é credencial)
export const DURACAO_SESSAO_MS = 12 * 60 * 60 * 1000; // computadores de escola são compartilhados: sessão curta

export const idDoAluno = (id: number) => `aluno_${id}`;
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const getAlunoDaSessao = cache(async () => {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  if (!token) return null;

  const [aluno] = await db
    .select({ id: classStudents.id, apelido: classStudents.apelido, animal: classStudents.animal })
    .from(studentSessions)
    .innerJoin(classStudents, eq(classStudents.id, studentSessions.studentId))
    .where(and(eq(studentSessions.tokenHash, hashToken(token)), gt(studentSessions.expiresAt, new Date())));

  return aluno ?? null;
});

export const getSessionUserId = cache(async (): Promise<string | null> => {
  const { userId } = await auth();
  if (userId) return userId;

  const aluno = await getAlunoDaSessao();
  return aluno ? idDoAluno(aluno.id) : null;
});

// Nome e imagem para o perfil: do Clerk (adultos) ou o apelido de bichinho (alunos, nunca nome real nem foto).
export const getIdentidade = cache(async () => {
  const { userId } = await auth();

  if (userId) {
    const user = await currentUser();
    return user ? { userId, nome: user.firstName || "User", imagem: user.imageUrl || "/user.png" } : null;
  }

  const aluno = await getAlunoDaSessao();
  return aluno ? { userId: idDoAluno(aluno.id), nome: aluno.apelido, imagem: "/user.png" } : null;
});
