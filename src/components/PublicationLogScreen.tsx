import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  MessageSquareText,
  PencilLine,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ModalSection,
  PUBLICATION_STATUSES,
  PublicationStatus,
  TalentItem,
} from '../types/talent';
import { formatIndonesianDate } from '../utils/formatters';
import { PublicationStatusBadge } from './StatusBadge';

interface PublicationLogScreenProps {
  talents: TalentItem[];
  onEditTalent: (talent: TalentItem, section?: ModalSection) => void;
  onChangePublicationStatus: (id: string, status: PublicationStatus) => void;
}

type PubFilter = 'Semua' | PublicationStatus;

export function PublicationLogScreen({
  talents,
  onEditTalent,
  onChangePublicationStatus,
}: PublicationLogScreenProps) {
  const [pubFilter, setPubFilter] = useState<PubFilter>('Semua');
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<PubFilter, number> = {
      Semua: talents.length,
      'Belum Tayang': 0,
      'Proses Edit': 0,
      'Sudah Tayang': 0,
    };
    for (const item of talents) {
      map[item.publicationStatus] += 1;
    }
    return map;
  }, [talents]);

  const filtered = useMemo(() => {
    return talents.filter((item) => {
      if (pubFilter !== 'Semua' && item.publicationStatus !== pubFilter) return false;
      return true;
    });
  }, [talents, pubFilter]);

  const handleCopyUrl = async (linkId: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLinkId(linkId);
      setTimeout(() => {
        setCopiedLinkId((current) => (current === linkId ? null : current));
      }, 1800);
    } catch {
      setCopiedLinkId(linkId);
      setTimeout(() => setCopiedLinkId(null), 1500);
    }
  };

  const filterOptions: PubFilter[] = ['Semua', ...PUBLICATION_STATUSES];

  return (
    <section aria-label="Log Publikasi dan Tautan Hasil" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-display text-slate-900">
            Log Publikasi & Liputan
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau catatan koordinasi lanjutan serta arsipkan tautan konten yang telah tayang.
          </p>
        </div>
      </div>

      {/* Filter Strip */}
      <div
        role="tablist"
        aria-label="Filter status publikasi"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        {filterOptions.map((option) => {
          const active = pubFilter === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setPubFilter(option)}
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
                {counts[option]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-12 text-center">
          <p className="text-base font-semibold font-display text-slate-900">
            Belum ada log publikasi di status ini
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Pilih status lain atau perbarui catatan publikasi pada salah satu talent.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((talent) => (
            <article
              key={talent.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold font-display text-slate-900 truncate">
                      {talent.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      <span>{talent.role}</span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span className="tabular-nums">
                        {formatIndonesianDate(talent.sessionDate)}
                      </span>
                    </p>
                  </div>
                  <PublicationStatusBadge status={talent.publicationStatus} />
                </div>

                <p className="mt-2.5 text-sm font-medium text-slate-800 leading-snug">
                  {talent.sessionTitle}
                </p>

                {/* Coordination Note */}
                <div className="mt-3.5 pt-3.5 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <MessageSquareText
                      className="w-3.5 h-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>Catatan Koordinasi Lanjutan</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    {talent.publicationNote ? (
                      talent.publicationNote
                    ) : (
                      <span className="text-slate-400 italic text-xs">
                        Belum ada catatan tindak lanjut pasca-acara.
                      </span>
                    )}
                  </p>
                </div>

                {/* Publication Links */}
                <div className="mt-3.5 pt-3.5 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>Tautan Konten / Liputan</span>
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {talent.publicationLinks.length} tautan
                    </span>
                  </div>

                  {talent.publicationLinks.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {talent.publicationLinks.map((link) => {
                        const isCopied = copiedLinkId === link.id;
                        return (
                          <li
                            key={link.id}
                            className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 last:border-b-0"
                          >
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-0 flex-1 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline inline-flex items-center gap-1.5 truncate min-h-[36px]"
                            >
                              <ExternalLink
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">{link.label || link.url}</span>
                            </a>

                            <button
                              type="button"
                              onClick={() => handleCopyUrl(link.id, link.url)}
                              aria-label={`Salin tautan ${link.label}`}
                              className="min-w-[36px] min-h-[36px] px-2 rounded-lg text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-emerald-700 font-medium">Tersalin</span>
                                </>
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-400 italic">
                      Belum ada tautan hasil publikasi yang disimpan.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <select
                  aria-label={`Ubah status publikasi ${talent.name}`}
                  value={talent.publicationStatus}
                  onChange={(e) =>
                    onChangePublicationStatus(
                      talent.id,
                      e.target.value as PublicationStatus
                    )
                  }
                  className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  {PUBLICATION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onEditTalent(talent, 'publikasi')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <PencilLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Perbarui Log</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
