import { rmSync } from "node:fs";
import { limpar } from "./banco";

export default async function globalTeardown() {
  await limpar();
  rmSync("tests/e2e/.dados.json", { force: true });
}
