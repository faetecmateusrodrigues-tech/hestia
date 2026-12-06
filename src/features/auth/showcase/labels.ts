/**
 * Texts the login showcase types and clicks. They mirror the real screens, and
 * the end-to-end specs (e2e/showcase-flows.e2e.ts) drive the real system with
 * the very same strings. If someone renames a button or field in the app, that
 * spec fails and tells us the animation needs the same update.
 */
export const showcaseLabels = {
  packages: {
    nav: 'Encomendas',
    open: 'Receber encomenda',
    dialog: 'Receber encomenda',
    description: 'Caixa grande — Loggi',
    descriptionField: 'Descrição',
    unitField: 'Unidade',
    unit: 'Bloco A · 101',
    submit: 'Registrar recebimento',
    waiting: 'Aguardando retirada',
    pickedUp: 'Retirada',
    rowAction: 'Ações da encomenda',
    pickUpAction: 'Marcar como retirada',
    confirmTitle: 'Confirmar retirada?',
    confirm: 'Registrar retirada',
  },
  reservations: {
    nav: 'Reservas',
    open: 'Nova reserva',
    dialog: 'Nova reserva',
    spaceField: 'Espaço',
    space: 'Salão de festas',
    dateField: 'Data',
    startField: 'Início',
    endField: 'Término',
    start: '18:00',
    end: '22:00',
    submit: 'Confirmar reserva',
    confirmed: 'Confirmada',
    conflict: 'Este horário já está reservado para o espaço.',
  },
  visitors: {
    nav: 'Visitantes',
    open: 'Registrar entrada',
    dialog: 'Registrar entrada',
    nameField: 'Nome',
    name: 'Cláudia Menezes',
    unitField: 'Unidade visitada',
    unit: 'Bloco B · 102',
    submit: 'Registrar entrada',
    inside: 'No condomínio',
    rowAction: 'Ações do visitante',
    exitAction: 'Registrar saída',
    exitTitle: 'Registrar saída?',
    closed: 'Encerrada',
  },
  notices: {
    nav: 'Avisos',
    open: 'Novo aviso',
    dialog: 'Novo aviso',
    titleField: 'Título',
    title: 'Assembleia ordinária',
    categoryField: 'Categoria',
    category: 'Assembleia',
    statusField: 'Situação',
    status: 'Publicado',
    bodyField: 'Conteúdo',
    body: 'Pauta: orçamento anual e taxa condominial. Sábado, 19h, no salão de festas.',
    submit: 'Salvar aviso',
  },
} as const;

export type ShowcaseLabels = typeof showcaseLabels;
