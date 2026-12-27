import { clerkSetup } from "@clerk/testing/playwright";
import { writeFileSync } from "node:fs";
import { semear } from "./banco";

export default async function globalSetup() {
  if (process.env.E2E_BANCO_DE_TESTE !== "sim") {
    throw new Error("Defina E2E_BANCO_DE_TESTE=sim no .env.local, e só com um banco DE TESTE (os testes criam e apagam dados).");
  }
  await clerkSetup();
  writeFileSync("tests/e2e/.dados.json", JSON.stringify(await semear()));
}
