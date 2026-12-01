// Descobre QUAL habilidade uma atividade treina (letra B, sílaba CA, palavra gato...), para o painel do professor.
// Funciona pelo texto padrão das perguntas do gerador (scripts/gerador_atividades.py).
type Op = { id: number; text: string; correct: boolean; imageSrc: string | null };

const palavraDaFigura = (ops: Op[]) => {
  const o = ops.filter((x) => x.correct && x.imageSrc).sort((a, b) => a.id - b.id)[0];
  return o?.imageSrc?.match(/^\/imageSrc\/([a-z0-9]+)\.png$/)?.[1] ?? null;
};

export const habilidadeDe = (type: string, question: string, ops: Op[]) => {
  const certas = ops.filter((o) => o.correct).sort((a, b) => a.id - b.id);
  const q = question.trim();

  if (type === "BUILD" || type === "HANGMAN") return `palavra:${certas.map((o) => o.text).join("").toLowerCase()}`;
  if (/^(Toque na letra|Com qual letra|Que letra falta)/.test(q)) return `letra:${(certas[0]?.text ?? "").toUpperCase()}`;
  if (/^(Que sílaba completa|Qual é a primeira sílaba)/.test(q)) return `silaba:${certas[0]?.text ?? ""}`;
  if (/^Quantas/.test(q)) return "contagem";
  if (/^(Toque no desenho da frase|Complete a frase)/.test(q)) return "frase";

  const palavra = palavraDaFigura(ops);
  return palavra ? `palavra:${palavra}` : "outros";
};

export const rotuloHabilidade = (h: string) => {
  const [tipo, chave = ""] = h.split(":");
  const maiuscula = chave.charAt(0).toUpperCase() + chave.slice(1);
  switch (tipo) {
    case "letra":
      return `Letra ${chave}`;
    case "silaba":
      return `Sílaba ${chave}`;
    case "palavra":
      return `Palavra ${maiuscula}`;
    case "contagem":
      return "Contar sílabas e letras";
    case "frase":
      return "Frases";
    default:
      return "Outras atividades";
  }
};
