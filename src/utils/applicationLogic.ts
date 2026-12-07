import {
  APPLICATION_STATUSES,
  ApplicationDocument,
  ApplicationFormValues,
  ApplicationItem,
  ApplicationStatus,
  DeadlineUrgency,
  DocumentStatus,
  FilterState,
  OpportunityCategory,
} from '../types/application';

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
}

export function getDaysUntilDeadline(
  deadline: string | null,
  referenceDate: Date = new Date()
): number | null {
  if (!deadline) return null;
  const target = parseLocalDate(deadline);
  const today = startOfLocalDay(referenceDate);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getDeadlineUrgency(
  item: Pick<ApplicationItem, 'deadline' | 'isRolling' | 'status'>,
  referenceDate: Date = new Date()
): DeadlineUrgency {
  if (item.status === 'Offer / Accepted' || item.status === 'Archived') {
    return 'completed';
  }
  if (item.isRolling || !item.deadline) {
    return 'rolling';
  }
  const days = getDaysUntilDeadline(item.deadline, referenceDate);
  if (days === null) return 'rolling';
  if (days < 0) return 'overdue';
  if (days <= 7) return 'critical';
  if (days <= 21) return 'upcoming';
  return 'scheduled';
}

export function isImmediateDeadline(
  item: Pick<ApplicationItem, 'deadline' | 'isRolling' | 'status'>,
  referenceDate: Date = new Date()
): boolean {
  if (item.status === 'Offer / Accepted' || item.status === 'Archived') {
    return false;
  }
  if (item.isRolling || !item.deadline) {
    return false;
  }
  const days = getDaysUntilDeadline(item.deadline, referenceDate);
  return days !== null && days <= 3;
}

export function formatRelativeDeadline(
  item: Pick<ApplicationItem, 'deadline' | 'isRolling' | 'status'>,
  referenceDate: Date = new Date()
): string {
  if (item.status === 'Offer / Accepted') return 'Accepted';
  if (item.status === 'Archived') return 'Archived';
  if (item.isRolling || !item.deadline) return 'Rolling intake';

  const days = getDaysUntilDeadline(item.deadline, referenceDate);
  if (days === null) return 'Rolling intake';
  if (days < -1) return `${Math.abs(days)}d overdue`;
  if (days === -1) return '1d overdue';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `${days}d left`;
}

export function formatShortDate(dateStr: string | null): string {
  if (!dateStr) return 'Rolling';
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCompactCountdown(
  item: Pick<ApplicationItem, 'deadline' | 'isRolling' | 'status'>,
  referenceDate: Date = new Date()
): string {
  if (item.status === 'Offer / Accepted') return 'LOCKED';
  if (item.status === 'Archived') return 'ARCHIVED';
  if (item.isRolling || !item.deadline) return 'ROLLING';

  const days = getDaysUntilDeadline(item.deadline, referenceDate);
  if (days === null) return 'ROLLING';
  if (days < 0) {
    const absStr = String(Math.abs(days)).padStart(2, '0');
    return `-${absStr}D LATE`;
  }
  if (days === 0) return '00D TODAY';
  const dStr = String(days).padStart(2, '0');
  return `${dStr}D LEFT`;
}

export function buildMechanicalProgressGlyphs(ready: number, total: number): string {
  if (total <= 0) return '■■■■';
  const clampedReady = Math.max(0, Math.min(ready, total));
  return `${'■'.repeat(clampedReady)}${'□'.repeat(total - clampedReady)}`;
}

export function getCountdownParts(
  item: Pick<ApplicationItem, 'deadline' | 'isRolling' | 'status'>,
  referenceDate: Date = new Date()
): {
  days: number;
  hours: number;
  isRolling: boolean;
  isCompleted: boolean;
  isOverdue: boolean;
  formatted: string;
} {
  if (item.status === 'Offer / Accepted' || item.status === 'Archived') {
    return {
      days: 0,
      hours: 0,
      isRolling: false,
      isCompleted: true,
      isOverdue: false,
      formatted: item.status === 'Offer / Accepted' ? 'LOCKED' : 'ARCHIVED',
    };
  }
  if (item.isRolling || !item.deadline) {
    return {
      days: 0,
      hours: 0,
      isRolling: true,
      isCompleted: false,
      isOverdue: false,
      formatted: 'ROLLING',
    };
  }

  const [year, month, day] = item.deadline.split('-').map(Number);
  const cutoff = new Date(year, month - 1, day, 23, 59, 0, 0);
  const diffMs = cutoff.getTime() - referenceDate.getTime();
  const isOverdue = diffMs < 0;
  const absHours = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60));
  const days = Math.floor(absHours / 24);
  const hours = absHours % 24;
  const dStr = String(days).padStart(2, '0');
  const hStr = String(hours).padStart(2, '0');

  return {
    days,
    hours,
    isRolling: false,
    isCompleted: false,
    isOverdue,
    formatted: isOverdue ? `-${dStr}D : ${hStr}H` : `${dStr}D : ${hStr}H`,
  };
}

export function getDocumentReadiness(docs: ApplicationDocument[]): {
  ready: number;
  inProgress: number;
  missing: number;
  total: number;
  percentage: number;
} {
  const total = docs.length;
  if (total === 0) {
    return { ready: 0, inProgress: 0, missing: 0, total: 0, percentage: 100 };
  }
  let ready = 0;
  let inProgress = 0;
  let missing = 0;
  for (const doc of docs) {
    if (doc.status === 'Ready') ready += 1;
    else if (doc.status === 'In Progress') inProgress += 1;
    else missing += 1;
  }
  const percentage = Math.round((ready / total) * 100);
  return { ready, inProgress, missing, total, percentage };
}

export function filterApplications(
  items: ApplicationItem[],
  filters: FilterState,
  referenceDate: Date = new Date()
): ApplicationItem[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.category !== 'All' && item.category !== filters.category) {
      return false;
    }

    if (filters.status !== 'All' && item.status !== filters.status) {
      return false;
    }

    if (filters.urgency === 'active') {
      if (item.status === 'Archived' || item.status === 'Offer / Accepted') {
        return false;
      }
    } else if (filters.urgency === 'due_soon') {
      const urgency = getDeadlineUrgency(item, referenceDate);
      if (urgency !== 'overdue' && urgency !== 'critical') {
        return false;
      }
    }

    if (query.length > 0) {
      const haystack = [
        item.title,
        item.organization,
        item.category,
        item.location,
        item.status,
        item.notes,
        item.compensationOrTerm,
        ...item.documents.map((d) => d.name),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function sortApplications(
  items: ApplicationItem[],
  sortBy: 'priority' | 'deadline' | 'updated' = 'priority',
  referenceDate: Date = new Date()
): ApplicationItem[] {
  const copy = [...items];

  if (sortBy === 'priority') {
    return copy.sort((a, b) => a.priorityOrder - b.priorityOrder);
  }

  if (sortBy === 'deadline') {
    return copy.sort((a, b) => {
      const aDone = a.status === 'Offer / Accepted' || a.status === 'Archived';
      const bDone = b.status === 'Offer / Accepted' || b.status === 'Archived';
      if (aDone !== bDone) return aDone ? 1 : -1;

      const aDays = getDaysUntilDeadline(a.deadline, referenceDate);
      const bDays = getDaysUntilDeadline(b.deadline, referenceDate);

      if (aDays === null && bDays === null) return a.priorityOrder - b.priorityOrder;
      if (aDays === null) return 1;
      if (bDays === null) return -1;
      if (aDays !== bDays) return aDays - bDays;
      return a.priorityOrder - b.priorityOrder;
    });
  }

  return copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getNextStatus(current: ApplicationStatus): ApplicationStatus | null {
  const progressionOrder: ApplicationStatus[] = [
    'Drafting',
    'Ready to Submit',
    'Submitted',
    'Interview / Review',
    'Offer / Accepted',
  ];
  const idx = progressionOrder.indexOf(current);
  if (idx === -1 || idx === progressionOrder.length - 1) return null;
  return progressionOrder[idx + 1];
}

export function updateItemStatus(
  item: ApplicationItem,
  nextStatus: ApplicationStatus,
  note?: string,
  timestamp: string = new Date().toISOString()
): ApplicationItem {
  if (item.status === nextStatus && !note?.trim()) {
    return item;
  }

  const entryNote =
    note && note.trim().length > 0
      ? note.trim()
      : `Moved stage from ${item.status} to ${nextStatus}`;

  return {
    ...item,
    status: nextStatus,
    updatedAt: timestamp,
    updates: [
      {
        id: `upd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: timestamp,
        status: nextStatus,
        note: entryNote,
      },
      ...item.updates,
    ],
  };
}

export function appendStatusNote(
  item: ApplicationItem,
  note: string,
  timestamp: string = new Date().toISOString()
): ApplicationItem {
  const trimmed = note.trim();
  if (!trimmed) return item;
  return {
    ...item,
    updatedAt: timestamp,
    updates: [
      {
        id: `upd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: timestamp,
        status: item.status,
        note: trimmed,
      },
      ...item.updates,
    ],
  };
}

export function cycleDocumentStatus(status: DocumentStatus): DocumentStatus {
  if (status === 'Missing') return 'In Progress';
  if (status === 'In Progress') return 'Ready';
  return 'Missing';
}

export function updateDocumentInItem(
  item: ApplicationItem,
  docId: string,
  nextStatus: DocumentStatus,
  timestamp: string = new Date().toISOString()
): ApplicationItem {
  return {
    ...item,
    updatedAt: timestamp,
    documents: item.documents.map((doc) =>
      doc.id === docId ? { ...doc, status: nextStatus } : doc
    ),
  };
}

export function reorderApplicationsList(
  items: ApplicationItem[],
  draggedId: string,
  targetId: string
): ApplicationItem[] {
  if (draggedId === targetId) return items;
  const sorted = sortApplications(items, 'priority');
  const fromIdx = sorted.findIndex((i) => i.id === draggedId);
  const toIdx = sorted.findIndex((i) => i.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return items;

  const [moved] = sorted.splice(fromIdx, 1);
  sorted.splice(toIdx, 0, moved);

  return sorted.map((item, idx) => ({
    ...item,
    priorityOrder: idx + 1,
  }));
}

export function computePortfolioMetrics(
  items: ApplicationItem[],
  referenceDate: Date = new Date()
): {
  totalCount: number;
  activeCount: number;
  dueWithin7DaysCount: number;
  submittedOrInterviewCount: number;
  acceptedCount: number;
  totalDocsReady: number;
  totalDocsRequired: number;
  docReadinessPercent: number;
  nextCriticalItem: ApplicationItem | null;
  categoryCounts: Record<OpportunityCategory | 'All', number>;
} {
  let activeCount = 0;
  let dueWithin7DaysCount = 0;
  let submittedOrInterviewCount = 0;
  let acceptedCount = 0;
  let totalDocsReady = 0;
  let totalDocsRequired = 0;

  const categoryCounts: Record<OpportunityCategory | 'All', number> = {
    All: items.length,
    Job: 0,
    Intern: 0,
    'Working Student': 0,
    'Student Dormitory': 0,
    Volunteer: 0,
  };

  for (const item of items) {
    categoryCounts[item.category] += 1;

    if (item.status !== 'Archived' && item.status !== 'Offer / Accepted') {
      activeCount += 1;
    }
    if (item.status === 'Submitted' || item.status === 'Interview / Review') {
      submittedOrInterviewCount += 1;
    }
    if (item.status === 'Offer / Accepted') {
      acceptedCount += 1;
    }

    const urgency = getDeadlineUrgency(item, referenceDate);
    if (urgency === 'overdue' || urgency === 'critical') {
      dueWithin7DaysCount += 1;
    }

    if (item.status !== 'Archived') {
      const readiness = getDocumentReadiness(item.documents);
      totalDocsReady += readiness.ready;
      totalDocsRequired += readiness.total;
    }
  }

  const deadlineCandidates = sortApplications(
    items.filter(
      (i) =>
        i.status !== 'Archived' &&
        i.status !== 'Offer / Accepted' &&
        !i.isRolling &&
        i.deadline !== null
    ),
    'deadline',
    referenceDate
  );

  const nextCriticalItem = deadlineCandidates.length > 0 ? deadlineCandidates[0] : null;
  const docReadinessPercent =
    totalDocsRequired === 0 ? 100 : Math.round((totalDocsReady / totalDocsRequired) * 100);

  return {
    totalCount: items.length,
    activeCount,
    dueWithin7DaysCount,
    submittedOrInterviewCount,
    acceptedCount,
    totalDocsReady,
    totalDocsRequired,
    docReadinessPercent,
    nextCriticalItem,
    categoryCounts,
  };
}

export interface ValidationErrors {
  title?: string;
  organization?: string;
  deadline?: string;
  location?: string;
}

export function validateApplicationInput(values: ApplicationFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Opportunity title is required.';
  } else if (values.title.trim().length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  }

  if (!values.organization.trim()) {
    errors.organization = 'Organization or housing office is required.';
  }

  if (!values.location.trim()) {
    errors.location = 'Location or remote format is required.';
  }

  if (!values.isRolling && !values.deadline.trim()) {
    errors.deadline = 'Select a deadline date or mark as rolling intake.';
  }

  return errors;
}

export function getSuggestedDocumentsForCategory(category: OpportunityCategory): string[] {
  switch (category) {
    case 'Student Dormitory':
      return [
        'University Admission / Enrollment Certificate',
        'Passport / ID Copy',
        'Income / Financial Support Proof',
        'Short Personal Statement',
      ];
    case 'Working Student':
      return [
        'Curriculum Vitae (CV)',
        'Tailored Cover Letter',
        'Current Transcript of Records',
        'Enrollment Certificate (Immatrikulation)',
      ];
    case 'Intern':
      return [
        'Curriculum Vitae (CV)',
        'Cover Letter',
        'Transcript of Records',
        'Portfolio / GitHub Links',
      ];
    case 'Job':
      return [
        'Curriculum Vitae (CV)',
        'Cover Letter',
        'Reference Letters',
        'Work Samples / Portfolio',
      ];
    case 'Volunteer':
      return [
        'Motivation Note',
        'Curriculum Vitae (CV)',
        'Availability Schedule',
      ];
  }
}

export function isValidStatus(status: string): status is ApplicationStatus {
  return (APPLICATION_STATUSES as string[]).includes(status);
}

export function findApplicationsUsingMasterDoc(
  docName: string,
  categoryScope: OpportunityCategory | 'All',
  applications: ApplicationItem[]
): ApplicationItem[] {
  const normalized = docName.toLowerCase();
  const keywords = normalized
    .replace(/[()]/g, ' ')
    .split(/[\s/&,]+/)
    .filter((w) => w.length >= 3 && !['and', 'the', 'for', 'pack', 'template'].includes(w));

  return applications.filter((app) => {
    const docMatch = app.documents.some((appDoc) => {
      const appDocLower = appDoc.name.toLowerCase();
      if (appDocLower.includes(normalized) || normalized.includes(appDocLower)) {
        return true;
      }
      return keywords.some((kw) => appDocLower.includes(kw));
    });
    if (docMatch) return true;
    return categoryScope !== 'All' && app.category === categoryScope && app.status !== 'Archived';
  });
}
