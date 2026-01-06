
import { 
  BracImpactMetric,
  ReturneeAssistanceData,
  BeneficiaryPieData,
  CostSupportData,
  BracModalData
} from '../types';

export const bracImpactData: BracImpactMetric[] = [
  { id: 1, label: "Migrants Identified", value: "57,190", subtext: "Total identified" },
  { id: 2, label: "Assistance Received", value: "36,670", subtext: "Total beneficiaries" },
  { id: 3, label: "Financial Assistance", value: "9,364", subtext: "People supported" },
  { id: 4, label: "Amount Disbursed", value: "302M", subtext: "BDT Total" },
  { id: 5, label: "Psychosocial Counseling", value: "5,117", subtext: "Sessions provided" },
  { id: 6, label: "Career Counseling", value: "11,000", subtext: "People guided" },
];

export const bracBreakdownData: Record<number, BracModalData> = {
  1: {
    id: 1,
    title: "Migrants Identified",
    description: "Comprehensive breakdown of identified migrants including demographic, temporal, and geographical distribution.",
    charts: [
      {
        title: "Gender Distribution",
        chartType: "pie",
        data: [
          { name: "Men", value: 21658 },
          { name: "Women", value: 3822 }
        ]
      },
      {
        title: "Identification Trend (2018-2024)",
        chartType: "area", 
        data: [
           { name: "2018", value: 1540 },
           { name: "2019", value: 1890 },
           { name: "2020", value: 4500 },
           { name: "2021", value: 3200 },
           { name: "2022", value: 5100 },
           { name: "2023", value: 4800 },
           { name: "2024", value: 4450 }
        ],
        dataKey: "Identified"
      },
      {
        title: "Top 15 Countries of Return",
        chartType: "bar",
        layout: "vertical",
        data: [
          { name: "KSA", value: 8500 },
          { name: "Libya", value: 4200 },
          { name: "Malaysia", value: 2800 },
          { name: "UAE", value: 2100 },
          { name: "Oman", value: 1500 },
          { name: "Qatar", value: 1200 },
          { name: "Kuwait", value: 950 },
          { name: "Italy", value: 800 },
          { name: "Greece", value: 750 },
          { name: "Iraq", value: 600 },
          { name: "Lebanon", value: 550 },
          { name: "Maldives", value: 500 },
          { name: "Turkey", value: 400 },
          { name: "Jordan", value: 350 },
          { name: "Bahrain", value: 280 }
        ].sort((a,b) => b.value - a.value),
        dataKey: "Returnees"
      },
      {
        title: "Region (EU vs Non-EU)",
        chartType: "donut",
        data: [
          { name: "Non-EU", value: 22800 },
          { name: "EU", value: 2680 }
        ]
      }
    ]
  },
  2: {
    id: 2,
    title: "Assistance Received",
    description: "Distribution of immediate and short-term assistance provided to vulnerable returnees.",
    charts: [
      {
        title: "Type of Assistance",
        chartType: "pie",
        data: [
          { name: "Food & Water", value: 8500 },
          { name: "Medical Support", value: 4200 },
          { name: "Transport Home", value: 3100 },
          { name: "Temporary Shelter", value: 2450 }
        ]
      }
    ]
  },
  3: {
    id: 3,
    title: "Financial Assistance",
    description: "Categorization of financial grants provided for sustainable reintegration.",
    charts: [
      {
        title: "Grant Category",
        chartType: "donut",
        data: [
          { name: "Small Business", value: 2800 },
          { name: "Debt Repayment", value: 1200 },
          { name: "Medical Treatment", value: 950 },
          { name: "Education Support", value: 650 }
        ]
      }
    ]
  },
  4: {
    id: 4,
    title: "Amount Disbursed (BDT)",
    description: "Allocation of funds across different beneficiary categories (in Million BDT).",
    charts: [
      {
        title: "Disbursement by Sector",
        chartType: "bar",
        dataKey: "Million BDT",
        data: [
          { name: "Vulnerable Women", value: 45 },
          { name: "Sick Returnees", value: 35 },
          { name: "General Reintegration", value: 30 },
          { name: "Emergency Grants", value: 15 }
        ]
      }
    ]
  },
  5: {
    id: 5,
    title: "Psychosocial Counseling",
    description: "Assessment of trauma levels among returnees receiving counseling.",
    charts: [
      {
        title: "Trauma Assessment",
        chartType: "pie",
        data: [
          { name: "Severe Trauma", value: 1200 },
          { name: "Moderate Stress", value: 3500 },
          { name: "Mild Anxiety", value: 2800 },
          { name: "General Guidance", value: 1440 }
        ]
      }
    ]
  },
  6: {
    id: 6,
    title: "Career Counseling",
    description: "Preferred sectors for economic reintegration based on counseling sessions.",
    charts: [
      {
        title: "Preferred Sectors",
        chartType: "bar",
        dataKey: "Candidates",
        data: [
          { name: "Agriculture", value: 4500 },
          { name: "Small Trading", value: 3200 },
          { name: "Transport Service", value: 2100 },
          { name: "Technical Trade", value: 1500 },
          { name: "Service Sector", value: 800 }
        ]
      }
    ]
  }
};

export const returneeAssistanceData: ReturneeAssistanceData[] = [
  { year: 2018, identified: 1540, assisted: 1200 },
  { year: 2019, identified: 1890, assisted: 1560 },
  { year: 2020, identified: 4500, assisted: 3800 },
  { year: 2021, identified: 3200, assisted: 2900 },
  { year: 2022, identified: 5100, assisted: 4200 },
  { year: 2023, identified: 4800, assisted: 4100 },
  { year: 2024, identified: 5300, assisted: 4600 },
];

export const beneficiaryGenderData: BeneficiaryPieData[] = [
  { name: 'Men', value: 72 },
  { name: 'Women', value: 28 },
];

export const beneficiaryRegionData: BeneficiaryPieData[] = [
  { name: 'Non-EU', value: 85 },
  { name: 'EU', value: 15 },
];

export const costVsSupportData: CostSupportData[] = [
  { year: 2018, migrationCost: 350000, supportAmount: 25000 },
  { year: 2019, migrationCost: 380000, supportAmount: 28000 },
  { year: 2020, migrationCost: 400000, supportAmount: 45000 },
  { year: 2021, migrationCost: 420000, supportAmount: 50000 },
  { year: 2022, migrationCost: 450000, supportAmount: 55000 },
  { year: 2023, migrationCost: 480000, supportAmount: 60000 },
  { year: 2024, migrationCost: 520000, supportAmount: 75000 },
];
