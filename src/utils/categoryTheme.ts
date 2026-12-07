import { ApplicationStatus, OpportunityCategory } from '../types/application';

export interface CategoryStampConfig {
  code: string;
  stamp: string;
}

export const CATEGORY_STAMPS: Record<OpportunityCategory, CategoryStampConfig> = {
  'Student Dormitory': {
    code: 'DRM',
    stamp: 'DORMITORY',
  },
  'Working Student': {
    code: 'WRK',
    stamp: 'WORKING STUDENT',
  },
  Intern: {
    code: 'INT',
    stamp: 'INTERNSHIP',
  },
  Job: {
    code: 'JOB',
    stamp: 'JOB',
  },
  Volunteer: {
    code: 'VOL',
    stamp: 'VOLUNTEER',
  },
};

export interface MechanicalStageKey {
  code: string;
  label: string;
  status: ApplicationStatus;
}

export const MECHANICAL_STAGES: MechanicalStageKey[] = [
  { code: '01', label: '01 DRAFT', status: 'Drafting' },
  { code: '02', label: '02 READY', status: 'Ready to Submit' },
  { code: '03', label: '03 SENT', status: 'Submitted' },
  { code: '04', label: '04 OFFER', status: 'Offer / Accepted' },
];
