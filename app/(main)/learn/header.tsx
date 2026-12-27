import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type Props = {
  title: string;
}

export const Header = ({ title }: Props) => {
    return (
        <div className="sticky top-[56px] z-30 mb-5 flex items-center gap-x-3 border-b-2 border-edu-line bg-white pb-3 pt-3 lg:top-0 lg:z-50 lg:mt-[-28px] lg:pt-[28px]">
            <Button variant="primaryOutline" size="lg" className="px-4" asChild>
                <Link href="/courses" aria-label="Escolher outra etapa">
                    <ArrowLeft className="size-6 stroke-[3]" />
                    Etapas
                </Link>
            </Button>
            <h1 className="min-w-0 flex-1 truncate text-xl font-bold text-edu-ink lg:text-2xl">
                {title}
            </h1>
            <SpeakButton text={title} />
        </div>
    )
}