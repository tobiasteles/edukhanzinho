// Itens do menu do aluno (usado no menu lateral do computador e na barra de baixo do celular).
// "fala" é o que a voz lê ao tocar no alto-falante do item.
export const NAV_ITENS = [
  { label: "Aprender", curto: "Aprender", href: "/learn", iconSrc: "/learn.png", fala: "Aprender. Voltar para a trilha de lições." },
  { label: "Revisão", curto: "Revisão", href: "/lesson/revisao", iconSrc: "/brain.png", fala: "Revisão. Treinar o que você mais errou." },
  { label: "Álbum", curto: "Álbum", href: "/album", iconSrc: "/imageSrc/leao.png", fala: "Álbum. Suas figurinhas." },
  { label: "Meu bichinho", curto: "Bichinho", href: "/personagem", iconSrc: "/face.png", fala: "Meu bichinho. Vista o seu personagem." },
  { label: "Missões", curto: "Missões", href: "/quests", iconSrc: "/quest.png", fala: "Missões. Veja os seus desafios." },
] as const;
