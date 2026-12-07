import { SpeakButton } from "@/components/speak-button";

type Props = {
    title: string;
    description: string;
};

export const UnitBanner = ({ title, description }: Props) => {
    return (
        <div className="w-full rounded-3xl bg-blue-700 p-5 text-white flex items-center justify-between gap-x-4">
            <div className="space-y-2.5">
                <h3 className="text-2xl lg:text-3xl font-bold">{title}</h3>
                <p className="text-lg lg:text-xl">{description}</p>
            </div>
            <SpeakButton size="lg" text={`${title}. ${description}`} />
        </div>
    )
}