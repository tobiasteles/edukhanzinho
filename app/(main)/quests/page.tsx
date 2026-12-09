import { FeedWrapper } from "@/components/feed-wrapper";
import { SpeakButton } from "@/components/speak-button";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { Progress } from "@/components/ui/progress";
import { UserProgress } from "@/components/user-progress";
import { quests } from "@/constants";
import { getUserProgress } from "@/db/queries";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import Image from "next/image";
import { redirect } from "next/navigation";

const num = (n: number) => n.toLocaleString("pt-BR");

const QuestsPage = async () => {
  const userProgress = await getUserProgress();

  if (!userProgress || !userProgress.activeCourse) {
    redirect("/courses");
  }

  const points = userProgress.points;
  const atual = quests.findIndex((q) => points < q.value); // primeira missão ainda não concluída

  return (
    <div className="flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress activeCourse={userProgress.activeCourse} points={points} />
      </StickyWrapper>
      <FeedWrapper>
        <div className="flex w-full flex-col items-center">
          <div className="flex items-center gap-x-3">
            <Image src="/quest.png" alt="" height={72} width={72} />
            <h1 className="font-ui text-3xl font-semibold text-edu-ink">Missões</h1>
            <SpeakButton size="lg" text={`Missões. Junte estrelas para completar cada missão. Você tem ${points} estrelas.`} />
          </div>
          <p className="mb-4 mt-3 text-center font-ui text-lg text-edu-ink/70">Junte estrelas para completar cada missão.</p>
          <p className="mb-6 flex items-center gap-x-2 font-ui text-2xl font-bold text-edu-sun-ink">
            <Image src="/points.png" alt="" height={36} width={36} />
            Você tem {num(points)} estrelas
          </p>
          <ul className="w-full space-y-4">
            {quests.map((quest, i) => {
              const feita = points >= quest.value;
              const emFoco = i === atual;
              const progresso = Math.min((points / quest.value) * 100, 100);
              const fala = feita
                ? `${quest.title}. Você conseguiu! Parabéns!`
                : `${quest.title}. Você tem ${points}. Faltam ${quest.value - points}.`;
              return (
                <li
                  key={quest.title}
                  className={cn(
                    "flex items-center gap-x-4 rounded-3xl border-2 border-b-[6px] p-4",
                    feita && "border-edu-green bg-edu-green-soft",
                    emFoco && "border-edu-sun bg-white",
                    !feita && !emFoco && "border-edu-line bg-edu-cream opacity-60"
                  )}
                >
                  {feita ? (
                    <div className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-edu-green">
                      <Check className="size-9 stroke-[4] text-white" />
                    </div>
                  ) : (
                    <Image src="/points.png" width={60} height={60} alt="" className="shrink-0" />
                  )}
                  <div className="flex w-full min-w-0 flex-col gap-y-2">
                    <p className="font-ui text-xl font-bold text-edu-ink lg:text-2xl">{quest.title}</p>
                    <Progress value={progresso} className="h-4" />
                    <p className="font-ui text-base font-semibold text-edu-ink/70">
                      {feita ? "Você conseguiu!" : `${num(points)} de ${num(quest.value)}`}
                    </p>
                  </div>
                  <SpeakButton text={fala} />
                </li>
              );
            })}
          </ul>
        </div>
      </FeedWrapper>
    </div>
  );
};

export default QuestsPage;
