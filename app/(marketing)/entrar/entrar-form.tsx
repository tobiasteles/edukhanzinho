"use client";

import { entrarComCodigo } from "@/actions/aluno-login";
import { Pulsar } from "@/components/pulsar";
import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui/button";
import { celebrateFinish } from "@/lib/confetti";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Delete, LogIn, PartyPopper } from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";

const TAMANHO = 8;
// Mesmo alfabeto de lib/codigo.ts (sem I, L, O, 0 e 1). Copiado aqui porque aquele arquivo só roda no servidor.
const LETRAS = "ABCDEFGHJKMNPQRSTUVWXYZ".split("");
const NUMEROS = "23456789".split("");
const PERMITIDOS = new Set([...LETRAS, ...NUMEROS]);

const limpar = (v: string) =>
  v
    .toUpperCase()
    .split("")
    .filter((c) => PERMITIDOS.has(c))
    .slice(0, TAMANHO)
    .join("");

const Tecla = ({ c, onTocar, numero }: { c: string; onTocar: (c: string) => void; numero?: boolean }) => (
  <button
    type="button"
    onClick={() => onTocar(c)}
    aria-label={numero ? `Número ${c}` : `Letra ${c}`}
    className={cn(
      "h-14 rounded-2xl border-2 border-b-[5px] font-read text-2xl font-bold text-edu-ink outline-none transition-colors sm:h-16 sm:text-3xl",
      "active:translate-y-[3px] active:border-b-2 focus-visible:ring-4 focus-visible:ring-edu-blue/40",
      numero
        ? "border-edu-sky-edge bg-edu-sky-soft hover:bg-edu-sky/30"
        : "border-edu-line bg-white hover:bg-edu-blue-soft"
    )}
  >
    {c}
  </button>
);

// Aparece depois de 2 erros seguidos: mostra onde fica o código no cartão, sem bronca.
const DicaCartao = () => (
  <div className="w-full rounded-3xl border-2 border-edu-sun bg-edu-sun/15 p-4">
    <Pulsar className="mx-auto w-full max-w-[260px]">
      <div className="rounded-2xl border-2 border-dashed border-edu-ink/40 bg-white p-3 text-center">
        <p className="text-sm font-semibold text-edu-ink/60">MEU CARTÃO</p>
        <p className="mt-1 rounded-xl border-2 border-edu-sun bg-edu-sun/30 py-1 font-read text-2xl font-bold tracking-widest text-edu-ink">
          ABCD-EFGH
        </p>
      </div>
    </Pulsar>
    <div className="mt-3 flex items-center gap-3">
      <p className="flex-1 text-left font-ui text-lg font-semibold text-edu-ink">
        Olhe o cartão com calma. Toque uma letra de cada vez, na ordem. Não deu? Chame o professor.
      </p>
      <SpeakButton
        size="lg"
        text="Vamos olhar o cartão com calma. O código tem 8 letras ou números. Toque uma letra de cada vez, na ordem do cartão. Se não der, chame o professor."
      />
    </div>
  </div>
);

export const EntrarForm = () => {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [ok, setOk] = useState(false);
  const [falhas, setFalhas] = useState(0);
  const ocupado = useRef(false); // evita enviar duas vezes (clique + Enter)

  const digitar = useCallback((c: string) => {
    if (ocupado.current) return;
    setErro(null);
    setCodigo((atual) => (atual.length < TAMANHO ? atual + c : atual));
    speak(c); // a criança ouve a letra que tocou
  }, []);

  const apagar = useCallback(() => {
    if (ocupado.current) return;
    setErro(null);
    setCodigo((atual) => atual.slice(0, -1));
  }, []);

  const entrar = useCallback(async () => {
    if (ocupado.current || codigo.length < TAMANHO) return;
    ocupado.current = true;
    setErro(null);
    setCarregando(true);
    try {
      const r = await entrarComCodigo(codigo);
      if (!r.ok) {
        setErro(r.erro);
        setFalhas((n) => n + 1);
        setCarregando(false);
        ocupado.current = false;
        speak(r.erro);
        return;
      }
      setOk(true);
      celebrateFinish();
      speak("Muito bem! Vamos brincar!");
      setTimeout(() => {
        window.location.href = "/courses"; // recarrega a página inteira já com a sessão aberta
      }, 1400);
    } catch {
      const msg = "Não deu certo agora. Chame o professor para ajudar.";
      setErro(msg);
      setCarregando(false);
      ocupado.current = false;
      speak(msg);
    }
  }, [codigo]);

  // Quem tem teclado de verdade também pode digitar ou colar o código.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const emBotao = (e.target as HTMLElement | null)?.tagName === "BUTTON";
      if (e.key === "Backspace") return apagar();
      if (e.key === "Enter") return emBotao ? undefined : void entrar();
      const c = e.key.toUpperCase();
      if (c.length === 1 && PERMITIDOS.has(c)) digitar(c);
    };
    const aoColar = (e: ClipboardEvent) => {
      const texto = limpar(e.clipboardData?.getData("text") ?? "");
      if (texto) {
        setErro(null);
        setCodigo(texto);
      }
    };
    window.addEventListener("keydown", aoTeclar);
    window.addEventListener("paste", aoColar);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      window.removeEventListener("paste", aoColar);
    };
  }, [apagar, entrar, digitar]);

  const pronto = codigo.length === TAMANHO;

  return (
    <div className="flex w-full flex-col items-center gap-y-4">
      {/* Caixinhas do código */}
      <div className="flex w-full items-center gap-2">
        <div role="group" aria-label="Código digitado" className="flex flex-1 items-center gap-1.5">
          {Array.from({ length: TAMANHO }).map((_, i) => (
            <Fragment key={i}>
              {i === 4 && <span className="w-3 text-center text-3xl font-bold text-edu-ink/40">-</span>}
              <div
                className={cn(
                  "flex h-14 min-w-0 flex-1 items-center justify-center rounded-xl border-2 border-b-4 bg-white font-read text-2xl font-bold text-edu-ink sm:h-16 sm:text-3xl",
                  codigo[i] ? "border-edu-blue" : i === codigo.length && !ok ? "animate-pulse border-edu-sun" : "border-edu-line"
                )}
              >
                {codigo[i] ?? ""}
              </div>
            </Fragment>
          ))}
        </div>
        <SpeakButton text={codigo.split("").join(". ")} />
      </div>

      {erro && (
        <div role="alert" className="flex w-full items-center gap-3 rounded-2xl border-2 border-edu-coral bg-edu-coral-soft p-3 text-left">
          <span className="text-3xl" aria-hidden>
            🤔
          </span>
          <p className="flex-1 font-ui text-lg font-semibold text-edu-coral-edge">{erro}</p>
          <SpeakButton text={erro} />
        </div>
      )}

      {ok && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-edu-green bg-edu-green-soft p-3 font-ui text-xl font-semibold text-edu-green-edge"
        >
          <PartyPopper className="size-8" aria-hidden />
          Oba! Vamos brincar!
        </motion.div>
      )}

      {falhas >= 2 && !ok && <DicaCartao />}

      {/* Ações: apagar e entrar */}
      <div className="flex w-full gap-3">
        <Button
          type="button"
          size="xl"
          variant="dangerOutline"
          className="w-[38%] px-3"
          aria-label="Apagar a última letra"
          disabled={codigo.length === 0 || carregando || ok}
          onClick={apagar}
        >
          <Delete className="size-8" aria-hidden />
          Apagar
        </Button>
        <Pulsar ativo={pronto && !carregando && !ok} className="flex-1">
          <Button
            type="button"
            size="xl"
            variant="secondary"
            className="w-full px-3"
            disabled={!pronto || carregando || ok}
            onClick={entrar}
          >
            <LogIn className="size-8" aria-hidden />
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
        </Pulsar>
      </div>

      {/* Teclado na tela: só as letras e números que existem nos cartões */}
      <div className="flex w-full flex-col gap-3" aria-label="Teclado com letras e números">
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
          {LETRAS.map((c) => (
            <Tecla key={c} c={c} onTocar={digitar} />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {NUMEROS.map((c) => (
            <Tecla key={c} c={c} onTocar={digitar} numero />
          ))}
        </div>
      </div>
    </div>
  );
};
