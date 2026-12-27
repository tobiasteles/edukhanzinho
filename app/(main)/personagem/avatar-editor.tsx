"use client";

import { saveAvatar } from "@/actions/avatar";
import { Avatar } from "@/components/avatar/avatar";
import { Pulsar } from "@/components/pulsar";
import { SpeakButton } from "@/components/speak-button";
import { Button } from "@/components/ui/button";
import { ANIMALS, ITEMS, RULE_NAME, SLOTS, isUnlocked, missing, type Item, type Slot, type Stats } from "@/lib/avatar-catalogo";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";
import { Check, Lock, Save } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

type Props = {
  initial: { animal: string; hat: string | null; face: string | null; neck: string | null; back: string | null };
  stats: Stats;
};

const snapshot = (animal: string, e: Record<Slot, string | null>) =>
  JSON.stringify({ animal, hat: e.hat, face: e.face, neck: e.neck, back: e.back });

const Titulo = ({ children, fala }: { children: string; fala?: string }) => (
  <div className="mb-3 flex items-center gap-x-3">
    <h2 className="font-ui text-2xl font-semibold text-edu-ink">{children}</h2>
    <SpeakButton text={fala ?? children} />
  </div>
);

export const AvatarEditor = ({ initial, stats }: Props) => {
  const [animal, setAnimal] = useState(initial.animal);
  const [equip, setEquip] = useState<Record<Slot, string | null>>({
    hat: initial.hat,
    face: initial.face,
    neck: initial.neck,
    back: initial.back,
  });
  const [saved, setSaved] = useState(() => snapshot(initial.animal, { hat: initial.hat, face: initial.face, neck: initial.neck, back: initial.back }));
  const [pending, startTransition] = useTransition();

  const dirty = snapshot(animal, equip) !== saved;
  const resumo = `Você tem ${stats.atividades} atividades concluídas, ${stats.figurinhas} figurinhas e ${stats.dominadas} palavras dominadas.`;

  const toggle = (item: Item) => {
    if (!isUnlocked(item, stats)) {
      // peça bloqueada: a voz explica o que falta (sem toque "morto")
      speak(`${item.nome} ainda está bloqueado. Faltam ${missing(item, stats)} ${RULE_NAME[item.regra.tipo]}.`);
      return;
    }
    speak(item.nome);
    setEquip((prev) => ({ ...prev, [item.slot]: prev[item.slot] === item.key ? null : item.key }));
  };

  const save = () => {
    const snap = snapshot(animal, equip);
    startTransition(async () => {
      await saveAvatar({ animal, ...equip })
        .then(() => {
          setSaved(snap);
          toast.success("Personagem salvo!");
          speak("Personagem salvo!");
        })
        .catch(() => toast.error("Ops! Algo deu errado. Tente de novo."));
    });
  };

  return (
    <div className="flex w-full flex-col items-center gap-y-8 pb-24">
      <div className="rounded-3xl border-2 border-b-[6px] border-edu-line bg-edu-sky-soft p-4">
        <Avatar look={{ animal, ...equip }} size={220} />
      </div>

      <div className="flex items-center gap-x-3">
        <p className="text-center font-ui text-lg text-edu-ink/70">{resumo}</p>
        <SpeakButton text={resumo} />
      </div>

      <section className="w-full">
        <Titulo>Escolha seu bichinho</Titulo>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {ANIMALS.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => {
                setAnimal(a.key);
                speak(a.nome);
              }}
              aria-pressed={animal === a.key}
              aria-label={a.nome}
              className={cn(
                "flex flex-col items-center gap-y-1 rounded-2xl border-2 border-b-[6px] p-2 outline-none transition-colors focus-visible:ring-4 focus-visible:ring-edu-blue/30",
                animal === a.key ? "border-edu-blue bg-edu-blue-soft" : "border-edu-line bg-white hover:bg-edu-cream"
              )}
            >
              <Avatar look={{ animal: a.key }} size={80} />
              <span className="font-ui text-base font-semibold text-edu-ink">{a.nome}</span>
            </button>
          ))}
        </div>
      </section>

      {SLOTS.map((slot) => (
        <section key={slot.key} className="w-full">
          <Titulo>{slot.nome}</Titulo>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {ITEMS.filter((i) => i.slot === slot.key).map((item) => {
              const open = isUnlocked(item, stats);
              const on = equip[slot.key] === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggle(item)}
                  aria-pressed={on}
                  aria-disabled={!open}
                  className={cn(
                    "relative flex flex-col items-center gap-y-1 rounded-3xl border-2 border-b-[6px] p-3 text-center font-ui outline-none focus-visible:ring-4 focus-visible:ring-edu-blue/30",
                    on ? "border-edu-green bg-edu-green-soft" : open ? "border-edu-line bg-white hover:bg-edu-cream" : "border-edu-line bg-edu-cream"
                  )}
                >
                  {/* mostra a peça já vestida no bichinho escolhido */}
                  <div className={cn(!open && "opacity-40 grayscale")}>
                    <Avatar look={{ animal, ...equip, [item.slot]: item.key }} size={96} />
                  </div>
                  {on && (
                    <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-edu-green">
                      <Check className="size-5 stroke-[4] text-white" />
                    </span>
                  )}
                  {!open && (
                    <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-edu-ink/60">
                      <Lock className="size-5 text-white" />
                    </span>
                  )}
                  <span className={cn("text-lg font-semibold leading-tight", open ? "text-edu-ink" : "text-edu-ink/60")}>{item.nome}</span>
                  {open && item.poder && <span className="text-sm text-edu-ink/70">Poder: {item.poder}</span>}
                  {!open && (
                    <span className="text-sm font-semibold text-edu-ink/70">
                      Faltam {missing(item, stats)} {RULE_NAME[item.regra.tipo]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {/* Botão sempre à vista: a criança não precisa procurar onde salvar */}
      <div className="sticky bottom-24 z-30 flex w-full justify-center lg:bottom-4">
        <Pulsar ativo={dirty && !pending} className="w-full max-w-sm">
          <Button variant="secondary" size="xl" onClick={save} disabled={pending || !dirty} className="w-full shadow-lg">
            {dirty ? <Save className="size-7" aria-hidden /> : <Check className="size-7" aria-hidden />}
            {dirty ? "Salvar" : "Salvo!"}
          </Button>
        </Pulsar>
      </div>
    </div>
  );
};
