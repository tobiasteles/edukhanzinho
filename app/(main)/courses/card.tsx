import { SpeakButton } from "@/components/speak-button";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import Image from "next/image";

type Props = {
  title: string;
  id: number;
  imageSrc: string;
  onClick: (id: number) => void;
  disabled?: boolean;
  active?: boolean;
};

export const Card = ({
  title,
  id,
  imageSrc,
  disabled,
  onClick,
  active,
}: Props) => {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Escolher ${title}`}
      onClick={() => onClick(id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(id);
        }
      }}
      className={cn(
        "flex min-h-[260px] min-w-[200px] cursor-pointer flex-col items-center justify-between rounded-3xl border-2 border-b-[6px] border-edu-line bg-white p-4 pb-5 outline-none transition-colors hover:bg-edu-blue-soft focus-visible:ring-4 focus-visible:ring-edu-blue/40 active:translate-y-[4px] active:border-b-2",
        active && "border-edu-green bg-edu-green-soft hover:bg-edu-green-soft",
        disabled && "pointer-events-none opacity-50"
      )}
    >
      <div className="flex h-[48px] w-full items-center justify-between">
        <SpeakButton text={title} />
        {active && (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-edu-green">
            <Check className="size-6 stroke-[4] text-white" />
          </div>
        )}
      </div>
      <Image
        src={imageSrc}
        alt={title}
        height={112}
        width={112}
        className="rounded-2xl bg-edu-sky-soft p-1 object-contain drop-shadow-md"
      />
      <p className="mt-3 text-center text-xl font-bold text-edu-ink">{title}</p>
    </div>
  );
};
