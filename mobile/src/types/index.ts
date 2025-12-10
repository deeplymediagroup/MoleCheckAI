// Type definitions for MoleCheck AI Mobile App

export type SubscriptionStatus = 'FREE' | 'PREMIUM';

export type Relation = 'SELF' | 'SPOUSE' | 'PARENT' | 'CHILD' | 'OTHER';

export type ReminderFrequency = 'MONTHLY' | 'QUARTERLY' | 'CUSTOM';

export type RiskLevel = 'LOW' | 'MONITOR' | 'SEE_DERMATOLOGIST';

export interface User {
  id: string;
  email: string;
  name?: string;
  birthYear?: number;
  isCaregiver: boolean;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
}

export interface Profile {
  id: string;
  userId: string;
  label: string;
  relation: Relation;
  notes?: string;
  lesions?: Lesion[];
}

export interface Lesion {
  id: string;
  profileId: string;
  label: string;
  locationHint?: string;
  isSingleMole: boolean;
  createdAt: string;
  photos?: LesionPhoto[];
}

export interface LesionPhoto {
  id: string;
  lesionId: string;
  imageUrl: string;
  takenAt: string;
  note?: string;
  aiRiskLevel?: RiskLevel;
  aiSummaryTitle?: string;
  aiSummaryMessage?: string;
  abcdeJson?: string;
}

export interface Reminder {
  id: string;
  profileId: string;
  lesionId?: string;
  title: string;
  frequency: ReminderFrequency;
  nextAt: string;
  createdAt: string;
  profile?: Profile;
  lesion?: Lesion;
}

export interface AIResult {
  riskLevel: 'low' | 'monitor' | 'see_dermatologist';
  title: string;
  message: string;
  abcdeFlags?: {
    asymmetry: boolean;
    border: boolean;
    color: boolean;
    diameter: boolean;
    evolving: boolean;
  };
}

export interface DoctorReport {
  id: string;
  profileId: string;
  generatedAt: string;
  reportData?: any;
}
