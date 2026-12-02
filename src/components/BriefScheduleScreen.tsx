import {
  Check,
  Clock,
  Copy,
  Flag,
  MapPin,
  PencilLine,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ModalSection, TalentItem } from '../types/talent';
import {
  buildShareableBriefText,
  formatIndonesianDate,
  sortTalentsBySchedule,
} from '../utils/formatters';
import { TalentStatusBadge } from './StatusBadge';

interface BriefScheduleScreenProps {
  talents: TalentItem[];
  onEditTalent: (talent: TalentItem, section?: ModalSection) => void;
  onToggleFollowUp: (id: string) => void;
}

export function BriefScheduleScreen({
  talents,
  onEditTalent,
  onToggleFollowUp,
}: BriefScheduleScreenProps) {
  const [filterMode, setFilterMode] = useState<'semua' | 'followup' | 'aktif'>('semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sortedAndFiltered = useMemo(() => {
    const ordered = sortTalentsBySchedule(talents);
    return ordered.filter((item) => {
      if (filterMode === 'followup') return item.needsFollowUp;
      if (filterMode === 'aktif') return item.status !== 'Selesai';
      return true;
    });
  }, [talents, filterMode]);

  const handleCopyBrief = async (talent: TalentItem) => {
    const text = buildShareableBriefText(talent);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(talent.id);
      setTimeout(() => {
        setCopiedId((current) => (current === talent.id ? null : current));
      }, 2000);
    } catch {
      // Fallback silent if clipboard permission blocked
      setCopiedId(talent.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <section aria-label="Ringkasan Brief dan Jadwal Tampil" className="space-y-4">
      {/* Screen Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-display text-slate-900">
            Brief & Jadwal Tampil
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Diurutkan berdasarkan tanggal dan jam sesi untuk pengecekan cepat di lapangan.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter jadwal tampil"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'semua'}
            onClick={() => setFilterMode('semua')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'semua'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({talents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'aktif'}
            onClick={() => setFilterMode('aktif')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'aktif'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Belum Tampil ({talents.filter((t) => t.status !== 'Selesai').length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'followup'}
            onClick={() => setFilterMode('followup')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'followup'
                ? 'bg-white text-amber-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Follow-Up ({talents.filter((t) => t.needsFollowUp).length})
          </button>
        </div>
      </div>

      {/* Schedule & Brief Cards */}
      {sortedAndFiltered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-12 text-center">
          <p className="text-base font-semibold font-display text-slate-900">
            Tidak ada jadwal di kategori ini
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Pilih tab Semua untuk melihat seluruh rangkaian jadwal tampil dan ringkasan brief.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sortedAndFiltered.map((talent) => {
            const isCopied = copiedId === talent.id;
            return (
              <article
                key={talent.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Time & Location Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-700 tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-blue-700 font-semibold">
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {formatIndonesianDate(talent.sessionDate)} ·{' '}
                          {talent.sessionTime || 'Waktu menyusul'}
                        </span>
                      </span>
                      {talent.location && (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{talent.location}</span>
                        </span>
                      )}
                    </div>

                    <TalentStatusBadge status={talent.status} />
                  </div>

                  {/* Talent & Session Identity */}
                  <div className="mt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold font-display text-slate-900">
                        {talent.name}
                      </h3>
                      <span className="text-xs font-medium text-slate-500 shrink-0">
                        {talent.role}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {talent.sessionTitle}
                    </p>
                    {talent.loName && (
                      <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span>Penanggung jawab: {talent.loName}</span>
                      </p>
                    )}
                  </div>

                  {/* Brief Points */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-700">
                      Poin Brief Utama
                    </p>
                    {talent.briefPoints.length > 0 ? (
                      <ul className="mt-2 space-y-1.5">
                        {talent.briefPoints.map((point, index) => (
                          <li
                            key={`${talent.id}-bp-${index}`}
                            className="text-sm text-slate-600 flex items-start gap-2 leading-relaxed"
                          >
                            <span
                              className="text-xs font-mono text-slate-400 mt-1 tabular-nums shrink-0"
                              aria-hidden="true"
                            >
                              {index + 1}.
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1.5 text-xs text-slate-400 italic">
                        Poin brief belum diisi. Ketuk Edit Brief untuk menambahkan.
                      </p>
                    )}
                  </div>

                  {/* Technical Needs */}
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-start gap-2">
                    <Wrench
                      className="w-4 h-4 text-slate-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="text-xs leading-relaxed">
                      <span className="font-semibold text-slate-700">Kebutuhan Teknis: </span>
                      <span className="text-slate-600">
                        {talent.technicalNeeds || 'Belum ada catatan kebutuhan teknis.'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyBrief(talent)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isCopied
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'text-slate-700 bg-slate-100 hover:bg-slate-200/70'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Brief Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Salin Brief</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFollowUp(talent.id)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        talent.needsFollowUp
                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200/80'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{talent.needsFollowUp ? 'Perlu Follow-Up' : 'Tandai'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditTalent(talent, 'brief')}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit Brief</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
