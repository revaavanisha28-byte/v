import {
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Send,
  Sparkles,
  Tv,
  Video,
} from 'lucide-react';
import { PublicationStatus, TALENT_STATUSES, TalentStatus } from '../types/talent';

interface StatusStyle {
  bg: string;
  text: string;
  border: string;
  Icon: typeof Clock;
}

const TALENT_STATUS_STYLES: Record<TalentStatus, StatusStyle> = {
  'Menunggu Konfirmasi': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200/80',
    Icon: Clock,
  },
  'Brief Terkirim': {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200/80',
    Icon: Send,
  },
  'Draf Siap': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200/80',
    Icon: FileCheck2,
  },
  Selesai: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200/80',
    Icon: CheckCircle2,
  },
};

const PUBLICATION_STATUS_STYLES: Record<PublicationStatus, StatusStyle> = {
  'Belum Tayang': {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    Icon: Video,
  },
  'Proses Edit': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200/80',
    Icon: Sparkles,
  },
  'Sudah Tayang': {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200/80',
    Icon: Tv,
  },
};

export function TalentStatusBadge({
  status,
  onChange,
}: {
  status: TalentStatus;
  onChange?: (next: TalentStatus) => void;
}) {
  const style = TALENT_STATUS_STYLES[status];
  const Icon = style.Icon;

  if (!onChange) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${style.bg} ${style.text} ${style.border}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <div className="relative inline-flex items-center shrink-0">
      <Icon
        className={`w-3.5 h-3.5 absolute left-2.5 pointer-events-none ${style.text}`}
        aria-hidden="true"
      />
      <select
        aria-label={`Ubah status talent (${status})`}
        value={status}
        onChange={(e) => onChange(e.target.value as TalentStatus)}
        className={`appearance-none cursor-pointer pl-7 pr-7 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${style.bg} ${style.text} ${style.border}`}
      >
        {TALENT_STATUSES.map((opt) => (
          <option key={opt} value={opt} className="bg-white text-slate-900">
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        className={`w-3.5 h-3.5 absolute right-2 pointer-events-none ${style.text}`}
        aria-hidden="true"
      />
    </div>
  );
}

export function PublicationStatusBadge({ status }: { status: PublicationStatus }) {
  const style = PUBLICATION_STATUS_STYLES[status];
  const Icon = style.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${style.bg} ${style.text} ${style.border}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
