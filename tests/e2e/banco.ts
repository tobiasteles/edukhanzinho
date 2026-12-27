// Dados isolados dos testes. NUNCA aponte para o banco de produção.
import { neon } from "@neondatabase/serverless";
import { eq, inArray, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as s from "../../db/schema";
import { cifrarCodigo, gerarCodigo, hashCodigo } from "../../lib/codigo";

export const CURSOS = [
  { id: 900000, title: "E2E Curso A", imageSrc: "/simbolo-5.jpg" },
  { id: 900001, title: "E2E Curso B", imageSrc: "/simbolo-5.jpg" },
];
export const ALUNOS = ["login", "trilha", "licao", "jogos"] as const;
export type Aluno = (typeof ALUNOS)[number];
const DONO = "e2e_outra_professora";

export const db = () => drizzle(neon(process.env.DATABASE_URL!), { schema: s });

export async function limpar() {
  const d = db();
  const turmas = await d.select().from(s.classes).where(like(s.classes.nome, "E2E%"));
  for (const t of turmas) {
    const alunos = await d.select().from(s.classStudents).where(eq(s.classStudents.classId, t.id));
    const ids = alunos.map((a) => `aluno_${a.id}`);
    if (ids.length) {
      for (const tabela of [s.challengeProgress, s.userStickers, s.userAvatar, s.userSupplies, s.wrongAnswers, s.userProgress]) {
        await d.delete(tabela).where(inArray(tabela.userId, ids));
      }
    }
    await d.delete(s.classes).where(eq(s.classes.id, t.id)); // alunos e sessões saem em cascata
  }
  await d.delete(s.courses).where(inArray(s.courses.id, CURSOS.map((c) => c.id))); // lições saem em cascata
}

export async function semear() {
  await limpar();
  const d = db();
  await d.insert(s.courses).values(CURSOS);
  for (const c of CURSOS) {
    await d.insert(s.units).values({ id: c.id, courseId: c.id, title: "Unidade E2E", description: "Teste", order: 1 });
    await d.insert(s.lessons).values({ id: c.id, unitId: c.id, title: "Lição E2E", order: 1 });
  }
  await d.insert(s.challenges).values([
    { id: 9000001, lessonId: 900000, type: "SELECT", order: 1, question: "Toque na letra B" },
    { id: 9000002, lessonId: 900000, type: "BUILD", order: 2, question: "Monte a palavra BOLA" },
    { id: 9000003, lessonId: 900000, type: "HANGMAN", order: 3, question: "Descubra a palavra" },
    { id: 9000004, lessonId: 900001, type: "SELECT", order: 1, question: "Toque na letra A" },
  ]);
  const op = (id: number, challengeId: number, text: string, correct: boolean) => ({ id, challengeId, text, correct });
  await d.insert(s.challengeOptions).values([
    op(90000011, 9000001, "B", true), op(90000012, 9000001, "D", false), op(90000013, 9000001, "P", false),
    op(90000021, 9000002, "BO", true), op(90000022, 9000002, "LA", true), op(90000023, 9000002, "CA", false),
    op(90000031, 9000003, "S", true), op(90000032, 9000003, "O", true), op(90000033, 9000003, "L", true),
    op(90000041, 9000004, "A", true), op(90000042, 9000004, "E", false),
  ]);

  const [turma] = await d.insert(s.classes).values({ teacherUserId: DONO, nome: "E2E alunos" }).returning();
  const alunos = {} as Record<Aluno, { id: number; codigo: string }>;
  for (const nome of ALUNOS) {
    const codigo = gerarCodigo();
    const [a] = await d
      .insert(s.classStudents)
      .values({ classId: turma.id, nomeInterno: nome, apelido: `Gato E2E ${nome}`, animal: "gato", codigoHash: hashCodigo(codigo), codigoCifrado: cifrarCodigo(codigo) })
      .returning();
    alunos[nome] = { id: a.id, codigo };
  }
  return { turmaAlheia: turma.id, alunos };
}
