import { expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Aluno } from "./banco";

export const dados = () =>
  JSON.parse(readFileSync("tests/e2e/.dados.json", "utf8")) as { turmaAlheia: number; alunos: Record<Aluno, { id: number; codigo: string }> };

export async function digitar(page: Page, codigo: string) {
  // o alto-falante só aparece depois que a página "acorda" (hidratação); antes disso os toques se perdem
  await expect(page.getByRole("button", { name: "Ouvir em voz alta" }).first()).toBeVisible();
  for (const c of codigo) {
    await page.getByRole("button", { name: `${/\d/.test(c) ? "Número" : "Letra"} ${c}`, exact: true }).click();
  }
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function entrar(page: Page, aluno: Aluno) {
  await page.goto("/entrar");
  await digitar(page, dados().alunos[aluno].codigo);
  await page.waitForURL("**/courses");
}

export async function escolherCurso(page: Page, nome = "E2E Curso A") {
  await page.goto("/courses");
  await page.getByRole("button", { name: `Escolher ${nome}` }).click();
  await page.waitForURL("**/learn");
}

export const botao = (page: Page, nome: string) => page.getByRole("button", { name: nome, exact: true });

export const opcao = (page: Page, texto: string) =>
  page.locator('[role="button"][aria-pressed]').filter({ has: page.getByText(texto, { exact: true }) });

export async function semBecoSemSaida(page: Page) {
  await expect(page.locator("body")).not.toContainText("Application error");
}
