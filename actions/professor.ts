"use server";

import db from "@/db/drizzle";
import {
  challengeProgress,
  classStudents,
  classes,
  studentSessions,
  teachers,
  userAvatar,
  userProgress,
  userStickers,
  userSupplies,
  wrongAnswers,
} from "@/db/schema";
import { gerarApelido } from "@/lib/apelidos";
import { ANIMALS } from "@/lib/avatar-catalogo";
import { cifrarCodigo, gerarCodigo, hashCodigo } from "@/lib/codigo";
import { getAlunoDaSessao, idDoAluno } from "@/lib/sessao";
import { auth } from "@clerk/nextjs/server";
import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

const MAX_TURMAS = 20;
const MAX_ALUNOS = 60;
const MAX_POR_VEZ = 30;

// Área do professor: só adultos logados no Clerk E cadastrados como professores.
const exigirProfessor = async () => {
  const { userId } = await auth();
  if (!userId || (await getAlunoDaSessao())) throw new Error("Não autorizado");
  const [teacher] = await db.select().from(teachers).where(eq(teachers.userId, userId));
  if (!teacher) throw new Error("Acesso restrito a professores");
  return userId;
};

// só o primeiro nome, sem caracteres de controle
const limpaNome = (nome: string) => nome.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);

const donoDaTurma = async (userId: string, turmaId: number) => {
  if (!Number.isInteger(turmaId)) throw new Error("Turma inválida");
  const [turma] = await db.select().from(classes).where(and(eq(classes.id, turmaId), eq(classes.teacherUserId, userId)));
  if (!turma) throw new Error("Turma não encontrada");
  return turma;
};

const novoCodigoUnico = async () => {
  for (let i = 0; i < 5; i++) {
    const codigo = gerarCodigo();
    const hash = hashCodigo(codigo);
    const [existe] = await db.select({ id: classStudents.id }).from(classStudents).where(eq(classStudents.codigoHash, hash));
    if (!existe) return { codigo, hash };
  }
  throw new Error("Não foi possível gerar um código novo");
};

// Apaga tudo o que o aluno produziu (privacidade: nada fica para trás). As sessões saem junto, em cascata.
const apagarDadosDoAluno = async (alunoId: number) => {
  const userId = idDoAluno(alunoId);
  await db.delete(studentSessions).where(eq(studentSessions.studentId, alunoId));
  await db.delete(challengeProgress).where(eq(challengeProgress.userId, userId));
  await db.delete(userStickers).where(eq(userStickers.userId, userId));
  await db.delete(userAvatar).where(eq(userAvatar.userId, userId));
  await db.delete(userSupplies).where(eq(userSupplies.userId, userId));
  await db.delete(wrongAnswers).where(eq(wrongAnswers.userId, userId));
  await db.delete(userProgress).where(eq(userProgress.userId, userId));
};

export const criarTurma = async (nome: string) => {
  const userId = await exigirProfessor();
  const limpo = limpaNome(nome).slice(0, 60);
  if (!limpo) throw new Error("Dê um nome para a turma");
  const [total] = await db.select({ n: count() }).from(classes).where(eq(classes.teacherUserId, userId));
  if ((total?.n ?? 0) >= MAX_TURMAS) throw new Error("Limite de turmas atingido");
  const [nova] = await db.insert(classes).values({ teacherUserId: userId, nome: limpo }).returning({ id: classes.id });
  revalidatePath("/professor");
  return { id: nova.id };
};

export const excluirTurma = async (turmaId: number) => {
  const userId = await exigirProfessor();
  await donoDaTurma(userId, turmaId);
  const alunos = await db.select().from(classStudents).where(eq(classStudents.classId, turmaId));
  for (const a of alunos) await apagarDadosDoAluno(a.id);
  await db.delete(classes).where(eq(classes.id, turmaId));
  revalidatePath("/professor");
  return { ok: true as const };
};

// Cada nome vira um aluno com apelido de bichinho e CÓDIGO de acesso. O nome real só o professor vê.
export const adicionarAlunos = async (turmaId: number, nomes: string[]) => {
  const userId = await exigirProfessor();
  await donoDaTurma(userId, turmaId);

  const limpos = Array.from(new Set(nomes.map(limpaNome).filter(Boolean)));
  if (limpos.length === 0) throw new Error("Escreva pelo menos um nome");
  if (limpos.length > MAX_POR_VEZ) throw new Error(`Adicione até ${MAX_POR_VEZ} alunos por vez`);

  const existentes = await db.select().from(classStudents).where(eq(classStudents.classId, turmaId));
  if (existentes.length + limpos.length > MAX_ALUNOS) throw new Error(`Cada turma aceita até ${MAX_ALUNOS} alunos`);

  const usados = new Set(existentes.map((a) => a.apelido));

  for (const nomeInterno of limpos) {
    const { apelido, animal } = gerarApelido(usados);
    const { codigo, hash } = await novoCodigoUnico();
    const [novo] = await db
      .insert(classStudents)
      .values({
        classId: turmaId,
        nomeInterno,
        apelido,
        animal: ANIMALS.some((a) => a.key === animal) ? animal : "gato",
        codigoHash: hash,
        codigoCifrado: cifrarCodigo(codigo),
      })
      .returning({ id: classStudents.id });
    await db.update(classStudents).set({ studentUserId: idDoAluno(novo.id) }).where(eq(classStudents.id, novo.id));
  }

  revalidatePath(`/professor/turma/${turmaId}`);
  revalidatePath("/professor");
  return { adicionados: limpos.length, falhas: [] as { nome: string; erro: string }[] };
};

// Gera um código novo: o antigo deixa de funcionar e quem estava logado com ele é desconectado.
export const gerarCodigoAluno = async (alunoId: number) => {
  const userId = await exigirProfessor();
  if (!Number.isInteger(alunoId)) throw new Error("Aluno inválido");
  const [aluno] = await db.select().from(classStudents).where(eq(classStudents.id, alunoId));
  if (!aluno) throw new Error("Aluno não encontrado");
  await donoDaTurma(userId, aluno.classId);

  const { codigo, hash } = await novoCodigoUnico();
  await db
    .update(classStudents)
    .set({ studentUserId: idDoAluno(aluno.id), codigoHash: hash, codigoCifrado: cifrarCodigo(codigo) })
    .where(eq(classStudents.id, alunoId));
  await db.delete(studentSessions).where(eq(studentSessions.studentId, alunoId));

  revalidatePath(`/professor/turma/${aluno.classId}`);
  revalidatePath(`/cartoes/${aluno.classId}`);
  return { ok: true as const };
};

export const removerAluno = async (alunoId: number) => {
  const userId = await exigirProfessor();
  if (!Number.isInteger(alunoId)) throw new Error("Aluno inválido");
  const [aluno] = await db.select().from(classStudents).where(eq(classStudents.id, alunoId));
  if (!aluno) throw new Error("Aluno não encontrado");
  await donoDaTurma(userId, aluno.classId);
  await apagarDadosDoAluno(aluno.id);
  await db.delete(classStudents).where(eq(classStudents.id, alunoId));
  revalidatePath(`/professor/turma/${aluno.classId}`);
  revalidatePath("/professor");
  return { ok: true as const };
};
