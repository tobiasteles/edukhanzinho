import { BotaoImprimir } from "@/app/(main)/professor/forms";
import { Avatar } from "@/components/avatar/avatar";
import { decifrarCodigo, formatarCodigo } from "@/lib/codigo";
import { getTeacher, getTurma } from "@/lib/professor";
import { headers } from "next/headers";
import Link from "next/link";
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

  // endereço do site no cartão: usa o configurado; se não houver, o endereço em que a página foi aberta
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? (host ? `${proto}://${host}` : "")).replace(/\/$/, "");
  const endereco = base ? `${base.replace(/^https?:\/\//, "")}/entrar` : "Edukhanzinho › Jogar › Entrar";

  return (
    <div className="mx-auto max-w-4xl bg-white p-6 font-ui print:max-w-none print:p-0">
      <style>{"@page { size: A4; margin: 10mm; }"}</style>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <Link href={`/professor/turma/${dados.turma.id}`} className="text-sm text-edu-blue hover:underline">
            ← Voltar para a turma
          </Link>
          <h1 className="text-xl font-semibold text-edu-ink">Cartões da turma {dados.turma.nome}</h1>
          <p className="text-sm text-edu-ink/70">
            Cada cartão é uma senha: entregue só ao aluno e guarde os que sobrarem. Para baixar em arquivo, escolha &quot;Salvar como PDF&quot; na
            janela de impressão.
          </p>
        </div>
        <BotaoImprimir />
      </div>
      <div className="grid grid-cols-2 gap-4 print:gap-3">
        {dados.alunos.map((a) => {
          const codigo = codigoDe(a.codigoCifrado);
          return (
            <div key={a.id} className="break-inside-avoid rounded-3xl border-2 border-dashed border-edu-ink/40 p-4 text-center">
              <Avatar look={{ animal: a.animal }} size={72} className="mx-auto" />
              <p className="text-lg font-semibold text-edu-ink">{a.nomeInterno}</p>
              <p className="text-sm text-edu-ink/70">{a.apelido}</p>
              <p className="mt-2 text-sm text-edu-ink/70">
                Abra <strong>{endereco}</strong> e toque nas letras:
              </p>
              {/* mesma fonte do teclado na tela: a criança compara as letras formas por forma */}
              <p className="mt-1 font-read text-4xl font-bold tracking-[0.15em] text-edu-ink">{codigo ?? "—"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CartoesPage;
