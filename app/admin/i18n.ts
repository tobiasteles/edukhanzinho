import polyglotI18nProvider from "ra-i18n-polyglot";
import englishMessages from "ra-language-english";
import type { TranslationMessages } from "react-admin";

type Arvore = { [chave: string]: string | Arvore };

const mesclar = (base: Arvore, extra: Arvore): Arvore => {
  const saida: Arvore = { ...base };
  for (const [k, v] of Object.entries(extra)) {
    const atual = saida[k];
    saida[k] = typeof v === "object" && typeof atual === "object" ? mesclar(atual, v) : v;
  }
  return saida;
};

// O que não estiver aqui continua em inglês (mensagens raras), em vez de aparecer como código.
const portugues: Arvore = {
  ra: {
    action: {
      add: "Adicionar",
      add_filter: "Adicionar filtro",
      back: "Voltar",
      bulk_actions: "%{smart_count} selecionado |||| %{smart_count} selecionados",
      cancel: "Cancelar",
      clear_input_value: "Limpar",
      clone: "Duplicar",
      close: "Fechar",
      close_menu: "Fechar menu",
      confirm: "Confirmar",
      create: "Criar",
      create_item: "Criar %{item}",
      delete: "Excluir",
      edit: "Editar",
      export: "Exportar",
      list: "Lista",
      open_menu: "Abrir menu",
      refresh: "Atualizar",
      remove: "Remover",
      remove_filter: "Remover este filtro",
      remove_all_filters: "Remover todos os filtros",
      save: "Salvar",
      search: "Buscar",
      select_all: "Selecionar todos",
      select_row: "Selecionar esta linha",
      show: "Ver",
      sort: "Ordenar",
      undo: "Desfazer",
      unselect: "Desmarcar",
      update: "Atualizar",
    },
    boolean: { true: "Sim", false: "Não", null: " " },
    page: {
      create: "Criar %{name}",
      dashboard: "Início",
      edit: "%{name} #%{id}",
      error: "Algo deu errado",
      list: "%{name}",
      loading: "Carregando",
      not_found: "Não encontrado",
      show: "%{name} #%{id}",
      empty: "Ainda não há nada em %{name}.",
      invite: "Quer criar o primeiro?",
    },
    message: {
      are_you_sure: "Tem certeza?",
      bulk_delete_content: "Tem certeza de que quer excluir este item? |||| Tem certeza de que quer excluir estes %{smart_count} itens?",
      bulk_delete_title: "Excluir %{name} |||| Excluir %{smart_count} %{name}",
      delete_content: "Tem certeza de que quer excluir este item? Isso não pode ser desfeito.",
      delete_title: "Excluir %{name} #%{id}",
      details: "Detalhes",
      error: "Ocorreu um erro e o pedido não foi concluído.",
      invalid_form: "O formulário não está certo. Veja os campos com erro.",
      loading: "A página está carregando, só um instante.",
      no: "Não",
      not_found: "O endereço está errado ou o item não existe.",
      yes: "Sim",
      unsaved_changes: "Algumas alterações não foram salvas. Quer mesmo sair sem salvar?",
    },
    navigation: {
      no_results: "Nada encontrado",
      no_more_results: "A página %{page} não tem itens. Volte para a anterior.",
      page_out_of_boundaries: "A página %{page} não existe",
      page_out_from_end: "Não há mais páginas",
      page_out_from_begin: "A página deve ser maior que 0",
      page_range_info: "%{offsetBegin}-%{offsetEnd} de %{total}",
      partial_page_range_info: "%{offsetBegin}-%{offsetEnd} de mais de %{offsetEnd}",
      current_page: "Página %{page}",
      page: "Ir para a página %{page}",
      first: "Primeira página",
      last: "Última página",
      next: "Próxima",
      previous: "Anterior",
      page_rows_per_page: "Linhas por página:",
      skip_nav: "Pular para o conteúdo",
    },
    notification: {
      updated: "Salvo! |||| %{smart_count} itens salvos",
      created: "Criado com sucesso!",
      deleted: "Excluído! |||| %{smart_count} itens excluídos",
      bad_item: "Item incorreto",
      item_doesnt_exist: "O item não existe",
      http_error: "Erro ao falar com o servidor",
      data_provider_error: "Erro nos dados. Veja o console do navegador.",
      i18n_error: "Não foi possível carregar a tradução",
      canceled: "Ação cancelada",
      logged_out: "Sua sessão terminou. Entre de novo.",
      not_authorized: "Você não tem permissão para isso.",
    },
    validation: {
      required: "Obrigatório",
      minLength: "Mínimo de %{min} caracteres",
      maxLength: "Máximo de %{max} caracteres",
      minValue: "Deve ser pelo menos %{min}",
      maxValue: "Deve ser no máximo %{max}",
      number: "Deve ser um número",
      email: "Deve ser um e-mail válido",
      oneOf: "Deve ser um destes: %{options}",
      regex: "Formato inválido",
    },
    auth: { logout: "Sair", user_menu: "Perfil" },
  },
  resources: {
    courses: { name: "Curso |||| Cursos", fields: { id: "Id", title: "Título", imageSrc: "Imagem (caminho)" } },
    units: {
      name: "Unidade |||| Unidades",
      fields: { id: "Id", title: "Título", description: "Descrição", courseId: "Curso", order: "Ordem" },
    },
    lessons: { name: "Lição |||| Lições", fields: { id: "Id", title: "Título", unitId: "Unidade", order: "Ordem" } },
    challenges: {
      name: "Questão |||| Questões",
      fields: { id: "Id", question: "Pergunta", type: "Tipo", lessonId: "Lição", order: "Ordem" },
    },
    challengeOptions: {
      name: "Opção |||| Opções",
      fields: {
        id: "Id",
        text: "Texto",
        correct: "Correta?",
        challengeId: "Questão",
        imageSrc: "Imagem (caminho)",
        audioSrc: "Áudio (caminho)",
      },
    },
  },
};

const mensagens = mesclar(englishMessages as unknown as Arvore, portugues) as unknown as TranslationMessages;

export const i18nProvider = polyglotI18nProvider(() => mensagens, "pt-BR", { allowMissing: true });
