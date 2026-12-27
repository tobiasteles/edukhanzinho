"use client";

import { adicionarAlunos, criarTurma, excluirTurma, gerarCodigoAluno, removerAluno } from "@/actions/professor";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

const MAX_POR_VEZ = 30; // igual ao limite do servidor (actions/professor.ts)

const erro = (e: unknown) => toast.error(e instanceof Error ? e.message : "Ops! Algo deu errado. Tente de novo.");

// aceita lista colada: um nome por linha, separado por vírgula/ponto e vírgula, com ou sem numeração ("1. Ana", "- Bruno")
const separarNomes = (texto: string) =>
  Array.from(
    new Set(
      texto
        .split(/[\n;,]/)
        .map((n) => n.replace(/^\s*(?:\d+\s*[.)\-–:]|[-•*])\s*/, "").trim())
        .filter(Boolean)
    )
  );

export const NovaTurmaForm = () => {
  const [nome, setNome] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  const criar = () => {
    if (pending || !nome.trim()) return;
    start(async () => {
      await criarTurma(nome)
        .then((t) => router.push(`/professor/turma/${t.id}`))
        .catch(erro);
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && criar()}
        maxLength={60}
        aria-label="Nome da turma"
        placeholder="Nome da turma (ex.: 1º ano A)"
        className="h-12 min-w-[240px] flex-1 rounded-2xl border-2 border-edu-line bg-white px-4 font-ui text-edu-ink"
      />
      <Button variant="secondary" size="lg" disabled={pending || !nome.trim()} onClick={criar}>
        {pending ? "Criando…" : "Criar turma"}
      </Button>
    </div>
  );
};

export const AdicionarAlunosForm = ({ turmaId }: { turmaId: number }) => {
  const [texto, setTexto] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();

  const nomes = separarNomes(texto);
  const demais = nomes.length > MAX_POR_VEZ;

  return (
    <div className="flex flex-col gap-3">
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={6}
        aria-label="Nomes dos alunos"
        placeholder={`Um primeiro nome por linha (até ${MAX_POR_VEZ} por vez)\nAna\nBruno\nCarla`}
        className="w-full rounded-2xl border-2 border-edu-line bg-white p-4 font-ui text-edu-ink"
      />
      <p className="font-ui text-sm text-edu-ink/70">
        Use só o primeiro nome (sem sobrenome nem dados pessoais). Pode colar uma lista inteira. Cada aluno recebe um código de acesso e um
        apelido de bichinho: as crianças veem só o apelido.
      </p>
      {demais && (
        <p className="font-ui text-sm font-semibold text-edu-coral-edge">
          Você colou {nomes.length} nomes. Adicione até {MAX_POR_VEZ} por vez e depois cole o resto.
        </p>
      )}
      <Button
        variant="secondary"
        size="lg"
        disabled={pending || nomes.length === 0 || demais}
        onClick={() =>
          start(async () => {
            await adicionarAlunos(turmaId, nomes)
              .then((r) => {
                toast.success(`${r.adicionados} aluno(s) adicionado(s)!`);
                r.falhas.forEach((f) => toast.error(`${f.nome}: não foi possível criar (${f.erro})`));
                setTexto("");
                router.refresh();
              })
              .catch(erro);
          })
        }
      >
        {pending ? "Criando contas…" : nomes.length > 0 ? `Adicionar ${nomes.length} aluno(s)` : "Adicionar alunos"}
      </Button>
    </div>
  );
};

const copiar = async (codigo: string) => {
  try {
    await navigator.clipboard.writeText(codigo);
    toast.success("Código copiado!");
  } catch {
    // em endereços sem https (ex.: http://192.168...) o navegador bloqueia a cópia
    toast.error("Não deu para copiar aqui. Selecione o código e copie com Ctrl+C.");
  }
};

export const CodigoAluno = ({ alunoId, codigo }: { alunoId: number; codigo: string | null }) => {
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <code className="rounded-xl bg-edu-cream px-3 py-1 font-mono text-lg tracking-widest text-edu-ink">{codigo ?? "sem código"}</code>
      {codigo && (
        <Button size="sm" variant="primaryOutline" onClick={() => copiar(codigo)}>
          Copiar
        </Button>
      )}
      <Button
        size="sm"
        variant="default"
        disabled={pending}
        onClick={() => {
          if (codigo && !window.confirm("Gerar um código novo? O código antigo deixa de funcionar e o aluno precisa do cartão novo.")) return;
          start(async () => {
            await gerarCodigoAluno(alunoId)
              .then(() => router.refresh())
              .catch(erro);
          });
        }}
      >
        {codigo ? "Novo código" : "Gerar código"}
      </Button>
    </div>
  );
};

export const BotaoRemover = ({ alunoId }: { alunoId: number }) => {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="dangerOutline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Remover este aluno? A conta e todo o progresso dele serão apagados.")) return;
        start(async () => {
          await removerAluno(alunoId)
            .then(() => router.refresh())
            .catch(erro);
        });
      }}
    >
      Remover
    </Button>
  );
};

export const BotaoExcluirTurma = ({ turmaId }: { turmaId: number }) => {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="dangerOutline"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Excluir esta turma, as contas e o progresso de todos os alunos? Isso não pode ser desfeito.")) return;
        start(async () => {
          await excluirTurma(turmaId)
            .then(() => router.push("/professor"))
            .catch(erro);
        });
      }}
    >
      Excluir turma
    </Button>
  );
};

export const BotaoImprimir = () => (
  <Button variant="secondary" size="lg" onClick={() => window.print()}>
    <Printer className="size-6" aria-hidden />
    Imprimir cartões
  </Button>
);
