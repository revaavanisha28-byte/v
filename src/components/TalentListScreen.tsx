import { Flag, PencilLine, Plus, RotateCcw, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ModalSection,
  TALENT_STATUSES,
  TalentItem,
  TalentStatus,
} from '../types/talent';
import { formatIndonesianDate } from '../utils/formatters';
import { TalentStatusBadge } from './StatusBadge';

interface TalentListScreenProps {
  talents: TalentItem[];
  onChangeStatus: (id: string, status: TalentStatus) => void;
  onToggleFollowUp: (id: string) => void;
  onEditTalent: (talent: TalentItem, section?: ModalSection) => void;
  onAddTalent: () => void;
  onResetSampleData: () => void;
}

type FilterOption = 'Semua' | TalentStatus;

export function TalentListScreen({
  talents,
  onChangeStatus,
  onToggleFollowUp,
  onEditTalent,
  onAddTalent,
  onResetSampleData,
}: TalentListScreenProps) {
  const [statusFilter, setStatusFilter] = useState<FilterOption>('Semua');
  const [onlyFollowUp, setOnlyFollowUp] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const counts = useMemo(() => {
    const map: Record<FilterOption, number> = {
      Semua: talents.length,
      'Menunggu Konfirmasi': 0,
      'Brief Terkirim': 0,
      'Draf Siap': 0,
      Selesai: 0,
    };
    let followUp = 0;
    for (const item of talents) {
      map[item.status] += 1;
      if (item.needsFollowUp) followUp += 1;
    }
    return { byStatus: map, followUp };
  }, [talents]);

  const filteredTalents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return talents.filter((item) => {
      if (statusFilter !== 'Semua' && item.status !== statusFilter) return false;
      if (onlyFollowUp && !item.needsFollowUp) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.affiliation.toLowerCase().includes(q) ||
        item.sessionTitle.toLowerCase().includes(q) ||
        item.loName.toLowerCase().includes(q)
      );
    });
  }, [talents, statusFilter, onlyFollowUp, searchQuery]);

  const filterButtons: FilterOption[] = ['Semua', ...TALENT_STATUSES];

  return (
    <section aria-label="Daftar dan Status Talent" className="space-y-4">
      {/* Compact Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3">
          <p className="text-xs font-medium text-slate-500">Total Talent</p>
          <p className="mt-1 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {counts.byStatus.Semua}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyFollowUp((prev) => !prev)}
          className={`text-left rounded-2xl px-4 py-3 border transition-colors cursor-pointer min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            onlyFollowUp
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-white border-slate-200/90 hover:bg-slate-50 text-slate-900'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600">Perlu Follow-Up</span>
            <Flag
              className={`w-3.5 h-3.5 shrink-0 ${
                onlyFollowUp || counts.followUp > 0 ? 'text-amber-600' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 text-2xl font-bold font-display tabular-nums">
            {counts.followUp}
          </p>
        </button>

        <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3">
          <p className="text-xs font-medium text-slate-500">Brief & Draf Siap</p>
          <p className="mt-1 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {counts.byStatus['Brief Terkirim'] + counts.byStatus['Draf Siap']}
          </p>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3">
          <p className="text-xs font-medium text-slate-500">Selesai Tampil</p>
          <p className="mt-1 text-2xl font-bold font-display text-slate-900 tabular-nums">
            {counts.byStatus.Selesai}
          </p>
        </div>
      </div>

      {/* Search & Filter Rail */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama talent, peran, sesi, atau LO..."
              aria-label="Cari talent"
              className="w-full min-h-[44px] pl-10 pr-10 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyFollowUp((prev) => !prev)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                onlyFollowUp
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Prioritas Follow-Up ({counts.followUp})</span>
            </button>

            <button
              type="button"
              onClick={onResetSampleData}
              title="Kembalikan data contoh awal"
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset Contoh</span>
            </button>
          </div>
        </div>

        {/* Horizontal Filter Pill Strip */}
        <div
          role="tablist"
          aria-label="Filter status talent"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {filterButtons.map((option) => {
            const active = statusFilter === option;
            const count = counts.byStatus[option];
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(option)}
                className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100/70'
                }`}
              >
                <span>{option}</span>
                <span
                  className={`ml-1.5 tabular-nums ${
                    active ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Talent Cards Grid */}
      {filteredTalents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-12 text-center">
          <p className="text-base font-semibold font-display text-slate-900">
            Tidak ada talent yang sesuai filter
          </p>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Ubah kata kunci pencarian, matikan filter follow-up, atau tambahkan talent baru untuk kegiatan ini.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {(statusFilter !== 'Semua' || onlyFollowUp || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Semua');
                  setOnlyFollowUp(false);
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Tampilkan Semua
              </button>
            )}
            <button
              type="button"
              onClick={onAddTalent}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Talent</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTalents.map((talent) => (
            <article
              key={talent.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-colors hover:border-slate-300"
            >
              <div>
                {/* Card Header: Name + Single Status Control */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold font-display text-slate-900 truncate">
                      {talent.name}
                    </h2>
                    {/* Unboxed clean metadata with typographic separator */}
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      <span>{talent.role}</span>
                      {talent.affiliation && (
                        <>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{talent.affiliation}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <TalentStatusBadge
                    status={talent.status}
                    onChange={(nextStatus) => onChangeStatus(talent.id, nextStatus)}
                  />
                </div>

                {/* Session & Schedule Line */}
                <div className="mt-3.5 pt-3.5 border-t border-slate-100 space-y-1.5">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">
                    {talent.sessionTitle}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    <span>{formatIndonesianDate(talent.sessionDate)}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{talent.sessionTime || 'Waktu menyusul'}</span>
                    {talent.loName && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="text-slate-600">{talent.loName}</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Brief Preview */}
                <div className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {talent.briefPoints.length > 0 ? (
                    <p className="line-clamp-2">
                      <span className="font-medium text-slate-700">Brief: </span>
                      {talent.briefPoints[0]}
                    </p>
                  ) : (
                    <p className="text-slate-400 italic text-xs">
                      Belum ada catatan poin brief.
                    </p>
                  )}
                </div>

                {/* Follow-Up Priority Notice (subtle surface, no thick left border) */}
                {talent.needsFollowUp && (
                  <div className="mt-3 rounded-xl bg-amber-50/90 px-3 py-2 flex items-start gap-2">
                    <Flag
                      className="w-3.5 h-3.5 text-amber-700 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="text-xs text-amber-900 leading-snug">
                      <span className="font-semibold">Perlu Follow-Up</span>
                      {talent.followUpNote ? (
                        <span className="text-amber-800"> — {talent.followUpNote}</span>
                      ) : (
                        <span className="text-amber-800"> — Segera hubungi talent.</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Card Action Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFollowUp(talent.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    talent.needsFollowUp
                      ? 'bg-amber-100/80 text-amber-900 hover:bg-amber-200/70'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{talent.needsFollowUp ? 'Selesai Follow-Up' : 'Tandai Follow-Up'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEditTalent(talent, 'umum')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <PencilLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Detail & Ubah</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
