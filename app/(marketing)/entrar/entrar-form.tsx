"use client";

import { entrarComCodigo } from "@/actions/aluno-login";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const formatar = (v: string) => {
  const c = v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
};

export const EntrarForm = () => {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    if (carregando) return;
    setErro(null);
    setCarregando(true);
    try {
      const r = await entrarComCodigo(codigo);
      if (!r.ok) {
        setErro(r.erro);
        setCarregando(false);
        return;
      }
      window.location.href = "/courses"; // recarrega a página inteira já com a sessão aberta
    } catch {
      setErro("Não foi possível entrar. Peça ajuda ao professor.");
      setCarregando(false);
    }
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-y-4">
      <input
        value={codigo}
        onChange={(e) => setCodigo(formatar(e.target.value))}
        onKeyDown={(e) => e.key === "Enter" && entrar()}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        placeholder="ABCD-EFGH"
        aria-label="Código do cartão"
        className="h-16 w-full rounded-2xl border-2 border-b-[6px] border-edu-line bg-white text-center font-mono text-3xl uppercase tracking-widest text-edu-ink outline-none focus:border-edu-blue"
      />
      {erro && <p className="text-center font-ui text-edu-coral-edge">{erro}</p>}
      <Button size="lg" variant="secondary" className="w-full" disabled={carregando || codigo.length < 9} onClick={entrar}>
        Entrar
      </Button>
    </div>
  );
};
