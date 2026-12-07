import React from 'react';
import { motion } from 'motion/react';
import { Calendar } from 'lucide-react';
import { ApplicationItem } from '../types/application';
import {
  buildMechanicalProgressGlyphs,
  formatCompactCountdown,
  formatShortDate,
  getDocumentReadiness,
  isImmediateDeadline,
  sortApplications,
} from '../utils/applicationLogic';
import { CATEGORY_STAMPS } from '../utils/categoryTheme';

interface DeadlinesStageProps {
  items: ApplicationItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface DateTrackNode {
  key: string;
  dateLabel: string;
  subLabel: string;
  isImmediate: boolean;
  isCompleted: boolean;
  items: ApplicationItem[];
}

function formatMonthDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0);
  return date
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    .toUpperCase();
}

export const DeadlinesStage: React.FC<DeadlinesStageProps> = ({
  items,
  selectedId,
  onSelect,
}) => {
  const sorted = sortApplications(items, 'deadline');

  const dateMap = new Map<string, DateTrackNode>();
  const rollingItems: ApplicationItem[] = [];
  const completedItems: ApplicationItem[] = [];

  for (const item of sorted) {
    if (item.status === 'Offer / Accepted' || item.status === 'Archived') {
      completedItems.push(item);
    } else if (item.isRolling || !item.deadline) {
      rollingItems.push(item);
    } else {
      const existing = dateMap.get(item.deadline);
      const immediate = isImmediateDeadline(item);
      if (existing) {
        existing.items.push(item);
        existing.isImmediate = existing.isImmediate || immediate;
      } else {
        dateMap.set(item.deadline, {
          key: item.deadline,
          dateLabel: formatMonthDay(item.deadline),
          subLabel: formatCompactCountdown(item),
          isImmediate: immediate,
          isCompleted: false,
          items: [item],
        });
      }
    }
  }

  const trackNodes: DateTrackNode[] = Array.from(dateMap.values());

  if (rollingItems.length > 0) {
    trackNodes.push({
      key: 'rolling',
      dateLabel: 'ROLLING',
      subLabel: 'OPEN INTAKE',
      isImmediate: false,
      isCompleted: false,
      items: rollingItems,
    });
  }

  if (completedItems.length > 0) {
    trackNodes.push({
      key: 'completed',
      dateLabel: 'LOCKED',
      subLabel: `${completedItems.length} CONCLUDED`,
      isImmediate: false,
      isCompleted: true,
      items: completedItems,
    });
  }

  if (trackNodes.length === 0) {
    return (
      <div
        className="concrete-card p-10 text-center"
        data-testid="deadlines-stage"
      >
        <Calendar className="w-6 h-6 text-[#68645E] mx-auto mb-2" aria-hidden="true" />
        <p className="font-syne text-[17px] font-bold text-[#141413]">
          No deadlines on track.
        </p>
        <p className="font-editorial italic text-[15px] text-[#68645E] mt-1">
          Clear active filters or create an entry to plot its deadline horizon.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-x-auto pb-5"
      data-testid="deadlines-stage"
    >
      <div className="relative inline-flex gap-5 min-w-full pt-1">
        {/* Continuous Swiss Horizon Rule passing cleanly through square nodes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[10px] left-2 right-2 h-[1.5px] bg-[#141413] z-0"
        />

        {trackNodes.map((node) => (
          <section
            key={node.key}
            aria-label={`Timeline ${node.dateLabel}`}
            className="relative w-[275px] sm:w-[295px] shrink-0 flex flex-col"
          >
            {/* Date Milestone Node */}
            <div className="flex flex-col items-start gap-2 mb-4 relative z-10">
              <span
                aria-hidden="true"
                className={`w-3.5 h-3.5 border-[1.5px] border-[#141413] shrink-0 ${
                  node.isImmediate
                    ? 'bg-[#FF4D00]'
                    : node.isCompleted
                    ? 'bg-[#C8F135]'
                    : 'bg-[#141413]'
                }`}
              />
              <div className="flex items-center gap-2">
                <span className="font-syne text-[16px] font-extrabold text-[#141413]">
                  {node.dateLabel}
                </span>
                <span
                  className={`font-tech text-[10px] font-bold uppercase px-1.5 py-0.5 border border-[#141413] ${
                    node.isImmediate
                      ? 'bg-[#FF4D00] text-[#141413]'
                      : node.isCompleted
                      ? 'bg-[#C8F135] text-[#141413]'
                      : 'bg-[#F7F5F0] text-[#141413]'
                  }`}
                >
                  {node.subLabel}
                </span>
              </div>
            </div>

            {/* Cards Pinned to Milestone */}
            <div className="space-y-4">
              {node.items.map((item) => {
                const isSelected = selectedId === item.id;
                const readiness = getDocumentReadiness(item.documents);
                const allDocsReady =
                  readiness.total > 0 && readiness.percentage === 100;
                const stamp = CATEGORY_STAMPS[item.category];
                const glyphs = buildMechanicalProgressGlyphs(
                  readiness.ready,
                  readiness.total
                );
                const shortTerm = item.compensationOrTerm
                  ? item.compensationOrTerm.split('·')[0].trim()
                  : item.location;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left p-4 transition-all ${
                      isSelected
                        ? 'concrete-card-active'
                        : 'concrete-card concrete-card-interactive'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#141413]/15">
                      <span className="font-tech text-[10px] font-bold uppercase tracking-[0.06em] text-[#141413] truncate">
                        {stamp.stamp}
                      </span>
                      <span className="font-tech text-[10px] font-bold uppercase px-1.5 py-0.5 border border-[#141413] bg-[#EAE7E1] text-[#141413] shrink-0">
                        {item.status}
                      </span>
                    </div>

                    <div className="mt-3">
                      <h3 className="font-syne text-[16.5px] font-bold text-[#141413] leading-[1.2] line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="font-editorial italic text-[14px] text-[#68645E] mt-1 truncate">
                        {item.organization} · {shortTerm}
                      </p>
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-[#141413]/15">
                      <div className="flex items-center justify-between font-tech text-[10px] font-bold uppercase mb-1.5">
                        <span className="text-[#68645E]">
                          {formatShortDate(item.deadline)}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 border border-[#141413] ${
                            allDocsReady
                              ? 'bg-[#C8F135] text-[#141413]'
                              : 'bg-[#EAE7E1] text-[#141413]'
                          }`}
                        >
                          {glyphs} {readiness.ready}/{readiness.total}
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
                            className={`h-1.5 border border-[#141413] ${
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
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </motion.div>
  );
};
