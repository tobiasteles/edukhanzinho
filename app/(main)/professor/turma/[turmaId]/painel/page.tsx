import { Avatar } from "@/components/avatar/avatar";
import { rotuloHabilidade } from "@/lib/habilidade";
import { getPainel, LIMITE_ERROS_SEMANA, type Situacao } from "@/lib/painel";
import { getTeacher } from "@/lib/professor";
import Link from "next/link";
import { redirect } from "next/navigation";

const SITUACAO: Record<Situacao, { texto: string; classe: string }> = {
  bem: { texto: "Indo bem", classe: "bg-edu-green-soft text-edu-green-edge" },
  dificuldade: { texto: "Com dificuldade", classe: "bg-edu-coral-soft text-edu-coral-edge" },
  parado: { texto: "Parado há dias", classe: "bg-edu-sun/25 text-edu-sun-ink" },
  "sem-atividade": { texto: "Ainda não começou", classe: "bg-edu-cream text-edu-ink/70" },
};

const quando = (d: Date | null) => {
  if (!d) return "—";
  const dias = Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);
  return dias <= 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`;
};

const PainelPage = async ({ params }: { params: Promise<{ turmaId: string }> }) => {
  const teacher = await getTeacher();
  const id = Number((await params).turmaId);

  if (!teacher || !Number.isInteger(id)) redirect("/professor");

  const painel = await getPainel(teacher.userId, id);
  if (!painel) redirect("/professor");

  const maior = Math.max(1, ...painel.dificeis.map((d) => d.n));
  // quem precisa de atenção aparece primeiro
  const ORDEM: Record<Situacao, number> = { dificuldade: 0, parado: 1, "sem-atividade": 2, bem: 3 };
  const linhas = [...painel.linhas].sort((a, b) => ORDEM[a.situacao] - ORDEM[b.situacao]);

  return (
    <div className="relative z-10 mx-auto flex max-w-4xl flex-col gap-y-6 px-6 pb-10 font-ui">
      <div>
        <Link href={`/professor/turma/${painel.turma.id}`} className="text-sm text-edu-blue hover:underline">
          ← {painel.turma.nome}
        </Link>
        <h1 className="text-2xl font-semibold text-edu-ink">Progresso da turma</h1>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Alunos", painel.resumo.alunos],
          ["Ativos na semana", painel.resumo.ativos],
          ["Atividades concluídas", painel.resumo.atividades],
          ["Precisam de atenção", painel.resumo.atencao],
        ].map(([rotulo, valor]) => (
          <div
            key={rotulo}
            className={`rounded-2xl border-2 border-b-4 p-4 text-center ${rotulo === "Precisam de atenção" && Number(valor) > 0 ? "border-edu-coral bg-edu-coral-soft" : "border-edu-line bg-white"}`}
          >
            <p className="text-3xl font-semibold text-edu-ink">{valor}</p>
            <p className="text-sm text-edu-ink/70">{rotulo}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border-2 border-b-[6px] border-edu-line bg-white p-5">
        <h2 className="mb-1 text-lg font-semibold text-edu-ink">O que a turma mais erra</h2>
        <p className="mb-3 text-sm text-edu-ink/70">Últimos 30 dias. Boa pista para revisar em sala.</p>
        {painel.dificeis.length === 0 && <p className="text-edu-ink/70">Ainda não há erros registrados. Eles aparecem quando os alunos fazem atividades.</p>}
        <div className="flex flex-col gap-2">
          {painel.dificeis.map((d) => (
            <div key={d.habilidade} className="flex items-center gap-3">
              <span className="w-28 shrink-0 font-semibold text-edu-ink sm:w-40">{rotuloHabilidade(d.habilidade)}</span>
              <div className="h-4 flex-1 rounded-full bg-edu-coral-soft">
                <div className="h-4 rounded-full bg-edu-coral" style={{ width: `${(d.n / maior) * 100}%` }} />
              </div>
              <span className="w-24 shrink-0 text-right text-xs text-edu-ink/70 sm:w-28 sm:text-sm">
                {d.n} erros · {d.alunos} aluno(s)
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-edu-ink">Alunos</h2>
        <p className="text-sm text-edu-ink/70">
          &quot;Com dificuldade&quot; = {LIMITE_ERROS_SEMANA} ou mais erros na última semana. &quot;Parado&quot; = sem atividade há mais de 7 dias.
        </p>
        {painel.linhas.length === 0 && <p className="text-edu-ink/70">Esta turma ainda não tem alunos.</p>}
        {linhas.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-b-4 border-edu-line bg-white px-4 py-3">
            <Avatar look={{ animal: l.animal }} size={44} />
            <div className="min-w-[150px] flex-1">
              <p className="font-semibold text-edu-ink">{l.nome}</p>
              <p className="text-sm text-edu-ink/70">
                {l.atividades} atividades · {l.figurinhas} figurinhas · {l.dominadas} dominadas · última: {quando(l.ultimaAtividade)}
              </p>
              {l.principais.length > 0 && (
                <p className="mt-1 text-sm text-edu-ink/70">
                  Mais erra: {l.principais.map((p) => `${rotuloHabilidade(p.habilidade)} (${p.n})`).join(", ")}
                </p>
              )}
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${SITUACAO[l.situacao].classe}`}>{SITUACAO[l.situacao].texto}</span>
          </div>
        ))}
      </section>
    </div>
  );
};

export default PainelPage;
