export type DatePresetKey = 'all' | 'today' | 'week' | 'month' | 'year';

export interface DatePresetOption {
  key: DatePresetKey;
  label: string;
  start_date?: string;
  end_date?: string;
}

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDatePresets(now = new Date()): DatePresetOption[] {
  const today = formatYmd(now);

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearStart = new Date(now.getFullYear(), 0, 1);

  return [
    { key: 'month', label: 'This Month', start_date: formatYmd(monthStart), end_date: today },
    { key: 'today', label: 'Today', start_date: today, end_date: today },
    { key: 'week', label: '7 Days', start_date: formatYmd(weekStart), end_date: today },
    { key: 'year', label: 'This Year', start_date: formatYmd(yearStart), end_date: today },
    { key: 'all', label: 'All Time' },
  ];
}
