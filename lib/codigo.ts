// Códigos de acesso dos alunos (só servidor).
// - o código é mostrado ao professor (por isso fica CIFRADO, AES-256-GCM);
// - para conferir o código na hora de entrar usa-se só um HASH (HMAC-SHA256): não dá para voltar ao código.
// Precisa de CODIGO_SEGREDO no .env (texto longo e secreto, mínimo 24 caracteres).
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, randomInt } from "node:crypto";

const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sem I, L, O, 0 e 1 (confundem as crianças)

const segredo = () => {
  const s = process.env.CODIGO_SEGREDO;
  if (!s || s.length < 24) throw new Error("Falta CODIGO_SEGREDO no .env (texto secreto com pelo menos 24 caracteres).");
  return s;
};
const chaveAes = () => createHash("sha256").update("aes:" + segredo()).digest();
const chaveHmac = () => createHash("sha256").update("hmac:" + segredo()).digest();

export const gerarCodigo = () => {
  let codigo = "";
  for (let i = 0; i < 8; i++) codigo += ALFABETO[randomInt(ALFABETO.length)];
  return codigo;
};

export const normalizarCodigo = (texto: string) => texto.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const formatarCodigo = (codigo: string) => `${codigo.slice(0, 4)}-${codigo.slice(4)}`;
export const hashCodigo = (codigo: string) => createHmac("sha256", chaveHmac()).update(normalizarCodigo(codigo)).digest("hex");

export const cifrarCodigo = (codigo: string) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", chaveAes(), iv);
  const dados = Buffer.concat([cipher.update(codigo, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), dados].map((b) => b.toString("base64url")).join(".");
};

export const decifrarCodigo = (cifrado: string) => {
  const [iv, tag, dados] = cifrado.split(".").map((p) => Buffer.from(p, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", chaveAes(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(dados), decipher.final()]).toString("utf8");
};
