import { Pulsar } from "@/components/pulsar";
import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  unitTitle?: string;
  lessonTitle?: string;
  points: number;
};

const Estrelas = ({ points }: { points: number }) => (
  <div className="flex items-center gap-x-1 lg:hidden">
    <Image src="/points.png" height={32} width={32} alt="Estrelas" />
    <span className="text-2xl font-bold text-edu-sun-ink">{points}</span>
  </div>
);

// A ÚNICA ação principal da trilha: botão verde enorme que leva à lição onde a criança parou.
export const ContinuarCard = ({ unitTitle, lessonTitle, points }: Props) => {
  if (!lessonTitle) {
    return (
      <div className="mb-6 rounded-3xl border-2 border-edu-grape bg-edu-magenta-track p-4 lg:p-5">
        <div className="mb-3 flex items-center gap-3">
          <SpeakButton size="lg" text="Parabéns! Você terminou todas as lições. Toque no botão roxo para treinar mais." />
          <p className="min-w-0 flex-1 text-xl font-bold text-edu-ink">Parabéns! Você terminou tudo!</p>
          <Estrelas points={points} />
        </div>
        <Button size="xl" variant="super" className="w-full" asChild>
          <Link href="/lesson/revisao">
            <Play className="size-8 fill-current" aria-hidden />
            Treinar mais
          </Link>
        </Button>
      </div>
    );
  }

  const fala = `Sua próxima lição. ${unitTitle ? unitTitle + ". " : ""}${lessonTitle}. Toque no botão verde para continuar.`;

  return (
    <div className="mb-6 rounded-3xl border-2 border-edu-green bg-edu-green-soft p-4 lg:p-5">
      <div className="mb-3 flex items-center gap-3">
        <SpeakButton size="lg" text={fala} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-edu-green-edge">Sua próxima lição</p>
          <p className="line-clamp-2 text-xl font-bold leading-tight text-edu-ink">{lessonTitle}</p>
        </div>
        <Estrelas points={points} />
      </div>
      <Pulsar className="w-full">
        <Button size="xl" variant="secondary" className="w-full" asChild>
          <Link href="/lesson">
            <Play className="size-8 fill-current" aria-hidden />
            Continuar
          </Link>
        </Button>
      </Pulsar>
    </div>
  );
};
