import { getCourseProgress } from "@/db/queries";
import { redirect } from "next/navigation";

// Só escolhe a lição atual e manda para o endereço dela. Assim, quando o servidor atualiza a tela depois
// de uma resposta, a lição não troca (nem some) no meio do jogo, e a tela de "Lição concluída" aparece.
const LessonPage = async () => {
  const progress = await getCourseProgress();

  redirect(progress?.activeLessonId ? `/lesson/${progress.activeLessonId}` : "/learn");
};

export default LessonPage;
