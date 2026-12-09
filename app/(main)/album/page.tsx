import { FeedWrapper } from "@/components/feed-wrapper";
import { StickyWrapper } from "@/components/sticky-wrapper";
import { UserProgress } from "@/components/user-progress";
import { SpeakButton } from "@/components/speak-button";
import { Progress } from "@/components/ui/progress";
import { getUserProgress, getUserStickers } from "@/db/queries";
import catalogo from "@/lib/stickers-catalogo.json";
import { redirect } from "next/navigation";
import { AlbumGrid } from "./album-grid";

const AlbumPage = async () => {
  const [userProgress, stickers] = await Promise.all([getUserProgress(), getUserStickers()]);

  if (!userProgress || !userProgress.activeCourse) {
    redirect("/courses");
  }

  const times = new Map(stickers.map((s) => [s.stickerKey, s.times]));
  const items = catalogo.map((c) => ({ ...c, times: times.get(c.key) ?? 0 }));
  const collected = items.filter((i) => i.times > 0).length;

  return (
    <div className="relative z-10 flex flex-row-reverse gap-[48px] px-6">
      <StickyWrapper>
        <UserProgress activeCourse={userProgress.activeCourse} points={userProgress.points} />
      </StickyWrapper>
      <FeedWrapper>
        <div className="flex w-full flex-col items-center">
          <div className="my-4 flex items-center gap-x-3">
            <h1 className="text-center font-ui text-3xl font-semibold text-edu-ink">Meu álbum</h1>
            <SpeakButton
              size="lg"
              text={`Meu álbum. Você tem ${collected} de ${items.length} figurinhas. Acerte as atividades com a figura para ganhar figurinhas. Com 3 estrelas, você domina a palavra!`}
            />
          </div>
          <p className="mb-4 text-center font-ui text-lg text-edu-ink/70">
            Acerte as atividades com a figura para ganhar figurinhas. Com 3 estrelas, você domina a palavra!
          </p>
          <div className="mb-6 w-full max-w-md">
            <p className="mb-2 text-center font-ui text-2xl font-semibold text-edu-ink">
              {collected} de {items.length} figurinhas
            </p>
            <Progress value={items.length ? (collected / items.length) * 100 : 0} className="h-6" />
          </div>
          <AlbumGrid items={items} />
        </div>
      </FeedWrapper>
    </div>
  );
};

export default AlbumPage;
