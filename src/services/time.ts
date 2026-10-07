const plural = (n: number, singular: string, pluralForm: string) => `${n} ${n === 1 ? singular : pluralForm}`;

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();

  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(diffMs / 86_400_000);

  if (minutes < 1) return 'agora mesmo';
  if (hours < 1) return `há ${plural(minutes, 'minuto', 'minutos')}`;
  if (days < 1) return `há ${plural(hours, 'hora', 'horas')}`;
  if (days < 30) return `há ${plural(days, 'dia', 'dias')}`;

  return new Date(isoString).toLocaleDateString('pt-BR');
}

export function getGreeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Bom dia,';
  if (h < 18) return 'Boa tarde,';
  return 'Boa noite,';
}

const pad = (n: number) => String(n).padStart(2, '0');
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

// Grupo do histórico ao qual uma data pertence
export function getDayGroup(isoString: string, now = new Date()): 'Hoje' | 'Ontem' | 'Esta semana' | 'Anteriores' {
  const diffDays = Math.round((startOfDay(now) - startOfDay(new Date(isoString))) / 86_400_000);
  if (diffDays <= 0) return 'Hoje';
  if (diffDays === 1) return 'Ontem';
  if (diffDays < 7) return 'Esta semana';
  return 'Anteriores';
}

// Texto curto do canto direito do histórico: hora para hoje, dia da semana ou data para o resto
export function formatHistoryTime(isoString: string, now = new Date()): string {
  const d = new Date(isoString);
  const group = getDayGroup(isoString, now);
  if (group === 'Hoje') return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (group === 'Ontem') return 'ontem';
  if (group === 'Esta semana') return DIAS_SEMANA[d.getDay()];
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}
