import { ClerkLoaded, UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { AlunoSair } from "./aluno-sair";

export const MobileHeader = () => {
  return (
    <nav className="lg:hidden px-4 h-[56px] flex items-center justify-between bg-blue-700 border-b fixed top-0 w-full z-50">
      <Link href="/learn" aria-label="Ir para a trilha" className="flex items-center gap-x-2">
        <Image src="/SELO/SELO 2.png" height={36} width={36} alt="" />
        <span className="font-brand text-lg font-bold tracking-wide text-white">Edukhanzinho</span>
      </Link>
      <div className="flex items-center gap-x-3">
        <ClerkLoaded>
          <UserButton afterSignOutUrl="/" />
        </ClerkLoaded>
        <AlunoSair />
      </div>
    </nav>
  );
};
