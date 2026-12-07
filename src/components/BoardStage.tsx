import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, RotateCcw } from 'lucide-react';
import {
  ApplicationItem,
  FilterState,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
} from '../types/application';
import {
  buildMechanicalProgressGlyphs,
  formatCompactCountdown,
  getDocumentReadiness,
  isImmediateDeadline,
} from '../utils/applicationLogic';
import { CATEGORY_STAMPS, MECHANICAL_STAGES } from '../utils/categoryTheme';

interface BoardStageProps {
  items: ApplicationItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  sortBy: 'priority' | 'deadline';
  onChangeSort: (sort: 'priority' | 'deadline') => void;
  filters: FilterState;
  categoryCounts: Record<OpportunityCategory | 'All', number>;
  onFilterCategory: (category: OpportunityCategory | 'All') => void;
  onFilterUrgency: (urgency: FilterState['urgency']) => void;
  onClearFilters: () => void;
}

function getShortStageLabel(item: ApplicationItem): string {
  const match = MECHANICAL_STAGES.find((k) => k.status === item.status);
  if (match) return match.label;
  if (item.status === 'Interview / Review') return '04 REVIEW';
  return 'ARCHIVE';
}

export const BoardStage: React.FC<BoardStageProps> = ({
  items,
  selectedId,
  onSelect,
  sortBy,
  onChangeSort,
  filters,
  categoryCounts,
  onFilterCategory,
  onFilterUrgency,
  onClearFilters,
}) => {
  const hasFilters =
    filters.category !== 'All' ||
    filters.urgency !== 'all' ||
    filters.search.trim().length > 0;

  return (
    <section aria-label="Application deck" data-testid="pipeline-board">
      {/* Compact Monospace Category & Sort Strip */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => onFilterCategory('All')}
            aria-pressed={filters.category === 'All'}
            className={`font-tech px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.03em] border-[1.5px] border-[#141413] transition-colors whitespace-nowrap ${
              filters.category === 'All'
                ? 'bg-[#141413] text-[#F7F5F0]'
                : 'bg-[#F7F5F0] text-[#68645E] hover:text-[#141413]'
            }`}
          >
            ALL [{categoryCounts.All}]
          </button>

          {OPPORTUNITY_CATEGORIES.map((cat) => {
            const active = filters.category === cat;
            const stamp = CATEGORY_STAMPS[cat];
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onFilterCategory(cat)}
                aria-pressed={active}
                className={`font-tech px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.03em] border-[1.5px] border-[#141413] transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#141413] text-[#F7F5F0]'
                    : 'bg-[#F7F5F0] text-[#68645E] hover:text-[#141413]'
                }`}
              >
                {stamp.stamp} [{count}]
              </button>
            );
          })}

          <button
            type="button"
            onClick={() =>
              onFilterUrgency(filters.urgency === 'due_soon' ? 'all' : 'due_soon')
            }
            aria-pressed={filters.urgency === 'due_soon'}
            className={`font-tech px-2 py-1 text-[10.5px] font-bold uppercase tracking-[0.03em] border-[1.5px] border-[#141413] transition-colors whitespace-nowrap ${
              filters.urgency === 'due_soon'
                ? 'bg-[#FF4D00] text-[#141413]'
                : 'bg-[#F7F5F0] text-[#68645E] hover:text-[#141413]'
            }`}
          >
            URGENT ≤7D
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="font-tech inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-bold uppercase border-[1.5px] border-[#141413] bg-[#F7F5F0] text-[#141413] hover:bg-[#141413] hover:text-[#F7F5F0] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>CLEAR</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onChangeSort(sortBy === 'priority' ? 'deadline' : 'priority')
            }
            className="hardware-btn font-tech inline-flex items-center gap-1.5 px-2.5 py-1 text-[10.5px] font-bold uppercase whitespace-nowrap"
          >
            <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
            <span>SORT: {sortBy === 'priority' ? 'PRIORITY' : 'DEADLINE'}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="concrete-card p-10 text-center">
          <p className="font-syne text-[18px] font-bold text-[#141413]">
            No entries match the active filter.
          </p>
          <p className="font-editorial italic text-[15px] text-[#68645E] mt-1">
            Reset filters or create a new opportunity entry to populate the deck.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="hardware-btn mt-4 px-4 py-2 font-tech text-[11.5px] font-bold uppercase"
            >
              RESET FILTERS
            </button>
          )}
        </div>
      ) : (
        /* Breathable 2-Column Staggered Index / Passport Card Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-4">
          {items.map((item, index) => {
            const isSelected = selectedId === item.id;
            const immediate = isImmediateDeadline(item);
            const isAccepted = item.status === 'Offer / Accepted';
            const readiness = getDocumentReadiness(item.documents);
            const allDocsReady = readiness.total > 0 && readiness.percentage === 100;
            const stamp = CATEGORY_STAMPS[item.category];
            const countdown = formatCompactCountdown(item);
            const glyphs = buildMechanicalProgressGlyphs(
              readiness.ready,
              readiness.total
            );
            const shortTerm = item.compensationOrTerm
              ? item.compensationOrTerm.split('·')[0].trim()
              : item.location;

            return (
              <motion.div
                key={item.id}
                layout
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={index % 2 === 1 ? 'sm:translate-y-2.5' : ''}
              >
                <button
                  type="button"
                  onClick={() => onSelect(item.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-5 flex flex-col justify-between min-h-[214px] ${
                    isSelected
                      ? 'concrete-card-active'
                      : 'concrete-card concrete-card-interactive'
                  }`}
                >
                  {/* 1. Top Bar: Monospace Category Stamp + Bold Countdown */}
                  <div>
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#141413]/15">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isSelected && (
                          <span
                            className="w-2 h-2 bg-[#FF4D00] border border-[#141413] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-tech text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#141413] truncate">
                          {stamp.stamp}
                        </span>
                      </div>

                      <span
                        className={`font-tech text-[11px] font-bold uppercase px-2 py-0.5 border border-[#141413] whitespace-nowrap shrink-0 ${
                          isAccepted
                            ? 'bg-[#C8F135] text-[#141413]'
                            : immediate
                            ? 'bg-[#FF4D00] text-[#141413]'
                            : 'bg-[#EAE7E1] text-[#141413]'
                        }`}
                      >
                        {countdown}
                      </span>
                    </div>

                    {/* 2. Center: Expressive Syne Title + Italic Newsreader Subtitle */}
                    <div className="mt-3.5">
                      <h3 className="font-syne text-[18px] font-bold text-[#141413] leading-[1.18] line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="font-editorial italic text-[14.5px] text-[#68645E] mt-1.5 truncate">
                        {item.organization} · {shortTerm}
                      </p>
                    </div>
                  </div>

                  {/* 3. Bottom: Segmented Mechanical Progress Bar + Stage Code */}
                  <div className="mt-5 pt-3 border-t border-[#141413]/15">
                    <div className="flex items-center justify-between gap-2 font-tech text-[10.5px] font-bold uppercase mb-2">
                      <span className="text-[#68645E]">
                        {getShortStageLabel(item)}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 border border-[#141413] ${
                          allDocsReady
                            ? 'bg-[#C8F135] text-[#141413]'
                            : 'bg-[#EAE7E1] text-[#141413]'
                        }`}
                      >
                        {glyphs} {readiness.ready}/{readiness.total} DOCS
                      </span>
                    </div>

                    <div
                      className="grid gap-1"
                      style={{
                        gridTemplateColumns: `repeat(${Math.max(
                          1,
                          item.documents.length
                        )}, minmax(0, 1fr))`,
                      }}
                      aria-hidden="true"
                    >
                      {item.documents.map((doc) => (
                        <span
                          key={doc.id}
                          className={`h-2 border border-[#141413] transition-colors duration-200 ${
                            doc.status === 'Ready'
                              ? allDocsReady
                                ? 'bg-[#C8F135]'
                                : 'bg-[#141413]'
                              : doc.status === 'In Progress'
                              ? 'bg-[#EAE7E1]'
                              : 'bg-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
};
