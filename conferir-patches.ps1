# Confere quais patches já foram aplicados neste projeto. Rode na pasta do projeto:
#   powershell -ExecutionPolicy Bypass -File .\conferir-patches.ps1
$checks = @(
  @{ n='Fase 1   Segurança (rotas admin, webhook)'; patch='fase1-seguranca'; f='middleware.ts'; p='isStripeWebhook'; db=$false; nao=$false },
  @{ n='Fase 1   Tipos e params do Next 16'; patch='fase1b-tipos'; f='app/lesson/[lessonId]/page.tsx'; p='Promise<{ lessonId: string }>'; db=$false; nao=$false },
  @{ n='Fase 1   Rotas logadas'; patch='fase1c-rotas-logadas'; f='middleware.ts'; p='isLoggedArea'; db=$false; nao=$false },
  @{ n='Fase 1   Áudio vazio no cartão'; patch='fase1d-audio'; f='app/lesson/card.tsx'; p='audioSrc ?? undefined'; db=$false; nao=$false },
  @{ n='Fase 2.1 Design system'; patch='fase2-1-design-system'; f='app/globals.css'; p='--color-edu-blue'; db=$false; nao=$false },
  @{ n='Fase 2.2 Lição lúdica e confete'; patch='fase2-2-licao'; f='lib/confetti.ts'; p=$null; db=$false; nao=$false },
  @{ n='Fase 2.4 Landing com parallax'; patch='fase2-4-landing-parallax'; f='components/landing/parallax-world-section.tsx'; p=$null; db=$false; nao=$false },
  @{ n='Fase 2.5 Parallax no /learn'; patch='fase2-5-learn-parallax'; f='components/learn-scenery.tsx'; p=$null; db=$false; nao=$false },
  @{ n='Fase 2.3a Leitura em voz alta'; patch='fase2-3a-voz'; f='lib/speech.ts'; p=$null; db=$false; nao=$false },
  @{ n='Fase 2.3b Interface em pt-BR'; patch='fase2-3b-ptbr'; f='app/layout.tsx'; p='ptBR'; db=$false; nao=$false },
  @{ n='Fase 3   Gerador de atividades'; patch='fase3-gerador-atividades'; f='scripts/gerador_atividades.py'; p=$null; db=$false; nao=$false },
  @{ n='Fase 3b  Rodadas e limpeza de fundo'; patch='fase3b-rodadas-e-limpeza'; f='scripts/limpar_fundo.py'; p=$null; db=$false; nao=$false },
  @{ n='Fase 3c  Um curso novo por execução'; patch='fase3c-curso-novo-por-execucao'; f='scripts/gerador_atividades.py'; p='COURSE_ID + lote - 1'; db=$false; nao=$false },
  @{ n='Fase 3d  Capas dos cursos'; patch='fase3d-capas-dos-cursos'; f='scripts/gerador_atividades.py'; p='COVER_ORDER'; db=$false; nao=$false },
  @{ n='Fase 4.0 Sem vidas e pergunta falada'; patch='fase4-0-sem-vidas-e-voz'; f='lib/use-auto-read.ts'; p=$null; db=$false; nao=$false },
  @{ n='Fase 4.0b Corrige o 404 do /learn'; patch='fase4-0b-corrige-404-learn'; f='middleware.ts'; p='NextResponse'; db=$false; nao=$false },
  @{ n='Correção Aviso do useAudio'; patch='fix-useaudio-quiz'; f='app/lesson/quiz.tsx'; p='FinishSound'; db=$false; nao=$false },
  @{ n='Fase 4.2 Montar a palavra'; patch='fase4-2-montar-palavra'; f='app/lesson/build-challenge.tsx'; p=$null; db=$true; nao=$false },
  @{ n='Correção Aviso ao abrir um curso'; patch='fix-aviso-ao-abrir-curso'; f='actions/user-progress.ts'; p='ok: true as const'; db=$false; nao=$false },
  @{ n='Fase 4.3 Forca do balão'; patch='fase4-3-forca-do-balao'; f='app/lesson/hangman-challenge.tsx'; p=$null; db=$true; nao=$false },
  @{ n='Fase 4.3b Todas as lições liberadas'; patch='fase4-3b-licoes-liberadas'; f='app/(main)/learn/unit.tsx'; p='completed={lesson.completed}'; db=$false; nao=$false },
  @{ n='Fase 4.5a Álbum de figurinhas'; patch='fase4-5a-album-de-figurinhas'; f='app/(main)/album/page.tsx'; p=$null; db=$true; nao=$false },
  @{ n='Fase 4.5b Personagem'; patch='fase4-5b-personagem'; f='lib/avatar-art.ts'; p=$null; db=$true; nao=$false },
  @{ n='Fase 4.5c1 Poderes das peças'; patch='fase4-5c1-poderes-das-pecas'; f='lib/speech.ts'; p='setSpeechSlow'; db=$false; nao=$false },
  @{ n='Fase 4.5c2 Itens de apoio'; patch='fase4-5c2-itens-de-apoio'; f='lib/supplies.ts'; p=$null; db=$true; nao=$false },
  @{ n='Fase 5.1 Professor e turmas'; patch='fase5-1-professor-e-turmas'; f='lib/professor.ts'; p=$null; db=$true; nao=$false },
  @{ n='Fase 5.2b Login do aluno (sessão própria)'; patch='fase5-2b-sessao-propria'; f='lib/sessao.ts'; p=$null; db=$true; nao=$false },
  @{ n='Fase 5.2 (ANTIGO, não deve estar aplicado)'; patch='fase5-2-login-por-codigo'; f='actions/aluno-login.ts'; p='signInTokens'; db=$false; nao=$true },
  @{ n='Fase 5.3 Painel do professor'; patch='fase5-3-painel-do-professor'; f='lib/painel.ts'; p=$null; db=$true; nao=$false },
  @{ n='Fase 4.4 Revisão inteligente'; patch='fase4-4-revisao-inteligente'; f='lib/revisao.ts'; p=$null; db=$false; nao=$false }
)

Write-Host ""
Write-Host "Branch atual: $(git branch --show-current)" -ForegroundColor Cyan
Write-Host ""

$faltam = @()
$precisaPush = @()
foreach ($c in $checks) {
  $ok = $false
  if (Test-Path -LiteralPath $c.f) {
    if ($c.p) { $ok = [bool](Select-String -LiteralPath $c.f -Pattern $c.p -SimpleMatch -Quiet) } else { $ok = $true }
  }
  if ($c.nao) { $ok = -not $ok }
  if ($ok) {
    Write-Host ("  [OK]    " + $c.n) -ForegroundColor Green
  } else {
    if ($c.nao) { Write-Host ("  [ATENCAO] " + $c.n + "  -> desfaça com: git apply --ignore-whitespace -R " + $c.patch + ".patch") -ForegroundColor Red }
    else { Write-Host ("  [FALTA] " + $c.n) -ForegroundColor Yellow; $faltam += $c }
  }
  if ($ok -and $c.db) { $precisaPush += $c.n }
}

Write-Host ""
if ($faltam.Count -eq 0) {
  Write-Host "Tudo certo: todos os patches foram aplicados." -ForegroundColor Green
} else {
  Write-Host "Patches que FALTAM, aplique nesta ordem:" -ForegroundColor Yellow
  foreach ($c in $faltam) { Write-Host ("  git apply --ignore-whitespace " + $c.patch + ".patch") }
}

Write-Host ""
Write-Host "Alteracoes ainda nao salvas no Git:" -ForegroundColor Cyan
$pendentes = git status --short
if ($pendentes) { $pendentes } else { Write-Host "  nenhuma" }

Write-Host ""
Write-Host "Ultimos commits:" -ForegroundColor Cyan
git log --oneline -5
Write-Host ""
Write-Host "Lembrete: depois de aplicar patches que mexem no banco, rode: npm run db:push" -ForegroundColor DarkGray
Write-Host "          e, se criou paginas novas, apague a cache: Remove-Item -Recurse -Force .next" -ForegroundColor DarkGray
