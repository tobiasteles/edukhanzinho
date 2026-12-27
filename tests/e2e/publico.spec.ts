import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import { studentSessions } from "../../db/schema";
import { dados, digitar, entrar } from "./apoio";
import { db } from "./banco";

test("home carrega sem erros no console", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => m.type() === "error" && erros.push(`${m.text()} ${m.location().url}`));
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Jogar" })).toBeVisible();
  expect(erros).toEqual([]);
});

test("código inválido mostra aviso e não entra", async ({ page }) => {
  await page.goto("/entrar");
  await digitar(page, "ZZZZ9999");
  await expect(page.getByText("Esse código não está certo", { exact: false })).toBeVisible();
  await expect(page).toHaveURL(/\/entrar$/);
});

test("login, sessão ao recarregar e sair", async ({ page }) => {
  await entrar(page, "login");
  await page.reload();
  await expect(page).toHaveURL(/\/courses$/);
  await page.getByRole("button", { name: "Sair" }).filter({ visible: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Sair" }).click();
  await expect(page.getByRole("link", { name: "Jogar" })).toBeVisible();
  await page.goto("/learn");
  await expect(page).not.toHaveURL(/\/learn/);
});

test("sessão vencida volta para o código (sem beco sem saída)", async ({ page }) => {
  await entrar(page, "login");
  await db().delete(studentSessions).where(eq(studentSessions.studentId, dados().alunos.login.id));
  await page.goto("/learn");
  await expect(page).toHaveURL(/\/entrar$/);
});

for (const quem of ["visitante", "aluno"] as const) {
  test(`${quem} não acessa admin, professor, cartões nem a API`, async ({ page }) => {
    if (quem === "aluno") await entrar(page, "login");

    for (const rota of ["courses", "units", "lessons", "challenges", "challengeOptions"]) {
      for (const resposta of [
        await page.request.get(`/api/${rota}`, { maxRedirects: 0 }),
        await page.request.post(`/api/${rota}`, { data: {}, maxRedirects: 0 }),
        await page.request.delete(`/api/${rota}/1`, { maxRedirects: 0 }),
      ]) {
        expect([307, 401, 403, 404]).toContain(resposta.status());
      }
    }

    await page.goto("/admin");
    await expect(page.getByRole("menuitem")).toHaveCount(0);
    await page.goto(`/cartoes/${dados().turmaAlheia}`);
    await expect(page.getByRole("heading", { name: /Cartões da turma/ })).toHaveCount(0);
    await page.goto("/professor");
    await expect(page.getByRole("heading", { name: "Nova turma" })).toHaveCount(0);
  });
}

test("webhook do Stripe recusa pedido sem assinatura válida", async ({ request }) => {
  expect((await request.post("/api/webhooks/stripe", { data: {} })).status()).toBe(400);
  const falsa = await request.post("/api/webhooks/stripe", { data: {}, headers: { "stripe-signature": "t=1,v1=falsa" } });
  expect(falsa.status()).toBe(400);
});
