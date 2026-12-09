import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useExitModal } from "@/store/use-exit-modal";
import { Volume2, VolumeX, X } from "lucide-react";

type Props = {
    percentage: number;
    autoRead: boolean;
    onToggleAutoRead: () => void;
}

export const Header = ({
    percentage,
    autoRead,
    onToggleAutoRead,
}: Props) => {
    const { open } = useExitModal();

    return (
        <header className="mx-auto flex w-full max-w-[1140px] shrink-0 items-center justify-between gap-x-4 px-4 pt-3 lg:gap-x-7 lg:px-10 lg:pt-4">
            <button
            type="button"
            onClick={open}
            aria-label="Sair da lição"
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-edu-ink/60 outline-none transition hover:bg-edu-coral-soft hover:text-edu-coral-edge focus-visible:ring-4 focus-visible:ring-edu-blue/30"
            >
                <X className="size-8" strokeWidth={3} />
            </button>
            <Progress value={percentage} className="h-5" />
            <button
            type="button"
            onClick={onToggleAutoRead}
            aria-pressed={autoRead}
            aria-label={autoRead ? "Desligar a leitura automática" : "Ligar a leitura automática"}
            title="Ler sozinho"
            className={cn(
                "flex h-14 shrink-0 items-center gap-x-2 rounded-2xl px-4 font-ui font-semibold outline-none transition-colors focus-visible:ring-4 focus-visible:ring-edu-blue/30",
                autoRead ? "bg-edu-sky-soft text-edu-blue" : "bg-edu-cream text-edu-ink/50"
            )}
            >
                {autoRead ? <Volume2 className="size-7" /> : <VolumeX className="size-7" />}
                <span className="hidden sm:inline">Ler sozinho</span>
            </button>
        </header>
    )
}