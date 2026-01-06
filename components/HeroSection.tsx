
import React from 'react';
import MetricCard from './MetricCard';
import { 
  overseasEmployment, 
  remittances, 
  deporteesPerYear, 
  womenEmployment 
} from '../data/national';

// Helper for formatting numbers
const formatNumber = (num: number) => {
  if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
};

interface HeroSectionProps {
  onMetricClick: (type: 'employment' | 'remittance' | 'deportees' | 'women') => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onMetricClick }) => {
  
  const calculateTrend = (data: any[]) => {
    if (data.length < 2) return { value: data[0], change: null, trend: null };
    const current = data[data.length - 1];
    const previous = data[data.length - 2];
    const change = current.value - previous.value;
    const pct = ((change / previous.value) * 100);
    
    return {
      value: current,
      change: `${Math.abs(pct).toFixed(1)}%`,
      trend: change >= 0 ? 'up' : 'down'
    };
  };

  const empData = calculateTrend(overseasEmployment);
  const remitData = calculateTrend(remittances);
  const depData = calculateTrend(deporteesPerYear);
  const womenDataTrend = calculateTrend(womenEmployment);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      <MetricCard 
        label="Latest Employment" 
        value={empData.value ? formatNumber(empData.value.value) : '-'}
        change={empData.change}
        trend={empData.trend as 'up' | 'down'}
        onClick={() => onMetricClick('employment')}
      />
      <MetricCard 
        label="Latest Remittance" 
        value={remitData.value ? `$${(remitData.value.value/1000).toFixed(1)}B` : '-'}
        change={remitData.change}
        trend={remitData.trend as 'up' | 'down'}
        onClick={() => onMetricClick('remittance')}
      />
      <MetricCard 
        label="Deportees" 
        value={depData.value ? formatNumber(depData.value.value) : '-'}
        change={depData.change}
        trend={depData.trend as 'up' | 'down'}
        onClick={() => onMetricClick('deportees')}
      />
      <MetricCard 
        label="Women Workers" 
        value={womenDataTrend.value ? formatNumber(womenDataTrend.value.value) : '-'}
        change={womenDataTrend.change}
        trend={womenDataTrend.trend as 'up' | 'down'}
        onClick={() => onMetricClick('women')}
      />
    </div>
  );
};

export default HeroSection;
