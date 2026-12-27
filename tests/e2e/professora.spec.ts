import { clerk } from "@clerk/testing/playwright";
import { createClerkClient } from "@clerk/nextjs/server";
import { expect, test } from "@playwright/test";
import { teachers } from "../../db/schema";
import { dados } from "./apoio";
import { db } from "./banco";

const email = process.env.E2E_PROFESSOR_EMAIL;

test.describe("área da professora", () => {
  test.skip(!email, "Defina E2E_PROFESSOR_EMAIL (conta já criada no Clerk de desenvolvimento).");

  test.beforeAll(async () => {
    const api = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    const { data } = await api.users.getUserList({ emailAddress: [email!] });
    if (!data[0]) throw new Error(`Crie antes a conta ${email} no site.`);
    await db().insert(teachers).values({ userId: data[0].id, nome: "Professora E2E" }).onConflictDoNothing();
  });

  test("turma, aluno, painel, cartões e turma de outra professora", async ({ page }) => {
    await page.goto("/");
    await clerk.signIn({ page, emailAddress: email! });
    await page.goto("/professor");

    await page.getByLabel("Nome da turma").fill("E2E turma nova");
    await page.getByRole("button", { name: "Criar turma" }).click();
    await page.waitForURL(/\/professor\/turma\/\d+$/);
    const url = page.url();
    const turma = url.split("/").pop();

    await page.getByLabel("Nomes dos alunos").fill("Ana");
    await page.getByRole("button", { name: "Adicionar 1 aluno(s)" }).click();
    await expect(page.getByText("Alunos (1)")).toBeVisible();

    await page.goto(`${url}/painel`);
    await expect(page.getByRole("heading", { name: "Progresso da turma" })).toBeVisible();
    await page.goto(`/cartoes/${turma}`);
    await expect(page.getByText(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/)).toBeVisible();

    for (const rota of [`/professor/turma/${dados().turmaAlheia}`, `/professor/turma/${dados().turmaAlheia}/painel`, `/cartoes/${dados().turmaAlheia}`]) {
      await page.goto(rota);
      await expect(page).toHaveURL(/\/professor$/);
    }
  });
});
