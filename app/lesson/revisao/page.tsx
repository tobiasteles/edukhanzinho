import { Button } from "@/components/ui/button";
import { getAvatarData, getSupplies, getUserProgress, getUserSubscription } from "@/db/queries";
import { getRevisao } from "@/lib/revisao";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Quiz } from "../quiz";

// Revisão: atividades novas sobre o que a criança mais erra (letras, sílabas, palavras).
const RevisaoPage = async () => {
  const [userProgress, userSubscription, avatarData, supplies, revisao] = await Promise.all([
    getUserProgress(),
    getUserSubscription(),
    getAvatarData(),
    getSupplies(),
    getRevisao(),
  ]);

  if (!userProgress || !userProgress.activeCourse) redirect("/courses");

  if (!revisao || revisao.desafios.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-y-4 px-6 text-center font-ui">
        <h1 className="text-2xl font-semibold text-edu-ink lg:text-3xl">Nada para revisar por enquanto!</h1>
        <p className="max-w-md text-lg text-edu-ink/70">
          Quando você errar algumas atividades, elas voltam aqui, com exercícios novos, para você treinar mais.
        </p>
        <Link href="/learn">
          <Button variant="secondary" size="lg">
            Voltar para a trilha
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <Quiz
      initialLessonId={0}
      initalLessonChallenges={revisao.desafios}
      initialPercentage={0}
      userSubscription={userSubscription}
      supplies={supplies}
      equipped={
        avatarData?.avatar
          ? { hat: avatarData.avatar.hat, face: avatarData.avatar.face, neck: avatarData.avatar.neck, back: avatarData.avatar.back }
          : undefined
      }
    />
  );
};

export default RevisaoPage;
