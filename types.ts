
export interface AnnualData {
  year: number;
  value: number;
}

export interface CountryData {
  country: string;
  value: number;
}

export interface WomenCountryData {
  country: string;
  total1991to2022: number;
  y2023: number;
  y2024: number;
  tillMay2025: number;
}

export interface DistrictData {
  district: string;
  total: number;
}

export interface AsylumData {
  year: number;
  country: string;
  applied: number;
}

export interface RouteMonthlyData {
  route: string;
  borderType: string;
  nationality: string;
  monthly: Record<string, number>;
}

export interface BracImpactMetric {
  id: number;
  label: string;
  value: string;
  subtext?: string;
}

export interface ReturneeAssistanceData {
  year: number;
  identified: number;
  assisted: number;
}

export interface BeneficiaryPieData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface CostSupportData {
  year: number;
  migrationCost: number;
  supportAmount: number;
}

// New interfaces for BRAC breakdown modals
export interface BreakdownData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface BracChartConfig {
  title: string;
  chartType: 'bar' | 'pie' | 'donut' | 'line' | 'area';
  data: BreakdownData[];
  dataKey?: string; // Label for tooltip or Y-axis
  layout?: 'horizontal' | 'vertical'; // Specifically for bar charts
}

export interface BracModalData {
  id: number;
  title: string;
  description: string;
  charts: BracChartConfig[];
}
