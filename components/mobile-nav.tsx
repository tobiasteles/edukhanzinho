"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITENS } from "./nav-itens";

// No celular o menu fica SEMPRE visível embaixo (ícone grande + nome), em vez de escondido atrás de um botão.
export const MobileNav = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu principal"
      className="fixed bottom-0 left-0 z-50 flex h-20 w-full border-t-2 border-edu-line bg-white lg:hidden"
    >
      {NAV_ITENS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-y-1 border-t-4 border-transparent text-[13px] font-semibold leading-none text-edu-ink/70",
              active && "border-edu-blue bg-edu-blue-soft text-edu-blue"
            )}
          >
            <Image src={item.iconSrc} alt="" width={36} height={36} />
            {item.curto}
          </Link>
        );
      })}
    </nav>
  );
};
