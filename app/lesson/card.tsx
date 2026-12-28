import { challenges } from "@/db/schema";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { speak } from "@/lib/speech";
import { Check, X } from "lucide-react";
import Image from "next/image";
import { useCallback } from "react";
import { useAudio, useKey } from "react-use";

type Props = {
  id: number;
  imageSrc: string | null;
  audioSrc: string | null;
  text: string;
  shortcut: string;
  selected?: boolean;
  onClick: () => void;
  disabled?: boolean;
  status?: "correct" | "wrong" | "none";
  type: (typeof challenges.$inferSelect)["type"];
};

export const Card = ({
  imageSrc,
  audioSrc,
  text,
  shortcut,
  selected,
  onClick,
  disabled,
  status,
  type,
}: Props) => {
  // sem áudio, não passamos src (string vazia gera erro no React); o play também é pulado
  const [audio, , controls] = useAudio({ src: audioSrc ?? undefined } as unknown as { src: string });

  const isCorrect = !!selected && status === "correct";
  const isWrong = !!selected && status === "wrong";
  const answered = status === "correct" || status === "wrong";

  const handleClick = useCallback(() => {
    if (disabled || answered) return;

    // a criança ouve o que tocou: o som da figura ou, se não houver, a voz lê o texto
    if (audioSrc) controls.play();
    else if (text.trim()) speak(text);
    onClick();
  }, [disabled, answered, onClick, controls, audioSrc, text]);

  useKey(shortcut, handleClick, {}, [handleClick]);

  const box = isCorrect
    ? "border-edu-green bg-edu-green-soft"
    : isWrong
      ? "border-edu-coral bg-edu-coral-soft"
      : selected
        ? "border-edu-blue bg-edu-blue-soft"
        : "border-edu-line bg-white hover:bg-edu-cream";

  const label = isCorrect
    ? "text-edu-green-edge"
    : isWrong
      ? "text-edu-coral-edge"
      : selected
        ? "text-edu-blue"
        : "text-edu-ink";

  const badge = isCorrect
    ? "bg-edu-green text-white"
    : isWrong
      ? "bg-edu-coral text-white"
      : selected
        ? "bg-edu-blue text-white"
        : "bg-edu-cream text-edu-ink/60";

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-pressed={!!selected}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      whileHover={disabled || answered ? undefined : { y: -3 }}
      whileTap={disabled || answered ? undefined : { scale: 0.97 }}
      animate={
        isCorrect
          ? { scale: [1, 1.06, 1], x: 0 }
          : isWrong
            ? { x: [0, -10, 10, -8, 8, 0], scale: 1 }
            : { scale: 1, x: 0 }
      }
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={cn(
        "flex h-full min-h-[88px] w-full cursor-pointer select-none flex-col justify-center rounded-3xl border-2 border-b-[6px] outline-none transition-colors focus-visible:ring-4 focus-visible:ring-edu-blue/30",
        // com figura: o alto-falante ganha espaço em cima e a figura fica centralizada
        imageSrc ? "px-3 pb-3 pt-11 lg:px-5 lg:pb-5 lg:pt-12" : "p-3 pr-14 lg:p-5 lg:pr-16",
        box,
        disabled && "pointer-events-none",
        type === "ASSIST" && "lg:p-4 lg:pr-16"
      )}
    >
      {audio}
      {imageSrc && (
        <div className="relative mb-2 h-[clamp(80px,14dvh,200px)] w-full lg:mb-3 lg:h-[clamp(88px,22dvh,220px)]">
          <Image
            src={imageSrc}
            fill
            sizes="(min-width: 1024px) 280px, 45vw"
            alt={text || "Figura"}
            className="object-contain"
          />
        </div>
      )}
      <div className={cn("flex items-center gap-x-3 lg:gap-x-4", imageSrc && "justify-center")}>
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-ui text-lg font-semibold lg:h-12 lg:w-12 lg:text-xl",
            badge
          )}
        >
          {isCorrect ? (
            <Check className="size-6" strokeWidth={3} />
          ) : isWrong ? (
            <X className="size-6" strokeWidth={3} />
          ) : (
            shortcut
          )}
        </span>
        {text.trim() && <p className={cn("font-read text-2xl font-bold lg:text-3xl", label)}>{text}</p>}
      </div>
    </motion.div>
  );
};
