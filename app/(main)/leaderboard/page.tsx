import { redirect } from "next/navigation";

// A Classificação saiu da área da criança (plano 5.4: meta da turma no lugar). Ela mostrava nome e foto
// dos 10 primeiros do sistema inteiro, de todas as turmas, e ranking é ruim para quem está aprendendo a ler.
const LeaderboardPage = () => {
  redirect("/quests");
};

export default LeaderboardPage;
