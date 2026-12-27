import { ClerkLoaded, UserButton } from "@clerk/nextjs";
import { GraduationCap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AlunoSair } from "./aluno-sair";

export const MobileHeader = ({ isTeacher }: { isTeacher?: boolean }) => {
  return (
    <nav className="lg:hidden px-4 h-[56px] flex items-center justify-between bg-blue-700 border-b fixed top-0 w-full z-50">
      <Link href="/learn" aria-label="Ir para a trilha" className="flex items-center gap-x-2">
        <Image src="/SELO/SELO 2.png" height={36} width={36} alt="" />
        <span className="font-brand text-lg font-bold tracking-wide text-white">Edukhanzinho</span>
      </Link>
      <div className="flex items-center gap-x-3">
        {isTeacher && (
          <Link
            href="/professor"
            aria-label="Painel do professor"
            className="flex h-10 items-center gap-x-1 rounded-xl bg-white px-3 font-ui text-sm font-semibold text-blue-700"
          >
            <GraduationCap className="size-5" aria-hidden />
            Professor
          </Link>
        )}
        <ClerkLoaded>
          <UserButton afterSignOutUrl="/" />
        </ClerkLoaded>
        <AlunoSair />
      </div>
    </nav>
  );
};
