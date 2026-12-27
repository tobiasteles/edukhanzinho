import { TIPOS_DE_QUESTAO } from "./tipos";

// Primeira tela do cadastro: explica a ordem de criação e o que cada tipo de questão faz.
export const Dashboard = () => (
  <div style={{ padding: 24, maxWidth: 760, lineHeight: 1.6 }}>
    <h2>Cadastro do Edukhanzinho</h2>
    <p>O conteúdo é montado em camadas. Crie sempre nesta ordem (use o menu à esquerda):</p>
    <ol>
      <li>
        <b>Curso</b>: a etapa que a criança escolhe (título e imagem).
      </li>
      <li>
        <b>Unidade</b>: um bloco dentro do curso, com título e descrição.
      </li>
      <li>
        <b>Lição</b>: um conjunto de questões dentro da unidade. É a bolinha da trilha.
      </li>
      <li>
        <b>Questão</b>: uma atividade da lição, com o tipo e a ordem.
      </li>
      <li>
        <b>Opção</b>: as alternativas, peças ou letras de cada questão.
      </li>
    </ol>
    <p>
      Em todos os níveis, o campo <b>Ordem</b> define a posição (1 aparece primeiro).
    </p>
    <h3>Tipos de questão</h3>
    <ul>
      {TIPOS_DE_QUESTAO.map((t) => (
        <li key={t.id}>
          <b>{t.name}:</b> {t.ajuda}
        </li>
      ))}
    </ul>
    <p>
      Imagens e áudios ficam na pasta <code>public</code> do projeto. No cadastro, escreva o caminho, por exemplo{" "}
      <code>/imageSrc/bola.png</code> e <code>/audioSrc/bola.mp3</code>.
    </p>
    <p>
      <a href="/learn">Ver como a criança vê</a> · <a href="/professor">Painel do professor</a>
    </p>
  </div>
);
