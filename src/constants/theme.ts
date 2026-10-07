// PALETA DE CORES — altere os valores aqui para mudar o visual do app inteiro
export const theme = {
  primary: '#0E6E58',
  primaryDark: '#0A5241',
  mint: '#4FBF96',
  mintSoft: '#E1F4EC',
  background: '#F4FAF7',
  surface: '#FFFFFF',
  textPrimary: '#14241F',
  textSecondary: '#5C6E68',
  textMuted: '#3E504A',
  border: '#DCEAE4',
  inputBorder: '#C9DDD5',
  divider: '#E1ECE7',
  infoBackground: '#E6F3ED',
  // Textos sobre o fundo verde do cabeçalho
  onPrimary: '#FFFFFF',
  onPrimarySoft: '#CDEFE2',
  onPrimaryMuted: '#9FDCC4',
  onPrimaryOverlay: 'rgba(255,255,255,0.12)',
  // Status de estoque: cor do ponto/barra, cor do texto e fundo do selo
  statusAvailable: '#2BB673',
  statusLow: '#E8A33D',
  statusUnavailable: '#E15554',
  statusAvailableText: '#16774A',
  statusLowText: '#8A5A12',
  statusUnavailableText: '#B23A39',
  statusAvailableBg: '#E1F5EA',
  statusLowBg: '#FBF0DD',
  statusUnavailableBg: '#FBE6E6',
  stockTrack: '#E6EFEB',
} as const;

// TIPOGRAFIA — fontes carregadas em App.tsx via @expo-google-fonts
export const fonts = {
  heading: 'Sora_500Medium',
  headingBold: 'Sora_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyBold: 'Inter_600SemiBold',
  mono: 'JetBrainsMono_500Medium',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;

// LIMIAR DE ESTOQUE — abaixo desse número o status vira "Estoque baixo"
export const STOCK_THRESHOLD_LOW = 20;
