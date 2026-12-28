import { challengeOptions, challenges } from "@/db/schema"
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { SpeakButton } from "@/components/speak-button";
import { Card } from "./card";

type Props = {
    options: typeof challengeOptions.$inferSelect[];
    onSelect: (id: number) => void;
    status: "correct" | "wrong" | "none";
    selectedOption?: number;
    revealOption?: number;
    hiddenOptions?: number[];
    disabled?: boolean;
    type: typeof challenges.$inferSelect["type"];
}

export const Challenge = ({
    options,
    onSelect,
    status,
    selectedOption,
    revealOption,
    hiddenOptions,
    disabled,
    type
}: Props) => {
return (
    <div className={cn(
        "grid auto-rows-fr gap-3 lg:gap-5", type === "ASSIST" && "grid-cols-1",
        type === "SELECT" && "grid-cols-2 lg:grid-cols-3",
        // no celular, cartão que sobra sozinho na última linha fica no meio
        type === "SELECT" && "max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 max-lg:[&>*:last-child:nth-child(odd)]:w-[calc(50%-6px)] max-lg:[&>*:last-child:nth-child(odd)]:justify-self-center",
    )}>
        {options.filter((o) => !hiddenOptions?.includes(o.id)).map((option, i) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.3 }}
              className="relative h-full"
            >
              <Card
              id={option.id}
              text={option.text}
              imageSrc={option.imageSrc}
              shortcut = {`${i+1}`}
              selected={selectedOption === option.id || option.id === revealOption}
              onClick={() => onSelect(option.id)}
              status={option.id === revealOption ? "correct" : status}
              audioSrc={option.audioSrc}
              disabled={disabled}
              type={type}
              />
              {option.text.trim() && (
                <SpeakButton text={option.text} className="absolute right-3 top-3" />
              )}
            </motion.div>
        ))}
    </div>
)
}