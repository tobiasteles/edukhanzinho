"use client";

import { sairAluno } from "@/actions/aluno-login";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useTransition } from "react";

// Botão "Sair" só para alunos (o cookie aluno_ativo apenas avisa a tela; a credencial é outra e fica escondida).
export const AlunoSair = () => {
  const [ativo, setAtivo] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    setAtivo(document.cookie.split("; ").some((c) => c.startsWith("aluno_ativo=")));
  }, []);

  if (!ativo) return null;

  return (
    <Button
      variant="dangerOutline"
      disabled={pending}
      onClick={() =>
        start(() => {
          sairAluno().then(() => {
            window.location.href = "/";
          });
        })
      }
    >
      Sair
    </Button>
  );
};
