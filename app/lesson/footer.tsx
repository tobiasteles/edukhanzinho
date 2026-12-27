import { useKey } from "react-use";
import { CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Pulsar } from "@/components/pulsar";
import { SpeakButton } from "@/components/speak-button";

type Props = {
  onCheck: () => void;
  status: "correct" | "wrong" | "none" | "completed";
  disabled?: boolean;
  lessonId?: number;
  revealed?: boolean;
};

export const Footer = ({ onCheck, status, disabled, lessonId, revealed }: Props) => {
  // Enter respeita o botão desabilitado; com um botão focado o clique nativo já resolve (sem disparar 2 vezes)
  useKey(
    "Enter",
    (e) => {
      if (disabled || (e.target as HTMLElement | null)?.tagName === "BUTTON") return;
      onCheck();
    },
    {},
    [onCheck, disabled]
  );

  const mensagemErro = revealed ? "Veja a resposta certa em verde!" : "Quase! Tente de novo.";

  return (
    <footer
      className={cn(
        "shrink-0 border-t-2 border-edu-line/60 py-3 transition-colors duration-300",
        status === "correct" && "border-transparent bg-edu-green-soft",
        status === "wrong" && "border-transparent bg-edu-coral-soft"
      )}
    >
      <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-3 px-4 lg:px-10">
        {status === "correct" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center font-ui text-xl font-semibold text-edu-green-edge lg:text-3xl"
          >
            <CheckCircle className="mr-3 size-8 lg:size-10" />
            Muito bem!
            <SpeakButton text="Muito bem!" className="ml-3" />
          </motion.div>
        )}
        {status === "wrong" && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center font-ui text-xl font-semibold text-edu-coral-edge lg:text-3xl"
          >
            <XCircle className="mr-3 size-8 shrink-0 lg:size-10" />
            {mensagemErro}
            <SpeakButton text={mensagemErro} className="ml-3" />
          </motion.div>
        )}
        {status === "completed" && (
         <Button
         variant="default"
         size="xl"
         className="w-full sm:w-auto"
         onClick={() => window.location.href = `/lesson/${lessonId || "revisao"}`}
         >
            Pratique novamente.
         </Button>
        )}
        <Pulsar ativo={!disabled} className="w-full sm:ml-auto sm:w-auto">
          <Button
            disabled={disabled}
            className="w-full sm:min-w-[220px]"
            onClick={onCheck}
            size="xl"
            variant={status === "wrong" && !revealed ? "danger" : "secondary"}
          >
            {status === "none" && "Verificar"}
            {status === "correct" && "Próximo"}
            {status === "wrong" && (revealed ? "Próximo" : "Tentar de novo")}
            {status === "completed" && "Continuar"}
          </Button>
        </Pulsar>
      </div>
    </footer>
  );
};
