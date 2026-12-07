"use client";

import { Check, Crown, Star } from "lucide-react";
import Link from "next/link";
import { CircularProgressbarWithChildren } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  id: number;
  title?: string;
  index: number;
  totalCount: number;
  locked?: boolean;
  completed?: boolean;
  current?: boolean;
  percentage?: number;
};

export const LessonButton = ({
  id,
  title,
  index,
  totalCount,
  locked,
  completed,
  current,
  percentage,
}: Props) => {
  const cycleLength = 8;
  const cycleIndex = index % cycleLength;

  let indentationLevel;

  if (cycleIndex <= 2) {
    indentationLevel = cycleIndex;
  } else if (cycleIndex <= 5) {
    indentationLevel = 4 - cycleIndex;
  } else if (cycleIndex <= 6) {
    indentationLevel = 4 - cycleIndex;
  } else {
    indentationLevel = cycleIndex - 8;
  }

  const rightPosition = indentationLevel * 48;

  const isFirst = index === 0;
  const isLast = index === totalCount;
  const isCompleted = !!completed;

  const Icon = isCompleted ? Check : isLast ? Crown : Star;

  // a lição atual abre onde a criança parou; qualquer outra abre pelo próprio id (todas ficam liberadas)
  const href = current ? "/lesson" : `/lesson/${id}`;

  const tamanho = current ? 100 : 88; // bolinhas grandes: fáceis de tocar
  const botao = (
    <Button
      size="rounded"
      variant={locked ? "locked" : isCompleted || current ? "secondary" : "primary"}
      className="border-b-8"
      style={{ height: tamanho, width: tamanho }}
    >
      <Icon
        className={cn(
          current ? "size-14" : "size-12",
          locked
            ? "fill-neutral-400 text-neutral-400 stroke-neutral-400"
            : "fill-primary-foreground text-primary-foreground",
          isCompleted && "fill-none stroke-[4]"
        )}
      />
    </Button>
  );

  return (
    <Link
      href={href}
      aria-label={title ? (current ? `Começar: ${title}` : title) : undefined}
      aria-disabled={locked}
      style={{ pointerEvents: locked ? "none" : "auto" }}
    >
      <div
        className="relative"
        style={{
          right: `${rightPosition}px`,
          marginTop: isFirst && !isCompleted ? 60 : 28,
        }}
      >
        {current ? (
          <div className="h-[144px] w-[144px] relative">
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-4 py-2.5 border-2 text-lg font-bold uppercase text-sky-400 bg-white rounded-xl animate-bounce tracking-wide z-10">
              Começar!
              <div className="absolute left-1/2 -bottom-2 w-0 h-0 border-x-8 border-x-transparent border-t-8 transform -translate-x-1/2" />
            </div>
            <CircularProgressbarWithChildren
              value={percentage && Number.isFinite(percentage) ? percentage : 0}
              styles={{
                path: {
                  stroke: "#4ade80",
                },
                trail: {
                  stroke: "#e5e7eb",
                },
              }}
            >
              {botao}
            </CircularProgressbarWithChildren>
          </div>
        ) : (
          botao
        )}
      </div>
    </Link>
  );
};
