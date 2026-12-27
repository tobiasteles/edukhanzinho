// Tipos de questão, com o nome em português e o que cada um faz (usado nos formulários e na tela inicial do cadastro).
export const TIPOS_DE_QUESTAO = [
  {
    id: "SELECT",
    name: "Múltipla escolha",
    ajuda: "A criança toca na alternativa certa (figura e/ou texto). Cadastre de 2 a 4 opções; só uma é a correta.",
  },
  {
    id: "ASSIST",
    name: "Assistida",
    ajuda: "Pergunta com opções só de texto. Cadastre de 2 a 4 opções; só uma é a correta.",
  },
  {
    id: "BUILD",
    name: "Montar a palavra",
    ajuda:
      "A criança monta a palavra tocando nas sílabas. Cada peça é uma opção: as CORRETAS formam a palavra, na ordem em que foram cadastradas; as outras são pegadinhas. A figura e o som vêm da primeira peça correta.",
  },
  {
    id: "HANGMAN",
    name: "Forca do balão",
    ajuda:
      "As opções CORRETAS são as letras da palavra (uma letra por opção), na ordem em que foram cadastradas. A figura e o som vêm da primeira letra.",
  },
];
