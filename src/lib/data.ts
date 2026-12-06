export const ROLES: Record<string, string> = {
  jogador: 'Jogador', academia: 'Academia', treinador: 'Treinador',
  preparador: 'Preparador físico', analista: 'Analista', olheiro: 'Olheiro',
  clube: 'Clube', responsavel: 'Responsável', admin: 'Administrador',
};

export const POSITIONS = [
  'Goleiro', 'Lateral direito', 'Lateral esquerdo', 'Zagueiro', 'Volante',
  'Meia central', 'Meia ofensivo', 'Ponta direita', 'Ponta esquerda',
  'Atacante', 'Segundo atacante',
];

export const POSITION_GROUP: Record<string, 'goleiro' | 'defensor' | 'meio' | 'atacante'> = {
  'Goleiro': 'goleiro',
  'Lateral direito': 'defensor', 'Lateral esquerdo': 'defensor', 'Zagueiro': 'defensor',
  'Volante': 'meio', 'Meia central': 'meio', 'Meia ofensivo': 'meio',
  'Ponta direita': 'atacante', 'Ponta esquerda': 'atacante', 'Atacante': 'atacante', 'Segundo atacante': 'atacante',
};

export const CATEGORIES = ['Sub-9', 'Sub-11', 'Sub-13', 'Sub-15', 'Sub-17', 'Sub-20', 'Adulto', 'Master'];

export const ATTRIBUTE_GROUPS: Record<string, { code: string; label: string }[]> = {
  'Técnicos': [
    { code: 'passe', label: 'Passe' }, { code: 'finalizacao', label: 'Finalização' },
    { code: 'drible', label: 'Drible' }, { code: 'dominio', label: 'Domínio' },
    { code: 'controle_de_bola', label: 'Controle de bola' }, { code: 'cruzamento', label: 'Cruzamento' },
  ],
  'Físicos': [
    { code: 'velocidade', label: 'Velocidade' }, { code: 'aceleracao', label: 'Aceleração' },
    { code: 'resistencia', label: 'Resistência' }, { code: 'forca', label: 'Força' },
    { code: 'agilidade', label: 'Agilidade' }, { code: 'coordenacao', label: 'Coordenação' },
  ],
  'Táticos': [
    { code: 'posicionamento', label: 'Posicionamento' }, { code: 'visao_de_jogo', label: 'Visão de jogo' },
    { code: 'tomada_de_decisao', label: 'Tomada de decisão' }, { code: 'movimentacao', label: 'Movimentação' },
    { code: 'leitura_de_jogo', label: 'Leitura de jogo' },
  ],
  'Defensivos': [
    { code: 'marcacao', label: 'Marcação' }, { code: 'desarme', label: 'Desarme' },
    { code: 'antecipacao', label: 'Antecipação' }, { code: 'cobertura', label: 'Cobertura' },
    { code: 'posicionamento_def', label: 'Posicionamento defensivo' },
  ],
  'Goleiros': [
    { code: 'reflexos', label: 'Reflexos' }, { code: 'posicionamento_gol', label: 'Posicionamento' },
    { code: 'saida_de_gol', label: 'Saída de gol' }, { code: 'reposicao', label: 'Reposição' },
    { code: 'defesa_aerea', label: 'Defesa aérea' }, { code: 'jogo_com_os_pes', label: 'Jogo com os pés' },
  ],
};

export const ALL_ATTRIBUTES = Object.entries(ATTRIBUTE_GROUPS).flatMap(([group, attrs]) =>
  attrs.map((a) => ({ ...a, group })),
);

export const DEFAULT_WEIGHTS: Record<string, Record<string, number>> = {
  goleiro: { reflexos: 0.25, posicionamento_gol: 0.2, saida_de_gol: 0.2, reposicao: 0.15, defesa_aerea: 0.1, jogo_com_os_pes: 0.1 },
  defensor: { marcacao: 0.25, desarme: 0.2, antecipacao: 0.2, cobertura: 0.15, posicionamento_def: 0.2 },
  meio: { passe: 0.25, visao_de_jogo: 0.25, tomada_de_decisao: 0.2, dominio: 0.15, controle_de_bola: 0.15 },
  atacante: { finalizacao: 0.3, drible: 0.25, velocidade: 0.2, movimentacao: 0.15, controle_de_bola: 0.1 },
};

export const EXERCISE_CATEGORIES = [
  'Finalização', 'Passe', 'Domínio', 'Drible', 'Marcação', 'Pressão',
  'Transição ofensiva', 'Transição defensiva', 'Posicionamento', 'Bola parada',
  'Velocidade', 'Resistência', 'Agilidade', 'Coordenação', 'Jogo coletivo',
];

export const APPOINTMENT_TYPES: Record<string, string> = {
  treinamento: 'Treinamento', partida: 'Partida', avaliacao: 'Avaliação', reuniao: 'Reunião',
  peneira: 'Peneira', evento: 'Evento', viagem: 'Viagem', individual: 'Individual',
};

export const FORMATIONS: Record<string, { x: number; y: number; label: string; kind: string }[]> = {
  '4-3-3': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 25, y: 15, label: '2', kind: 'jogador' },
    { x: 22, y: 38, label: '3', kind: 'jogador' }, { x: 22, y: 62, label: '4', kind: 'jogador' },
    { x: 25, y: 85, label: '5', kind: 'jogador' }, { x: 45, y: 30, label: '6', kind: 'jogador' },
    { x: 42, y: 50, label: '7', kind: 'jogador' }, { x: 45, y: 70, label: '8', kind: 'jogador' },
    { x: 68, y: 18, label: '9', kind: 'jogador' }, { x: 72, y: 50, label: '10', kind: 'jogador' },
    { x: 68, y: 82, label: '11', kind: 'jogador' },
  ],
  '4-4-2': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 25, y: 15, label: '2', kind: 'jogador' },
    { x: 22, y: 38, label: '3', kind: 'jogador' }, { x: 22, y: 62, label: '4', kind: 'jogador' },
    { x: 25, y: 85, label: '5', kind: 'jogador' }, { x: 48, y: 15, label: '6', kind: 'jogador' },
    { x: 45, y: 38, label: '7', kind: 'jogador' }, { x: 45, y: 62, label: '8', kind: 'jogador' },
    { x: 48, y: 85, label: '9', kind: 'jogador' }, { x: 70, y: 40, label: '10', kind: 'jogador' },
    { x: 70, y: 60, label: '11', kind: 'jogador' },
  ],
  '4-2-3-1': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 25, y: 15, label: '2', kind: 'jogador' },
    { x: 22, y: 38, label: '3', kind: 'jogador' }, { x: 22, y: 62, label: '4', kind: 'jogador' },
    { x: 25, y: 85, label: '5', kind: 'jogador' }, { x: 38, y: 38, label: '6', kind: 'jogador' },
    { x: 38, y: 62, label: '7', kind: 'jogador' }, { x: 58, y: 18, label: '8', kind: 'jogador' },
    { x: 60, y: 50, label: '10', kind: 'jogador' }, { x: 58, y: 82, label: '9', kind: 'jogador' },
    { x: 75, y: 50, label: '11', kind: 'jogador' },
  ],
  '3-5-2': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 22, y: 25, label: '2', kind: 'jogador' },
    { x: 20, y: 50, label: '3', kind: 'jogador' }, { x: 22, y: 75, label: '4', kind: 'jogador' },
    { x: 45, y: 12, label: '5', kind: 'jogador' }, { x: 42, y: 38, label: '6', kind: 'jogador' },
    { x: 42, y: 62, label: '7', kind: 'jogador' }, { x: 45, y: 88, label: '8', kind: 'jogador' },
    { x: 58, y: 50, label: '10', kind: 'jogador' }, { x: 72, y: 38, label: '9', kind: 'jogador' },
    { x: 72, y: 62, label: '11', kind: 'jogador' },
  ],
  '3-4-3': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 22, y: 25, label: '2', kind: 'jogador' },
    { x: 20, y: 50, label: '3', kind: 'jogador' }, { x: 22, y: 75, label: '4', kind: 'jogador' },
    { x: 45, y: 12, label: '5', kind: 'jogador' }, { x: 42, y: 38, label: '6', kind: 'jogador' },
    { x: 42, y: 62, label: '7', kind: 'jogador' }, { x: 45, y: 88, label: '8', kind: 'jogador' },
    { x: 68, y: 18, label: '9', kind: 'jogador' }, { x: 72, y: 50, label: '10', kind: 'jogador' },
    { x: 68, y: 82, label: '11', kind: 'jogador' },
  ],
  '4-1-4-1': [
    { x: 8, y: 50, label: '1', kind: 'goleiro' }, { x: 25, y: 15, label: '2', kind: 'jogador' },
    { x: 22, y: 38, label: '3', kind: 'jogador' }, { x: 22, y: 62, label: '4', kind: 'jogador' },
    { x: 25, y: 85, label: '5', kind: 'jogador' }, { x: 35, y: 50, label: '6', kind: 'jogador' },
    { x: 55, y: 15, label: '7', kind: 'jogador' }, { x: 52, y: 38, label: '8', kind: 'jogador' },
    { x: 52, y: 62, label: '9', kind: 'jogador' }, { x: 55, y: 85, label: '10', kind: 'jogador' },
    { x: 75, y: 50, label: '11', kind: 'jogador' },
  ],
};

export const CARD_MODELS = [
  { id: 'classica', label: 'Clássica', bg: '/assets/backgrounds/fundo-carta-escuro.svg' },
  { id: 'destaque', label: 'Destaque', bg: '/assets/backgrounds/fundo-carta-verde.svg' },
  { id: 'especial', label: 'Especial', bg: '/assets/backgrounds/fundo-carta-escuro.svg' },
  { id: 'desenvolvimento', label: 'Desenvolvimento', bg: '/assets/backgrounds/fundo-carta-claro.svg' },
];

export const KIT_TYPES: Record<string, string> = {
  titular: 'Titular', reserva: 'Reserva', treinamento: 'Treinamento', alternativo: 'Alternativo', goleiro: 'Goleiro',
};
