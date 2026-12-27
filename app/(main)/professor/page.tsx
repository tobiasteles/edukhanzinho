import { Button } from "@/components/ui/button";
import { getTeacher, getTurmas } from "@/lib/professor";
import Link from "next/link";
import { NovaTurmaForm } from "./forms";

const PASSOS = [
  "Crie uma turma (ex.: 1º ano A).",
  "Escreva o primeiro nome de cada aluno. O sistema cria o código e o apelido de bichinho.",
  "Imprima os cartões e entregue um para cada criança.",
  "Volte aqui para acompanhar o progresso e o que a turma mais erra.",
];

const ProfessorPage = async () => {
  const teacher = await getTeacher();

  if (!teacher) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-y-4 px-6 py-10 text-center font-ui">
        <h1 className="text-2xl font-semibold text-edu-ink">Área do professor</h1>
        <p className="text-edu-ink/70">
          Esta área é só para professores cadastrados. Entre com a sua conta na tela inicial. Se já entrou e esta mensagem continua,
          peça ao responsável pelo Edukhanzinho na sua escola para liberar o seu acesso.
        </p>
        <Button variant="primaryOutline" size="lg" asChild>
          <Link href="/">Ir para a tela inicial</Link>
        </Button>
      </div>
    );
  }

  const turmas = await getTurmas(teacher.userId);

  return (
    <div className="relative z-10 mx-auto flex max-w-3xl flex-col gap-y-6 px-6 pb-10 font-ui">
      <h1 className="text-2xl font-semibold text-edu-ink">Olá, {teacher.nome}!</h1>

      {turmas.length === 0 && (
        <section className="rounded-3xl border-2 border-edu-sun bg-edu-sun/15 p-5">
          <h2 className="mb-2 text-lg font-semibold text-edu-ink">Primeiros passos</h2>
          <ol className="list-decimal space-y-1 pl-5 text-edu-ink/80">
            {PASSOS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-3xl border-2 border-b-[6px] border-edu-line bg-white p-5">
        <h2 className="text-lg font-semibold text-edu-ink">Nova turma</h2>
        <NovaTurmaForm />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-edu-ink">Minhas turmas</h2>
        {turmas.length === 0 && <p className="text-edu-ink/70">Você ainda não tem turmas. Crie a primeira acima.</p>}
        {turmas.map((t) => (
          <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-b-4 border-edu-line bg-white px-5 py-4">
            <div className="min-w-[160px] flex-1">
              <p className="text-lg font-semibold text-edu-ink">{t.nome}</p>
              <p className="text-sm text-edu-ink/70">{t.alunos} aluno(s)</p>
            </div>
            <Button variant="primaryOutline" asChild>
              <Link href={`/professor/turma/${t.id}`}>Alunos</Link>
            </Button>
            {t.alunos > 0 && (
              <>
                <Button variant="primaryOutline" asChild>
                  <Link href={`/professor/turma/${t.id}/painel`}>Progresso</Link>
                </Button>
                <Button variant="primaryOutline" asChild>
                  <Link href={`/cartoes/${t.id}`} target="_blank">
                    Cartões
                  </Link>
                </Button>
              </>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

export default ProfessorPage;
