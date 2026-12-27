import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import { challengeProgress, userProgress, wrongAnswers } from "../../db/schema";
import { botao, dados, entrar, escolherCurso, opcao, semBecoSemSaida } from "./apoio";
import { db } from "./banco";

const uid = (nome: "licao") => `aluno_${dados().alunos[nome].id}`;

test("trilha: trocar de curso, unidades e continuar", async ({ page }) => {
  await entrar(page, "trilha");
  await escolherCurso(page, "E2E Curso B");
  await escolherCurso(page, "E2E Curso A");
  await expect(page.getByText("Unidade E2E").first()).toBeVisible();
  await page.getByRole("link", { name: "Continuar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Toque na letra B" })).toBeVisible();
  await page.getByRole("button", { name: "Sair da lição" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Continuar aprendendo" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("lição completa: erro, acerto, montar palavra, forca, resultado e revisão", async ({ page }) => {
  await entrar(page, "licao");
  await escolherCurso(page);
  await page.goto("/lesson");

  await opcao(page, "D").click();
  await botao(page, "Verificar").click();
  await expect(page.getByText("Quase! Tente de novo.")).toBeVisible();
  await botao(page, "Tentar de novo").click();
  await opcao(page, "B").click();
  await botao(page, "Verificar").click();
  await expect(page.getByText("Muito bem!")).toBeVisible();
  await botao(page, "Próximo").click();

  await botao(page, "BO").last().click();
  await botao(page, "LA").last().click();
  await botao(page, "Verificar").dblclick(); // clique duplo não pode somar pontos duas vezes
  await botao(page, "Próximo").click();

  for (const letra of ["S", "O", "L"]) await botao(page, letra).click();
  await botao(page, "Próximo").click();
  await expect(page.getByRole("heading", { name: /Lição concluída/ })).toBeVisible();

  const [progresso] = await db().select().from(userProgress).where(eq(userProgress.userId, uid("licao")));
  expect(progresso.points).toBe(300);
  expect(progresso.hearts).toBe(5);
  expect(await db().select().from(challengeProgress).where(eq(challengeProgress.userId, uid("licao")))).toHaveLength(3);
  expect((await db().select().from(wrongAnswers).where(eq(wrongAnswers.userId, uid("licao")))).length).toBe(1);

  await page.goto("/lesson/revisao");
  await expect(botao(page, "Verificar").or(page.getByText("Descubra a palavra"))).toBeVisible();
});

test("dois erros mostram a resposta; botão de ouvir fala em voz alta", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { falas: string[] };
    w.falas = [];
    window.speechSynthesis.speak = (u) => void w.falas.push(u.text);
  });
  await entrar(page, "jogos");
  await escolherCurso(page);
  await page.goto("/lesson/900000");
  await page.getByRole("button", { name: "Ouvir em voz alta" }).first().click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { falas: string[] }).falas.join("|"))).toContain("Toque na letra B");

  for (const texto of ["D", "P"]) {
    await opcao(page, texto).click();
    await botao(page, "Verificar").click();
    if (texto === "D") await botao(page, "Tentar de novo").click();
  }
  await expect(page.getByText("Veja a resposta certa em verde!")).toBeVisible();
  await expect(botao(page, "Próximo")).toBeEnabled();
});

test("missões, álbum, personagem; loja e classificação redirecionam", async ({ page }) => {
  await entrar(page, "jogos");
  await escolherCurso(page);

  await page.goto("/quests");
  await expect(page.getByRole("heading", { name: "Missões" })).toBeVisible();
  await page.goto("/album");
  await expect(page.getByRole("heading", { name: "Meu álbum" })).toBeVisible();

  await page.goto("/personagem");
  await botao(page, "Leão").click();
  await botao(page, "Salvar").click();
  await expect(botao(page, "Salvo!")).toBeVisible();
  await page.reload();
  await expect(botao(page, "Leão")).toHaveAttribute("aria-pressed", "true");

  await page.goto("/shop");
  await expect(page).toHaveURL(/\/learn$/);
  await page.goto("/leaderboard");
  await expect(page).toHaveURL(/\/quests$/);
  await semBecoSemSaida(page);
});

test.skip("comprar corações na loja: recurso removido do app (/shop redireciona)", () => {});
