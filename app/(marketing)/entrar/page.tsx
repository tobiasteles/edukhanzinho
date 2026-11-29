import { EntrarForm } from "./entrar-form";

const EntrarPage = () => (
  <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-y-6 px-6 py-10 text-center font-ui">
    <h1 className="text-2xl font-semibold text-edu-ink lg:text-3xl">Entrar com o código</h1>
    <p className="text-lg text-edu-ink/70">Digite o código que está no seu cartão.</p>
    <EntrarForm />
  </div>
);

export default EntrarPage;
