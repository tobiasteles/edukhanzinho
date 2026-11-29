import { BotaoImprimir } from "@/app/(main)/professor/forms";
import { Avatar } from "@/components/avatar/avatar";
import { decifrarCodigo, formatarCodigo } from "@/lib/codigo";
import { getTeacher, getTurma } from "@/lib/professor";
import { redirect } from "next/navigation";

const codigoDe = (cifrado: string | null) => {
  if (!cifrado) return null;
  try {
    return formatarCodigo(decifrarCodigo(cifrado));
  } catch {
    return null;
  }
};

// Página sem menu, própria para imprimir. Trate os cartões como senhas: entregue cada um só ao aluno.
const CartoesPage = async ({ params }: { params: Promise<{ turmaId: string }> }) => {
  const teacher = await getTeacher();
  const id = Number((await params).turmaId);

  if (!teacher || !Number.isInteger(id)) redirect("/professor");

  const dados = await getTurma(teacher.userId, id);
  if (!dados) redirect("/professor");

  const site = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 font-ui">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-xl font-semibold text-edu-ink">Cartões da turma {dados.turma.nome}</h1>
          <p className="text-sm text-edu-ink/70">Cada cartão é uma senha: entregue só ao aluno e guarde os que sobrarem.</p>
        </div>
        <BotaoImprimir />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {dados.alunos.map((a) => {
          const codigo = codigoDe(a.codigoCifrado);
          return (
            <div key={a.id} className="break-inside-avoid rounded-3xl border-2 border-dashed border-edu-ink/40 p-4 text-center">
              <Avatar look={{ animal: a.animal }} size={72} className="mx-auto" />
              <p className="text-lg font-semibold text-edu-ink">{a.nomeInterno}</p>
              <p className="text-sm text-edu-ink/70">{a.apelido}</p>
              <p className="mt-2 text-xs text-edu-ink/70">Entre em {site ? `${site}/entrar` : "Edukhanzinho › Entrar com o código"}</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-widest text-edu-ink">{codigo ?? "—"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CartoesPage;
