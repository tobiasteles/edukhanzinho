import { Button } from "@/components/ui/button";
import { Pulsar } from "@/components/pulsar";
import { SpeakButton } from "@/components/speak-button";
import { getAlunoDaSessao } from "@/lib/sessao";
import { ClerkLoaded, ClerkLoading, SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs";
import { getTeacher } from "@/lib/professor";
import { GraduationCap, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ParallaxWorldSection } from "@/components/landing/parallax-world-section";
import { AppPreviewSection } from "@/components/landing/app-preview-section";

const FALA_INICIAL = "Edukhanzinho. Aprenda a ler e a escrever brincando. Toque no botão verde para jogar.";

// A única ação principal da tela: botão verde, enorme, que "respira".
const BotaoGrande = ({ href, rotulo, professor }: { href: string; rotulo: string; professor?: boolean }) => (
  <Pulsar className="w-full">
    <Button size="xl" variant="secondary" className="w-full" asChild>
      <Link href={href}>
        {professor ? <GraduationCap className="size-8" aria-hidden /> : <Play className="size-8 fill-current" aria-hidden />}
        {rotulo}
      </Link>
    </Button>
  </Pulsar>
);

export default async function Home() {
  // confere no banco: um cookie vencido não pode mostrar "Continuar"
  const alunoLogado = !!(await getAlunoDaSessao().catch(() => null));
  const professor = alunoLogado ? null : await getTeacher().catch(() => null);

  return (
    <>
    <div className="max-w-[988px] mx-auto w-full min-h-[calc(100vh-10rem)] flex flex-col lg:flex-row items-center justify-center p-4 gap-8">
      <div className="relative w-[240px] h-[240px] lg:w-[424px] lg:h-[424px] mb-8 lg:mb-0">
        <Image
          src="/hero.png"
          alt="Edukhanzinho - leitura e alfabetização para crianças"
          fill
          className="object-contain"
          sizes="(min-width: 1024px) 424px, 240px"
          priority
        />
      </div>

      <div className="flex flex-col items-center gap-y-8 text-center px-4">
        <div className="flex flex-col gap-y-3 items-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-edu-blue bg-edu-blue/10 px-3 py-1 rounded-full border border-edu-blue/30">
            Leitura e alfabetização
          </span>
          <div className="flex items-center justify-center gap-3">
            <h1 className="text-2xl lg:text-4xl font-semibold text-edu-ink max-w-[480px] leading-tight">
              Aprenda a ler e a escrever brincando, uma letrinha de cada vez!
            </h1>
            <SpeakButton text={FALA_INICIAL} size="lg" />
          </div>
        </div>

        <div className="flex flex-col items-center gap-y-6 max-w-[340px] w-full">
          {alunoLogado ? (
            <BotaoGrande href="/courses" rotulo="Continuar" />
          ) : (
            <>
              <ClerkLoading>
                <BotaoGrande href="/entrar" rotulo="Jogar" />
              </ClerkLoading>
              <ClerkLoaded>
                <SignedOut>
                  <BotaoGrande href="/entrar" rotulo="Jogar" />
                </SignedOut>
                <SignedIn>
                  {professor ? (
                    <BotaoGrande href="/professor" rotulo="Minhas turmas" professor />
                  ) : (
                    <BotaoGrande href="/learn" rotulo="Continuar" />
                  )}
                </SignedIn>
              </ClerkLoaded>

              <ClerkLoaded>
                <SignedOut>
                  <div className="flex w-full flex-col items-center gap-y-3 rounded-3xl border-2 border-edu-line bg-white/60 p-4">
                    <p className="font-ui text-sm font-semibold text-edu-ink/70">Professor ou responsável</p>
                    <div className="flex w-full flex-col gap-3">
                      <SignInButton mode="modal" forceRedirectUrl="/" signUpForceRedirectUrl="/">
                        <Button size="lg" variant="primaryOutline" className="w-full">Já tenho conta</Button>
                      </SignInButton>
                      <SignUpButton mode="modal" forceRedirectUrl="/" signInForceRedirectUrl="/">
                        <Button size="lg" variant="primaryOutline" className="w-full">Criar conta</Button>
                      </SignUpButton>
                    </div>
                  </div>
                </SignedOut>
              </ClerkLoaded>
            </>
          )}
        </div>
      </div>
    </div>
    <ParallaxWorldSection />
    <AppPreviewSection />
    </>
  );
}