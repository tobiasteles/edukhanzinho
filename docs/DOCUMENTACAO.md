# Edukhanzinho 2.0: documentação técnica

Complementa o `docs/PLANO.md` (decisões e andamento).

## 1. Visão geral

App web de alfabetização. Next.js 16 (App Router), React 19, TypeScript, Drizzle ORM com Neon (driver HTTP), Clerk (só adultos), Stripe (dormente), Tailwind 4.

| Pasta | Conteúdo |
|---|---|
| `app/(marketing)` | Home e `/entrar` (código do aluno) |
| `app/(main)` | Trilha, etapas, álbum, personagem, missões, área do professor |
| `app/lesson` | Motor de quiz: escolha, montar palavra, forca e revisão |
| `app/cartoes` | Cartões de acesso para imprimir |
| `app/admin`, `app/api` | Painel react-admin e CRUD (só admin) |
| `actions/` | Server Actions (todas conferem a sessão no servidor) |
| `components/` | Interface, modais, avatar |
| `db/` | `schema.ts`, `queries.ts`, `drizzle.ts` |
| `lib/` | Sessão, códigos, professor, painel, revisão, voz, itens |
| `scripts/` | Seeds, gerador de atividades, liberação de professor |
| `tests/e2e` | Playwright |

## 2. Variáveis de ambiente

| Chave | Uso |
|---|---|
| `DATABASE_URL` | Neon |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Login dos adultos |
| `CODIGO_SEGREDO` | Cifra os códigos dos alunos (mínimo 24 caracteres). **Se mudar, todos os códigos deixam de funcionar.** |
| `NEXT_PUBLIC_APP_URL` | Endereço impresso nos cartões e retorno do Stripe |
| `STRIPE_API_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe |
| `E2E_BANCO_DE_TESTE`, `E2E_PROFESSOR_EMAIL`, `E2E_BASE_URL` | Só para os testes |

Os scripts `tsx` e o drizzle-kit leem o arquivo `.env` (não o `.env.local`). Use `.env` para valer em tudo.

## 3. Rodar localmente

```bash
npm ci
npm run db:push          # cria/atualiza as tabelas
npm run db:seed:gerado   # curso de alfabetização (não apaga usuários)
npm run dev
```

Professor: a pessoa cria a conta na tela inicial e depois:

```bash
npm run professor -- adicionar email@escola.com "Nome"
npm run professor -- remover email@escola.com
```

`npm run db:seed` (curso antigo de interpretação) e `npm run db:reset` **apagam cursos e progresso** e só rodam com `-- --apagar-tudo`.

Admin: os IDs do Clerk ficam em `lib/admin.ts`.

## 4. Gerar atividades

1. Figuras em `public/imageSrc`, sons em `public/audioSrc`.
2. Palavras novas em `scripts/entradas/palavras-extras.csv`: `arquivo;PALAVRA;SÍ-LA-BAS;dica`.
3. Fundo quadriculado nas letras: `python -m pip install pillow` e `npm run limpar:letras`.
4. `npm run gerar:atividades` (opções: `--quantidade 100`, `--reiniciar`). Cada execução cria um curso novo e atualiza `lib/stickers-catalogo.json`.
5. `npm run db:seed:gerado`, depois faça commit do JSON e do catálogo.

`--reiniciar` remove os cursos gerados que sumirem do JSON. Faça um backup (branch do Neon) antes.

## 5. Testes Playwright

Use um **banco de teste** (branch do Neon) e uma instância de **desenvolvimento** do Clerk. Os testes criam dados com prefixo `E2E` e cursos 900000/900001, e apagam no fim.

No `.env`: `E2E_BANCO_DE_TESTE=sim` e, para a área da professora, `E2E_PROFESSOR_EMAIL=conta@teste.com` (conta já criada).

```bash
npx playwright install chromium
npm run db:push
npm run test:e2e
npm run test:e2e:ui
npm run test:e2e:debug
npx playwright show-report
```

Não rode `db:seed:gerado` enquanto os testes rodam: ele remove cursos gerados fora do JSON.

## 6. Regras de negócio

- **Login do aluno:** código de 8 caracteres (sem I, L, O, 0, 1). Guardado cifrado (para o cartão) e em HMAC (para conferir). Sessão própria de 12 h, cookie httpOnly. 30 erros em 10 min por IP pausam as tentativas. Código novo derruba a sessão antiga.
- **Computador compartilhado:** a sessão do aluno tem prioridade sobre a do Clerk. Enquanto ela existir, professor e admin ficam fechados.
- **Professor:** até 20 turmas, 60 alunos por turma, 30 por vez. Só vê as próprias turmas. Remover aluno apaga os dados dele.
- **Erros:** não há vidas em uso. No 2º erro a resposta aparece e a criança segue.
- **Estrelas:** +100 por atividade concluída pela primeira vez. Missões são marcos de estrelas.
- **Figurinhas:** acerto em atividade com figura de palavra; 3 estrelas = dominada.
- **Itens:** começa com 2 penas e 1 corda; limite 3 (5 com a mochila); +1 pena a cada 5 atividades; +1 corda por palavra dominada.
- **Personagem:** peças liberadas por atividades, figurinhas e palavras dominadas (`lib/avatar-catalogo.ts`). Fone = voz lenta; óculos = letras maiores.
- **Revisão:** até 4 habilidades mais erradas em 30 dias (após 14 dias o erro vale metade), 6 atividades, novas primeiro.
- **Painel:** "Com dificuldade" = 8+ erros em 7 dias; "Parado" = sem atividade há mais de 7 dias.
- **Loja e classificação:** fora da área da criança (redirecionam).

## 7. Checklist de deploy (Vercel)

- [ ] `npm run typecheck`, `npm run lint`, `npm run build` e `npm run test:e2e` passando
- [ ] Todas as variáveis cadastradas; chaves de produção do Clerk
- [ ] `CODIGO_SEGREDO` guardado em local seguro
- [ ] `npm run db:push` no banco de produção, com backup antes
- [ ] IDs de admin de produção em `lib/admin.ts`
- [ ] Webhook do Stripe em `/api/webhooks/stripe` (ou retirar o Stripe)
- [ ] `public/` completa (figuras, letras, sons)
- [ ] `npm audit --omit=dev` revisado

**Atenção:** são dados de crianças. Falta a etapa 5.5 do plano (consentimento, política de privacidade, exclusão de dados, revisão LGPD/ECA Digital). Cartões são senhas: não publique fotos deles.
