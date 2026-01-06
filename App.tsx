import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  ComposedChart, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import MetricCard from './components/MetricCard';
import ChartCard from './components/ChartCard';
import Section from './components/Section';
import MetricDetailModal, { MetricDetailContent } from './components/MetricDetailModal';
import AboutModal from './components/AboutModal';
import BracImpactModal from './components/BracImpactModal';
import HeroSection from './components/HeroSection';

import { 
  overseasEmployment, 
  remittances, 
  deporteesPerYear, 
  deporteesByCountry, 
  womenEmployment, 
  womenEmploymentByCountry, 
  districtTotals 
} from './data/national';
import { asylumApplications } from './data/asylum';
import { euRoutesMonthly } from './data/routes';
import { 
  bracImpactData, 
  returneeAssistanceData, 
  beneficiaryGenderData, 
  beneficiaryRegionData, 
  costVsSupportData,
  bracBreakdownData
} from './data/brac';
import { BracModalData } from './types';

// Icons
const FullscreenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>
);
const ExitFullscreenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
);
const InfoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
);
const PauseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
);
const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
);

// Progress Circle Component
const ProgressCircle = ({ resetKey, colorClass = "stroke-white/40" }: { resetKey: number, colorClass?: string }) => (
  <svg className="w-4 h-4 -rotate-90 shrink-0 ml-2" viewBox="0 0 20 20">
    <circle
      cx="10"
      cy="10"
      r="8"
      stroke="currentColor"
      strokeWidth="2.5"
      fill="transparent"
      className="opacity-20"
    />
    <circle
      key={resetKey}
      cx="10"
      cy="10"
      r="8"
      stroke="currentColor"
      strokeWidth="2.5"
      fill="transparent"
      strokeDasharray="50.26"
      strokeDashoffset="50.26"
      className={`${colorClass} animate-[dash_10s_linear_forwards]`}
      strokeLinecap="round"
    />
  </svg>
);

const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
};

const COLORS = {
  primary: '#c026d3',
  secondary: '#00b4d8',
  accent: '#f59e0b',
  danger: '#e11d48',
  purple: '#9333ea',
  pink: '#db2777',
  cyan: '#0891b2',
  slate: '#475569'
};

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'employment', label: 'Overseas Employment' },
  { id: 'asylum', label: 'Asylum' },
  { id: 'deportations', label: 'Deportation' },
  { id: 'brac', label: 'BRAC Migration Programme' },
];

const SUB_TABS_EMPLOYMENT = [
  { id: 'national', label: 'National Trends' },
  { id: 'districts', label: 'Districts' },
  { id: 'women', label: 'Women Migration' },
  { id: 'routes', label: 'EU Routes' },
];

const AUTO_PLAY_INTERVAL = 10000; 

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeSubTab, setActiveSubTab] = useState('national');
  const [selectedBracData, setSelectedBracData] = useState<BracModalData | null>(null);
  const [heroModalContent, setHeroModalContent] = useState<MetricDetailContent | null>(null);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [routeType, setRouteType] = useState<'All' | 'Sea' | 'Land'>('All');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(true);
  const [progressResetKey, setProgressResetKey] = useState(0); 
  
  const tabsRef = useRef<HTMLDivElement>(null);

  const handleTabChange = useCallback((tabId: string, manual: boolean = false) => {
    setActiveTab(tabId);
    if (tabId === 'employment') setActiveSubTab('national');
    if (manual) setProgressResetKey(prev => prev + 1);
  }, []);

  const handleSubTabManualChange = (subTabId: string) => {
    setActiveSubTab(subTabId);
    if (isAutoPlayEnabled) setProgressResetKey(prev => prev + 1);
  };

  useEffect(() => {
    if (!isAutoPlayEnabled) return;

    const interval = setInterval(() => {
      if (activeTab === 'employment') {
        const subIndex = SUB_TABS_EMPLOYMENT.findIndex(s => s.id === activeSubTab);
        if (subIndex < SUB_TABS_EMPLOYMENT.length - 1) {
          setActiveSubTab(SUB_TABS_EMPLOYMENT[subIndex + 1].id);
          setProgressResetKey(prev => prev + 1);
          return;
        }
      }

      const currentIndex = TABS.findIndex(t => t.id === activeTab);
      const nextIndex = (currentIndex + 1) % TABS.length;
      const nextTabId = TABS[nextIndex].id;
      
      setActiveTab(nextTabId);
      if (nextTabId === 'employment') setActiveSubTab('national');
      setProgressResetKey(prev => prev + 1);
    }, AUTO_PLAY_INTERVAL);

    return () => clearInterval(interval);
  }, [activeTab, activeSubTab, isAutoPlayEnabled]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Fullscreen failed: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabsRef.current) {
      const scrollAmount = 200;
      tabsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // --- Derived Data for Charts ---
  const employmentRemittanceData = useMemo(() => {
    const map = new Map();
    overseasEmployment.forEach(d => map.set(d.year, { year: d.year, Employment: d.value }));
    remittances.forEach(d => {
      if (map.has(d.year)) {
        map.get(d.year).Remittances = d.value;
      } else {
        map.set(d.year, { year: d.year, Remittances: d.value });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.year - b.year);
  }, []);

  const recentTrendsData = useMemo(() => {
    const cutoffYear = new Date().getFullYear() - 12;
    return employmentRemittanceData.filter(d => d.year >= cutoffYear);
  }, [employmentRemittanceData]);

  const womenShareData = useMemo(() => {
    return womenEmployment.map(f => {
      const total = overseasEmployment.find(t => t.year === f.year)?.value || 0;
      return {
        year: f.year,
        share: total > 0 ? parseFloat(((f.value / total) * 100).toFixed(2)) : 0
      };
    }).filter(d => d.share > 0);
  }, []);

  const recentDeportations = useMemo(() => {
    const cutoffYear = new Date().getFullYear() - 10;
    return deporteesPerYear.filter(d => d.year >= cutoffYear);
  }, []);

  const womenDestinations = useMemo(() => {
    return womenEmploymentByCountry.map(d => ({
      country: d.country,
      total: d.total1991to2022 + d.y2023 + d.y2024 + d.tillMay2025
    })).sort((a, b) => b.total - a.total).slice(0, 10);
  }, []);

  const topDistricts = useMemo(() => {
    return [...districtTotals].sort((a, b) => b.total - a.total).slice(0, 20);
  }, []);

  const totalAsylumTrend = useMemo(() => {
    const yearTotals = new Map<number, number>();
    asylumApplications.forEach(d => {
      const current = yearTotals.get(d.year) || 0;
      yearTotals.set(d.year, current + d.applied);
    });
    return Array.from(yearTotals.entries())
      .map(([year, value]) => ({ year, value }))
      .sort((a, b) => a.year - b.year);
  }, []);

  const topAsylumCountries = useMemo(() => {
    const countryTotals = new Map<string, number>();
    asylumApplications.forEach(d => {
      const current = countryTotals.get(d.country) || 0;
      countryTotals.set(d.country, current + d.applied);
    });
    return Array.from(countryTotals.entries())
      .map(([country, value]) => ({ country, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, []);

  const allRoutesChartData = useMemo(() => {
    const routeMap = new Map<number, any>();
    euRoutesMonthly.forEach(routeData => {
      if (routeType !== 'All' && routeData.borderType !== routeType) return;
      const routeName = routeType === 'All' 
        ? `${routeData.route} (${routeData.borderType})`
        : routeData.route;
      Object.entries(routeData.monthly).forEach(([key, val]) => {
        const year = parseInt(key.slice(-4), 10);
        if (!isNaN(year)) {
          if (!routeMap.has(year)) routeMap.set(year, { year });
          const entry = routeMap.get(year);
          entry[routeName] = (entry[routeName] || 0) + val;
        }
      });
    });
    return Array.from(routeMap.values()).sort((a, b) => a.year - b.year);
  }, [routeType]);

  const routeLines = useMemo(() => {
    if (allRoutesChartData.length === 0) return [];
    return Object.keys(allRoutesChartData[0]).filter(k => k !== 'year');
  }, [allRoutesChartData]);

  const handleHeroClick = (type: 'employment' | 'remittance' | 'deportees' | 'women') => {
    let content: MetricDetailContent | null = null;
    const getLatest = (arr: any[]) => arr[arr.length - 1];
    switch(type) {
      case 'employment':
        const latestEmp = getLatest(overseasEmployment);
        content = {
          title: "Overseas Employment",
          description: "Latest annual figure for Bangladeshi workers deploying overseas.",
          subMetrics: [
            { label: "Year", value: latestEmp.year.toString() },
            { label: "Workers", value: formatNumber(latestEmp.value) },
            { label: "Growth", value: "Stable" }
          ],
          videoIds: ["0eMNa10zDHg"]
        };
        break;
      case 'remittance':
        const latestRemit = getLatest(remittances);
        content = {
          title: "Remittances Inflow",
          description: "Total remittances received through official channels.",
          subMetrics: [
            { label: "Year", value: latestRemit.year.toString() },
            { label: "Amount", value: `$${latestRemit.value.toFixed(2)} M` },
            { label: "Trend", value: "Increasing" }
          ],
          videoIds: ["q13qjS0o6Qk"] 
        };
        break;
      case 'deportees':
        const latestDep = getLatest(deporteesPerYear);
        content = {
          title: "Deported Workers",
          description: "Number of workers returned involuntarily.",
          subMetrics: [
            { label: "Year", value: latestDep.year.toString() },
            { label: "Returnees", value: formatNumber(latestDep.value) }
          ],
          videoIds: ["aXyYt5j_Qk4"]
        };
        break;
      case 'women':
        const latestWomenData = getLatest(womenEmployment);
        content = {
          title: "Women Migration",
          description: "Annual deployment of women workers.",
          subMetrics: [
            { label: "Year", value: latestWomenData.year.toString() },
            { label: "Workers", value: formatNumber(latestWomenData.value) }
          ],
          videoIds: ["8w1ZgYf_k5E"]
        };
        break;
    }
    setHeroModalContent(content);
  };

  return (
    <div className="min-h-screen bg-app-bg font-sans text-slate-900 pb-1">
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-sm">
        <div className="max-w-[95%] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <div className="relative inline-flex rounded-full h-3 w-3 bg-[#006a4e] items-center justify-center">
                 <div className="h-1.5 w-1.5 rounded-full bg-[#f42a41]"></div>
              </div>
            </div>
            <h1 className="font-bold text-lg tracking-tight text-slate-800">
              Bangladesh Migration Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsAboutModalOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-primary hover:bg-white/80 rounded-lg border border-transparent hover:border-slate-200 transition-all active:scale-95"
            >
              <InfoIcon />
              <span className="hidden md:inline">About Us</span>
            </button>
            <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block"></div>
            <button 
              onClick={toggleFullscreen}
              className="p-2 text-slate-500 hover:text-primary hover:bg-white/80 rounded-lg border border-transparent hover:border-slate-200 transition-all active:scale-95"
            >
              {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[95%] mx-auto px-4 pt-6">
        
        {/* Top-level Tabs */}
        <div className="flex items-center gap-2 mb-4">
          <button 
            onClick={() => setIsAutoPlayEnabled(!isAutoPlayEnabled)}
            className={`p-2.5 rounded-full border transition-all active:scale-95 ${
              isAutoPlayEnabled 
                ? 'bg-primary/10 border-primary/20 text-primary' 
                : 'bg-slate-100 border-slate-200 text-slate-400'
            }`}
            title={isAutoPlayEnabled ? "Pause Slideshow" : "Start Slideshow"}
          >
            {isAutoPlayEnabled ? <PauseIcon /> : <PlayIcon />}
          </button>

          <button 
            onClick={() => scrollTabs('left')}
            className="p-2 rounded-full bg-white/40 hover:bg-white/80 border border-white/50 text-slate-600 shadow-sm backdrop-blur-sm transition-all lg:hidden shrink-0 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>

          <div 
            ref={tabsRef}
            className="flex overflow-x-auto pb-2 scrollbar-hide border-b border-slate-200/50 w-full scroll-smooth"
          >
            <div className="flex gap-2 w-full md:justify-center">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id, true)}
                  className={`relative flex items-center whitespace-nowrap px-6 py-3 rounded-xl text-xs font-bold transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                      : 'bg-white/60 text-slate-500 hover:bg-white hover:text-slate-800 border border-white/50'
                  }`}
                >
                  <span className="relative z-10">{tab.label}</span>
                  {activeTab === tab.id && isAutoPlayEnabled && (
                    <ProgressCircle resetKey={progressResetKey} />
                  )}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={() => scrollTabs('right')}
            className="p-2 rounded-full bg-white/40 hover:bg-white/80 border border-white/50 text-slate-600 shadow-sm backdrop-blur-sm transition-all lg:hidden shrink-0 active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>

        <div className="animate-[fadeIn_0.4s_ease-out]">
          
          {activeTab === 'overview' && (
            <Section id="overview">
              <div className="col-span-1 md:col-span-2 lg:col-span-3">
                <HeroSection onMetricClick={handleHeroClick} />
              </div>
              
              <div className="col-span-1 md:col-span-2 lg:col-span-3 mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <ChartCard title="Migration & Economy (Last 12 Years)" meta="Comparison between workers leaving (left) and remittances (right)">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={recentTrendsData} margin={{ top: 10, right: 35, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorEmpOverview" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.1}/>
                            <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                        <YAxis 
                          yAxisId="left" 
                          tick={{fontSize: 11}} 
                          axisLine={false} 
                          tickLine={false} 
                          tickFormatter={(val) => val >= 1000 ? `${val/1000}k` : val} 
                        />
                        <YAxis 
                          yAxisId="right" 
                          orientation="right" 
                          tick={{fontSize: 11}} 
                          axisLine={false} 
                          tickLine={false} 
                          tickFormatter={(val) => `$${(val/1000).toFixed(1)}B`} 
                        />
                        <Tooltip />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '5px' }} />
                        <Area yAxisId="left" type="monotone" dataKey="Employment" fill="url(#colorEmpOverview)" stroke={COLORS.primary} strokeWidth={2} dot={false} />
                        <Line yAxisId="right" type="monotone" dataKey="Remittances" stroke={COLORS.secondary} strokeWidth={2} dot={false} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </ChartCard>
                  <ChartCard title="Recent Deportation Trend" meta="Forced returns over the last 10 years">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={recentDeportations} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                        <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
                        <Tooltip cursor={{fill: '#f1f5f9'}} />
                        <Bar dataKey="value" name="Returnees" fill={COLORS.danger} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </div>
              </div>
            </Section>
          )}

          {activeTab === 'employment' && (
            <div className="space-y-6">
              <div className="flex md:justify-center w-full">
                <div className="flex flex-wrap justify-center gap-2 p-1 bg-slate-100/50 rounded-xl border border-slate-200 w-fit mx-auto overflow-hidden">
                  {SUB_TABS_EMPLOYMENT.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => handleSubTabManualChange(sub.id)}
                      className={`relative flex items-center px-5 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all duration-300 ${
                        activeSubTab === sub.id 
                          ? 'bg-white text-primary shadow-sm scale-[1.02]' 
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <span className="relative z-10">{sub.label}</span>
                      {activeSubTab === sub.id && isAutoPlayEnabled && (
                        <ProgressCircle resetKey={progressResetKey} colorClass="stroke-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {activeSubTab === 'national' && (
                <Section id="employment-national">
                  <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <ChartCard title="Overseas Employment" meta="Total workers deployed annually (1976-2025)">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={overseasEmployment} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorEmpOnly" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.1}/>
                              <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                          <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                          <Tooltip formatter={(value: number) => [formatNumber(value), 'Workers']} />
                          <Area type="monotone" dataKey="value" name="Workers" stroke={COLORS.primary} fill="url(#colorEmpOnly)" strokeWidth={2} dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ChartCard>
                    <ChartCard title="Remittance Inflow" meta="Annual remittances in USD Million (1976-2025)">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={remittances} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                          <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={(val) => val >= 1000 ? `$${(val/1000).toFixed(0)}B` : val} />
                          <Tooltip formatter={(value: number) => [`$${(value/1000).toFixed(2)} Billion`, 'Remittance']} />
                          <Bar dataKey="value" name="Remittance" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>
                    <ChartCard title="Women Share of Migration" meta="Percentage of total overseas employment" fullWidth>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={womenShareData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                          <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}%`} />
                          <Tooltip formatter={(value: number) => [`${value}%`, 'Women Share']} />
                          <Line type="monotone" dataKey="share" stroke={COLORS.pink} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </div>
                </Section>
              )}

              {activeSubTab === 'districts' && (
                <Section id="employment-districts">
                  <ChartCard title="Top 20 Districts" meta="Total overseas employment" fullWidth>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topDistricts} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="district" tick={{fontSize: 10}} axisLine={false} tickLine={false} interval={0} angle={-45} textAnchor="end" />
                        <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                        <Tooltip cursor={{fill: '#f1f5f9'}} />
                        <Bar dataKey="total" name="Workers" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Section>
              )}

              {activeSubTab === 'women' && (
                <Section id="employment-women">
                  <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ChartCard title="Women Migration Trend" meta="Annual departures">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={womenEmployment} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorFem" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={COLORS.pink} stopOpacity={0.1}/>
                              <stop offset="95%" stopColor={COLORS.pink} stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                          <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                          <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                          <Tooltip />
                          <Area type="monotone" dataKey="value" name="Women Workers" stroke={COLORS.pink} fill="url(#colorFem)" strokeWidth={2} dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ChartCard>
                    <ChartCard title="Top Destinations (Women)" meta="Total since 1991">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart layout="vertical" data={womenDestinations} margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                          <XAxis type="number" tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                          <YAxis type="category" dataKey="country" width={80} tick={{fontSize: 11}} axisLine={false} tickLine={false} interval={0} />
                          <Tooltip cursor={{fill: '#f1f5f9'}} />
                          <Bar dataKey="total" name="Total Workers" fill={COLORS.pink} radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </div>
                </Section>
              )}

              {activeSubTab === 'routes' && (
                <Section id="employment-routes">
                  <ChartCard 
                    title="Detections by Route" 
                    meta="Monthly data aggregated annually"
                    fullWidth
                    className="h-[500px]"
                    controls={
                      <div className="flex bg-slate-100 rounded-lg p-1 gap-1">
                        {(['All', 'Sea', 'Land'] as const).map(type => (
                          <button
                            key={type}
                            onClick={() => setRouteType(type)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                              routeType === type 
                                ? 'bg-white text-slate-800 shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    }
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={allRoutesChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          {routeLines.map((route, index) => (
                            <linearGradient key={`grad-${route}`} id={`grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={Object.values(COLORS)[index % Object.values(COLORS).length]} stopOpacity={0.6}/>
                              <stop offset="95%" stopColor={Object.values(COLORS)[index % Object.values(COLORS).length]} stopOpacity={0.1}/>
                            </linearGradient>
                          ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                        <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                        {routeLines.map((route, index) => (
                          <Area 
                            key={route}
                            type="monotone" 
                            dataKey={route} 
                            stackId="1"
                            stroke={Object.values(COLORS)[index % Object.values(COLORS).length]} 
                            fill={`url(#grad-${index})`}
                            strokeWidth={2} 
                            connectNulls
                          />
                        ))}
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </Section>
              )}
            </div>
          )}

          {activeTab === 'asylum' && (
            <Section id="asylum">
              <div className="col-span-1 md:col-span-2 lg:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ChartCard title="Overall Asylum Trend" meta="Total applications per year (All Countries)" className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={totalAsylumTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorAsylum" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.purple} stopOpacity={0.1}/>
                          <stop offset="95%" stopColor={COLORS.purple} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Area type="monotone" dataKey="value" name="Total Applications" stroke={COLORS.purple} fill="url(#colorAsylum)" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Top 10 Destination Countries" meta="Cumulative applications (2000-2025)" className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={topAsylumCountries} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                      <XAxis type="number" tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                      <YAxis type="category" dataKey="country" width={90} tick={{fontSize: 11}} axisLine={false} tickLine={false} interval={0} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="value" name="Applications" fill={COLORS.secondary} radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            </Section>
          )}

          {activeTab === 'deportations' && (
            <Section id="deportations">
              <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <ChartCard title="Total Deportees per Year" meta="Annual trend of forced returns">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deporteesPerYear} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={(val) => val >= 1000 ? `${val/1000}k` : val} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="value" name="Deportees" fill={COLORS.danger} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Top Deportation Countries" meta="Cumulative totals by host country">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={deporteesByCountry.slice(0, 10).sort((a,b) => b.value - a.value)} margin={{ top: 0, right: 30, left: 30, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                      <XAxis type="number" tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={formatNumber} />
                      <YAxis type="category" dataKey="country" width={80} tick={{fontSize: 11}} axisLine={false} tickLine={false} interval={0} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="value" name="Deportees" fill={COLORS.accent} radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            </Section>
          )}

          {activeTab === 'brac' && (
            <Section 
              id="brac"
              action={
                <button 
                  onClick={() => setIsAboutModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold hover:bg-primary hover:text-white transition-all shadow-sm"
                >
                  <InfoIcon />
                  <span>About Migration Programme</span>
                </button>
              }
            >
              <div className="col-span-1 md:col-span-2 lg:col-span-3">
                <div id="brac-impact" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                  {bracImpactData.map((metric) => (
                    <MetricCard 
                      key={metric.id}
                      label={metric.label}
                      value={metric.value}
                      subtext={metric.subtext || ''}
                      onClick={() => setSelectedBracData(bracBreakdownData[metric.id])}
                    />
                  ))}
                </div>
              </div>
              <div id="brac-returnees" className="col-span-1 md:col-span-2 lg:col-span-3">
                <ChartCard title="Returnees Identified vs. Assistance" meta="Number of returnees supported over the years" fullWidth>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={returneeAssistanceData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Bar dataKey="identified" name="Identified" fill={COLORS.slate} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="assisted" name="Assisted" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className="col-span-1 md:col-span-2 lg:col-span-2 grid grid-cols-2 gap-2 sm:gap-4">
                <ChartCard title="Beneficiaries by Gender" meta="Men vs Women" className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={beneficiaryGenderData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                        {beneficiaryGenderData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.primary : COLORS.pink} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
                <ChartCard title="Regional Distribution" meta="EU vs Non-EU" className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={beneficiaryRegionData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                        {beneficiaryRegionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? COLORS.slate : COLORS.accent} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div id="brac-financial" className="col-span-1 md:col-span-2 lg:col-span-1">
                <ChartCard title="Migration Cost vs. Support" meta="Average comparison (BDT)" className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={costVsSupportData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{fontSize: 11}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11}} axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
                      <Tooltip />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="migrationCost" name="Migration Cost" stroke={COLORS.danger} strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="supportAmount" name="Support Received" stroke={COLORS.secondary} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            </Section>
          )}

        </div>

      </main>

      <footer className="max-w-[95%] mx-auto mt-12 mb-6 text-center">
        <p className="text-slate-500 text-xs font-medium">
          © <button onClick={() => setIsAboutModalOpen(true)} className="text-primary font-bold hover:underline">BRAC Migration Programme</button>
        </p>
      </footer>

      <MetricDetailModal isOpen={!!heroModalContent} onClose={() => setHeroModalContent(null)} content={heroModalContent} />
      <BracImpactModal isOpen={!!selectedBracData} onClose={() => setSelectedBracData(null)} data={selectedBracData} />
      <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} />

      <style>{`
        @keyframes dash {
          from { stroke-dashoffset: 50.26; }
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
};

export default App;