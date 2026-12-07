export type OpportunityCategory =
  | 'Job'
  | 'Intern'
  | 'Working Student'
  | 'Student Dormitory'
  | 'Volunteer';

export type ApplicationStatus =
  | 'Drafting'
  | 'Ready to Submit'
  | 'Submitted'
  | 'Interview / Review'
  | 'Offer / Accepted'
  | 'Archived';

export type DocumentStatus = 'Ready' | 'In Progress' | 'Missing';

export type ViewMode = 'overview' | 'board' | 'deadlines' | 'vault';

export type DeadlineUrgency =
  | 'overdue'
  | 'critical'
  | 'upcoming'
  | 'scheduled'
  | 'rolling'
  | 'completed';

export interface ApplicationDocument {
  id: string;
  name: string;
  status: DocumentStatus;
  versionLabel?: string;
  notes?: string;
}

export interface StatusUpdateEntry {
  id: string;
  date: string; // ISO string or YYYY-MM-DDTHH:mm
  status: ApplicationStatus;
  note: string;
}

export interface ApplicationItem {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  status: ApplicationStatus;
  location: string;
  deadline: string | null; // YYYY-MM-DD or null for rolling
  isRolling: boolean;
  compensationOrTerm: string; // e.g. "€18/hr · 16h/wk", "€360/mo warm", "Unpaid · Certificate"
  portalUrl?: string;
  contactPerson?: string;
  priorityOrder: number;
  notes: string;
  documents: ApplicationDocument[];
  updates: StatusUpdateEntry[];
  updatedAt: string;
}

export interface MasterDocument {
  id: string;
  name: string;
  categoryScope: OpportunityCategory | 'All';
  versionLabel: string;
  lastUpdated: string;
  status: DocumentStatus;
  summary: string;
}

export interface FilterState {
  search: string;
  category: OpportunityCategory | 'All';
  status: ApplicationStatus | 'All';
  urgency: 'all' | 'due_soon' | 'active';
}

export interface ApplicationFormValues {
  title: string;
  organization: string;
  category: OpportunityCategory;
  status: ApplicationStatus;
  location: string;
  deadline: string;
  isRolling: boolean;
  compensationOrTerm: string;
  portalUrl: string;
  contactPerson: string;
  notes: string;
  documentNames: string[];
}

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Job',
  'Intern',
  'Working Student',
  'Student Dormitory',
  'Volunteer',
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Drafting',
  'Ready to Submit',
  'Submitted',
  'Interview / Review',
  'Offer / Accepted',
  'Archived',
];

export const ACTIVE_STATUSES: ApplicationStatus[] = [
  'Drafting',
  'Ready to Submit',
  'Submitted',
  'Interview / Review',
];
