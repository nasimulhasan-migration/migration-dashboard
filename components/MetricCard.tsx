import React, { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: ReactNode;
  subtext?: string;
  change?: string; // e.g. "12.5%"
  trend?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
}

const MaximizeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

const TrendUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15"></polyline>
  </svg>
);

const TrendDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const MetricCard: React.FC<MetricCardProps> = ({ label, value, subtext, change, trend, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative group bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-white/50 shadow-sm transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] hover:border-primary/40' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="text-xs font-bold tracking-wider text-slate-500 uppercase">
          {label}
        </div>
        {onClick && (
          <div className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 bg-slate-50 rounded-md" title="View Details">
            <MaximizeIcon />
          </div>
        )}
      </div>
      
      <div className="flex flex-col xl:flex-row xl:items-center items-start gap-1 xl:gap-3 mb-1">
        <div className="text-2xl font-bold text-slate-900">
          {value}
        </div>

        {change && trend && (
          <div className={`
            flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border
            ${trend === 'up' 
              ? 'text-emerald-700 bg-emerald-50 border-emerald-100' 
              : trend === 'down'
                ? 'text-rose-700 bg-rose-50 border-rose-100'
                : 'text-slate-600 bg-slate-100'
            }
          `}>
            {trend === 'up' ? <TrendUpIcon /> : trend === 'down' ? <TrendDownIcon /> : null}
            {change}
          </div>
        )}
      </div>
        
      {subtext && (
        <div className="text-xs text-slate-400 font-medium">
          {subtext}
        </div>
      )}
    </div>
  );
};

export default MetricCard;