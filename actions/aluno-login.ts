"use server";

import db from "@/db/drizzle";
import { classStudents, loginFalhas, studentSessions } from "@/db/schema";
import { hashCodigo, normalizarCodigo } from "@/lib/codigo";
import { COOKIE_ATIVO, COOKIE_SESSAO, DURACAO_SESSAO_MS, hashToken } from "@/lib/sessao";
import { and, count, eq, gt, lt } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { createHash, randomBytes } from "node:crypto";

const JANELA_MIN = 10;
// Uma escola inteira costuma sair pelo MESMO IP: 8 erros somados travavam a turma toda. 30 em 10 min continua inofensivo (31^8 combinações).
const MAX_FALHAS = 30;

const ipHash = async () => {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "desconhecido").split(",")[0].trim();
  return createHash("sha256").update(ip).digest("hex");
};

// Confere o código e abre uma sessão própria (cookie httpOnly). Quem erra muito espera alguns minutos.
export const entrarComCodigo = async (codigo: string) => {
  const ip = await ipHash();
  const desde = new Date(Date.now() - JANELA_MIN * 60 * 1000);
  const [falhas] = await db
    .select({ n: count() })
    .from(loginFalhas)
    .where(and(eq(loginFalhas.ipHash, ip), gt(loginFalhas.createdAt, desde)));

  if ((falhas?.n ?? 0) >= MAX_FALHAS) {
    return { ok: false as const, erro: "Vamos esperar um pouquinho e tentar de novo. Se precisar, chame o professor." };
  }

  const registrarFalha = async () => {
    await db.insert(loginFalhas).values({ ipHash: ip });
    await db.delete(loginFalhas).where(lt(loginFalhas.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)));
    return { ok: false as const, erro: "Esse código não está certo. Confira o cartão e tente de novo." };
  };

  const normal = normalizarCodigo(codigo ?? "");
  if (normal.length !== 8) return registrarFalha();

  const [aluno] = await db.select().from(classStudents).where(eq(classStudents.codigoHash, hashCodigo(normal)));
  if (!aluno) return registrarFalha();

  const token = randomBytes(32).toString("base64url"); // só o hash fica no banco
  const expira = new Date(Date.now() + DURACAO_SESSAO_MS);

  await db.delete(studentSessions).where(and(eq(studentSessions.studentId, aluno.id), lt(studentSessions.expiresAt, new Date())));
  await db.insert(studentSessions).values({ studentId: aluno.id, tokenHash: hashToken(token), expiresAt: expira });

  const jar = await cookies();
  const base = { path: "/", sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", expires: expira };
  jar.set(COOKIE_SESSAO, token, { ...base, httpOnly: true });
  jar.set(COOKIE_ATIVO, "1", { ...base, httpOnly: false });

  return { ok: true as const };
};

export const sairAluno = async () => {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (token) await db.delete(studentSessions).where(eq(studentSessions.tokenHash, hashToken(token)));
  jar.delete(COOKIE_SESSAO);
  jar.delete(COOKIE_ATIVO);
  return { ok: true as const };
};
