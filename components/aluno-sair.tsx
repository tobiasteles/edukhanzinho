"use client";

import { sairAluno } from "@/actions/aluno-login";
import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LogOut } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useTransition } from "react";

const FALA = "Quer sair? Para voltar, você vai precisar do seu cartão com o código.";

// Botão "Sair" só para alunos (o cookie aluno_ativo apenas avisa a tela; a credencial é outra e fica escondida).
// Pede confirmação: sair sem querer obrigaria a criança a digitar o código de novo.
export const AlunoSair = () => {
  const [ativo, setAtivo] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    setAtivo(document.cookie.split("; ").some((c) => c.startsWith("aluno_ativo=")));
  }, []);

  if (!ativo) return null;

  return (
    <>
      <Button variant="dangerOutline" onClick={() => setAberto(true)}>
        <LogOut className="size-5" aria-hidden />
        Sair
      </Button>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogContent className="max-w-md bg-edu-blue">
          <DialogHeader>
            <div className="mb-3 flex w-full items-center justify-center gap-4">
              <Image src="/sad.png" alt="" height={80} width={80} />
              <SpeakButton size="lg" text={FALA} />
            </div>
            <DialogTitle className="text-center text-2xl font-bold text-edu-sun">Quer sair?</DialogTitle>
            <DialogDescription className="text-center text-lg text-white/90">
              Para voltar, você vai precisar do seu cartão.
            </DialogDescription>
          </DialogHeader>
          <div className="flex w-full flex-col gap-y-4">
            <Button size="xl" variant="secondary" className="w-full" onClick={() => setAberto(false)}>
              Ficar
            </Button>
            <Button
              size="xl"
              variant="danger"
              className="w-full"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await sairAluno().then(() => {
                    window.location.href = "/";
                  });
                })
              }
            >
              Sair
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
