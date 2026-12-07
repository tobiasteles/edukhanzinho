import { SpeakButton } from "@/components/speak-button";
import { EntrarForm } from "./entrar-form";

const FALA = "Meu código. Toque nas letras e números do seu cartão, na ordem. Depois toque no botão verde.";

const EntrarPage = () => (
  <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-y-5 px-4 py-6 text-center font-ui">
    <div className="flex items-center gap-3">
      <h1 className="text-3xl font-semibold text-edu-ink lg:text-4xl">Meu código</h1>
      <SpeakButton text={FALA} size="lg" />
    </div>
    <p className="text-xl text-edu-ink/70">Toque nas letras do seu cartão.</p>
    <EntrarForm />
  </div>
);

export default EntrarPage;
