export const colors = {
  bg: '#0E0B1F',
  bgElevated: '#1A1533',
  card: '#221B40',
  cardBorder: 'rgba(255,255,255,0.08)',
  text: '#F4F1FF',
  textSoft: '#B9B2D9',
  textMuted: '#7D76A3',
  accent: '#E8C27A', // warm gold
  accentInk: '#2A1E05',
  lavender: '#A99BFF',
  success: '#7FD8B4',
  danger: '#FF8A8A',
};

export const gradients = {
  night: ['#0E0B1F', '#1D1640', '#2C1F55'] as const,
  dawn: ['#3B2A6B', '#8E6BBF', '#E8B48A'] as const,
  calm: ['#1F3A5F', '#3D6E8F', '#7FB7BE'] as const,
  forest: ['#163A2E', '#2F6B4F', '#8DBF8B'] as const,
  ember: ['#3A1530', '#7A2E4A', '#E28F6A'] as const,
  gold: ['#F3D9A4', '#E8C27A', '#C99A4B'] as const,
};

export type GradientName = keyof typeof gradients;

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };
export const space = (n: number) => n * 4;

export const type = {
  hero: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -0.5, color: colors.text },
  title: { fontSize: 22, fontWeight: '700' as const, color: colors.text },
  subtitle: { fontSize: 17, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.textSoft },
  caption: { fontSize: 13, color: colors.textMuted },
};
