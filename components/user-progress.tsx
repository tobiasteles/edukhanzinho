import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { courses } from "@/db/schema";

type Props = {
  activeCourse: typeof courses.$inferSelect;
  points: number;
  hearts?: number; // vidas foram removidas: ignorado
  hasActiveSubscription?: boolean;
};

export const UserProgress = ({ activeCourse, points }: Props) => {
  return (
    <div className="flex items-center justify-between gap-x-2 w-full">
      <Link href="/courses">
        <Button variant="ghost" size="lg" className="px-3">
          <Image
            src={activeCourse.imageSrc}
            priority
            alt={activeCourse.title}
            className="rounded-xl border border-edu-line bg-edu-sky-soft object-contain p-0.5"
            width={44}
            height={44}
          />
        </Button>
      </Link>
      <div className="flex items-center px-3 font-ui text-2xl font-semibold text-edu-sun-ink">
        <Image
          src="/points.png"
          height={36}
          width={36}
          alt="Estrelas"
          className="mr-2"
        />
        {points}
      </div>
    </div>
  );
};
