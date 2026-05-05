import { Profile } from '@/domain/enums/profile';

export interface MetricsFilters {
  municipalityId?: string;
  startDate?: Date;
  endDate?: Date;
  profile?: Profile;
}

export interface MetricsData {
  totalProfessors: number;
  totalDisciplines: number;
  totalUnits: number;
  totalPlans: number;
  totalActivities: number;
  totalSlides: number;
  plansByDiscipline: Array<{ [key: string]: unknown; count: number }>;
  plansByArea: Array<{ [key: string]: unknown; count: number }>;
  activitiesByDiscipline: Array<{ [key: string]: unknown; count: number }>;
  activitiesByArea: Array<{ [key: string]: unknown; count: number }>;
  slidesByDiscipline: Array<{ [key: string]: unknown; count: number }>;
  slidesByArea: Array<{ [key: string]: unknown; count: number }>;
  generationTrend: Array<{ date: string; plans: number; activities: number; slides: number }>;
}

export interface MetricsPort {
  getMetrics(filters: MetricsFilters): Promise<MetricsData>;
}