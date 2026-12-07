"use client";

import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/speak-button";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  label: string;
  iconSrc: string;
  href: string;
  fala?: string;
};

export const SidebarItem = ({ label, iconSrc, href, fala }: Props) => {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex items-center gap-x-2">
      <Button
        variant={active ? "sidebarOutline" : "sidebar"}
        className="h-16 flex-1 justify-start whitespace-normal px-3 text-left text-base leading-tight"
        asChild
      >
        <Link href={href} aria-current={active ? "page" : undefined}>
          <Image src={iconSrc} alt="" className="mr-3 shrink-0" height={40} width={40} />
          {label}
        </Link>
      </Button>
      <SpeakButton text={fala ?? label} />
    </div>
  );
};
