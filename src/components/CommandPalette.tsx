import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Undo2,
  X,
} from 'lucide-react';
import {
  ApplicationItem,
  FilterState,
  OPPORTUNITY_CATEGORIES,
  OpportunityCategory,
  ViewMode,
} from '../types/application';
import { CATEGORY_STAMPS } from '../utils/categoryTheme';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  applications: ApplicationItem[];
  onSelectApplication: (id: string) => void;
  onChangeView: (view: ViewMode) => void;
  onFilterCategory: (category: OpportunityCategory | 'All') => void;
  onFilterUrgency: (urgency: FilterState['urgency']) => void;
  onOpenNewModal: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onResetDemo: () => void;
}

interface CommandEntry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  onRun: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  applications,
  onSelectApplication,
  onChangeView,
  onFilterCategory,
  onFilterUrgency,
  onOpenNewModal,
  canUndo,
  onUndo,
  onResetDemo,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const commands = useMemo<CommandEntry[]>(() => {
    const actions: CommandEntry[] = [
      {
        id: 'act-new',
        group: 'ACTION',
        label: 'New Entry',
        hint: 'CREATE',
        icon: Plus,
        onRun: () => {
          onClose();
          onOpenNewModal();
        },
      },
      {
        id: 'filt-due-soon',
        group: 'FOCUS',
        label: 'Filter: Urgent Due Within 7 Days',
        hint: 'URGENT',
        icon: Clock,
        onRun: () => {
          onFilterCategory('All');
          onFilterUrgency('due_soon');
          onChangeView('board');
          onClose();
        },
      },
      {
        id: 'view-board',
        group: 'VIEW',
        label: 'Go to [ DECK ]',
        hint: 'SPLIT STAGE',
        icon: Layers,
        onRun: () => {
          onChangeView('board');
          onClose();
        },
      },
      {
        id: 'view-timeline',
        group: 'VIEW',
        label: 'Go to [ TIMELINE ]',
        hint: 'HORIZON',
        icon: Calendar,
        onRun: () => {
          onChangeView('deadlines');
          onClose();
        },
      },
      {
        id: 'view-vault',
        group: 'VIEW',
        label: 'Go to [ VAULT ]',
        hint: 'ARCHIVE',
        icon: FileText,
        onRun: () => {
          onChangeView('vault');
          onClose();
        },
      },
      ...(['All', ...OPPORTUNITY_CATEGORIES] as const).map((cat) => ({
        id: `cat-${cat}`,
        group: 'FILTER',
        label:
          cat === 'All'
            ? 'Show All Categories'
            : `Filter: ${CATEGORY_STAMPS[cat].stamp}`,
        icon: ArrowRight,
        onRun: () => {
          onFilterCategory(cat);
          onFilterUrgency('all');
          onChangeView('board');
          onClose();
        },
      })),
    ];

    if (canUndo) {
      actions.push({
        id: 'act-undo',
        group: 'ACTION',
        label: 'Undo Last Change',
        hint: '⌘Z',
        icon: Undo2,
        onRun: () => {
          onUndo();
          onClose();
        },
      });
    }

    actions.push({
      id: 'act-reset',
      group: 'ACTION',
      label: 'Reset Workspace to Sample Data',
      icon: RotateCcw,
      onRun: () => {
        onResetDemo();
        onClose();
      },
    });

    const appEntries: CommandEntry[] = applications.map((app) => ({
      id: `app-${app.id}`,
      group: 'DOSSIER',
      label: app.title,
      hint: `${app.organization} · ${CATEGORY_STAMPS[app.category].stamp}`,
      icon: ArrowRight,
      onRun: () => {
        onSelectApplication(app.id);
        onClose();
      },
    }));

    const all = [...actions, ...appEntries];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 12);

    return all
      .filter(
        (entry) =>
          entry.label.toLowerCase().includes(q) ||
          (entry.hint && entry.hint.toLowerCase().includes(q)) ||
          entry.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [
    applications,
    canUndo,
    onChangeView,
    onClose,
    onFilterCategory,
    onFilterUrgency,
    onOpenNewModal,
    onResetDemo,
    onSelectApplication,
    onUndo,
    query,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          commands.length === 0 ? 0 : (prev + 1) % commands.length
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          commands.length === 0
            ? 0
            : (prev - 1 + commands.length) % commands.length
        );
      } else if (e.key === 'Enter' && commands[activeIndex]) {
        e.preventDefault();
        commands[activeIndex].onRun();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, commands, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-[#141413]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 bg-[#F7F5F0] border-[1.5px] border-[#141413] shadow-[6px_6px_0px_#141413] w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b-[1.5px] border-[#141413] bg-[#EAE7E1]">
          <Search className="w-4 h-4 text-[#141413] shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dossiers, jump to DECK / TIMELINE / VAULT…"
            aria-label="Command search"
            className="flex-1 bg-transparent font-editorial text-[15px] text-[#141413] placeholder:text-[#68645E] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="hardware-btn p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-[#141413]/15">
          {commands.length === 0 ? (
            <div className="px-4 py-8 text-center font-editorial italic text-[14.5px] text-[#68645E]">
              No matching commands or dossiers.
            </div>
          ) : (
            commands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={cmd.onRun}
                  className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                    isHighlighted
                      ? 'bg-[#141413] text-[#F7F5F0]'
                      : 'bg-[#F7F5F0] text-[#141413] hover:bg-[#EAE7E1]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isHighlighted ? 'text-[#FF4D00]' : 'text-[#68645E]'
                      }`}
                    />
                    <span className="font-syne text-[13.5px] font-bold truncate">
                      {cmd.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {cmd.hint && (
                      <span
                        className={`font-editorial italic text-[12px] truncate max-w-[160px] ${
                          isHighlighted ? 'text-[#EAE7E1]' : 'text-[#68645E]'
                        }`}
                      >
                        {cmd.hint}
                      </span>
                    )}
                    <span
                      className={`font-tech text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                        isHighlighted
                          ? 'border-[#FF4D00] text-[#FF4D00]'
                          : 'border-[#141413] text-[#141413] bg-[#EAE7E1]'
                      }`}
                    >
                      {cmd.group}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
