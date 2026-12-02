import { TalentItem } from '../types/talent';

const SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return 'Tanggal belum diatur';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;

  const [year, month, day] = parts;
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  const dayName = SHORT_DAYS[dateObj.getUTCDay()];
  const monthName = SHORT_MONTHS[month - 1] ?? '';

  return `${dayName}, ${day} ${monthName} ${year}`;
}

export function extractStartTimeSortKey(timeStr: string): string {
  const match = timeStr.match(/(\d{1,2})[.:](\d{2})/);
  if (!match) return '99:99';
  const hh = match[1].padStart(2, '0');
  const mm = match[2].padStart(2, '0');
  return `${hh}:${mm}`;
}

export function sortTalentsBySchedule(talents: TalentItem[]): TalentItem[] {
  return [...talents].sort((a, b) => {
    const dateA = a.sessionDate || '9999-99-99';
    const dateB = b.sessionDate || '9999-99-99';
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    const timeA = extractStartTimeSortKey(a.sessionTime);
    const timeB = extractStartTimeSortKey(b.sessionTime);
    return timeA.localeCompare(timeB);
  });
}

export function buildShareableBriefText(talent: TalentItem): string {
  const dateLabel = formatIndonesianDate(talent.sessionDate);
  const points =
    talent.briefPoints.length > 0
      ? talent.briefPoints.map((p, idx) => `${idx + 1}. ${p}`).join('\n')
      : '- Belum ada poin brief tercatat';

  return [
    `*Brief Talent — ${talent.name}* (${talent.role})`,
    `Sesi: ${talent.sessionTitle}`,
    `Jadwal: ${dateLabel} · ${talent.sessionTime || 'Waktu belum diatur'}`,
    `Lokasi: ${talent.location || 'Lokasi menyusul'}`,
    `LO Penanggung Jawab: ${talent.loName || '-'}`,
    '',
    '*Poin Brief Utama:*',
    points,
    '',
    `*Kebutuhan Teknis:* ${talent.technicalNeeds || '-'}`,
  ].join('\n');
}
