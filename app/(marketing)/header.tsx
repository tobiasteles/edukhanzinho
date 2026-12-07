import { Button } from "@/components/ui/button";
import { ClerkLoaded, ClerkLoading, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Loader } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export const Header = () => {
  return (
    <header className="h-20 w-full border-b-2 border-slate-200 px-4 bg-edu-cream/90 backdrop-blur-md sticky top-0 z-50">
      <div className="lg:max-w-screen-lg mx-auto flex items-center justify-between h-full">
        
        {/* Logo baseado no SÍMBOLO 5.jpg e Nome do App */}
        <Link href="/" aria-label="Voltar para o início" className="flex items-center gap-x-3 hover:opacity-90 transition-opacity">
          <div className="relative h-10 w-10 sm:h-12 sm:w-12 overflow-hidden rounded-lg">
            <Image 
              src="/SÍMBOLO/SÍMBOLO 5.jpg" 
              alt="Edukhanzinho Logo"
              fill
              className="object-contain"
              sizes="(min-width: 640px) 48px, 40px"
              priority
            />
          </div>
          <div>
            <h1 className="font-brand text-xl sm:text-2xl font-bold text-[#0026ff] tracking-wide">
              Edukhanzinho
            </h1>
            <p className="text-xs text-edu-ink/60">Leitura e alfabetização</p>
          </div>
        </Link>

        {/* Autenticação */}
        <div className="flex items-center">
          <ClerkLoading>
            <Loader className="h-5 w-5 text-muted-foreground animate-spin" />
          </ClerkLoading>
          <ClerkLoaded>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
            <SignedOut>
              <Button size="lg" variant="primaryOutline" asChild>
                <Link href="/entrar">Entrar</Link>
              </Button>
            </SignedOut>
          </ClerkLoaded>
        </div>

      </div>
    </header>
  );
};