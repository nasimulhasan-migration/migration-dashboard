
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import { BracModalData, BracChartConfig } from '../types';

interface BracImpactModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: BracModalData | null;
}

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

// Updated PIE_COLORS to include magenta/cyan shades
const PIE_COLORS = ['#c026d3', '#00b4d8', '#f59e0b', '#e11d48', '#9333ea', '#db2777', '#0891b2'];

const ChartRenderer: React.FC<{ config: BracChartConfig }> = ({ config }) => {
  if (config.chartType === 'bar') {
    return (
      <BarChart 
        data={config.data} 
        layout={config.layout || 'horizontal'} 
        margin={{ left: config.layout === 'vertical' ? 30 : 0, right: 30 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={config.layout !== 'vertical'} vertical={config.layout === 'vertical'} stroke="#e2e8f0" />
        <XAxis 
          type={config.layout === 'vertical' ? 'number' : 'category'} 
          dataKey={config.layout === 'vertical' ? undefined : 'name'}
          tick={{ fontSize: 11 }} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          type={config.layout === 'vertical' ? 'category' : 'number'} 
          dataKey={config.layout === 'vertical' ? 'name' : undefined}
          width={config.layout === 'vertical' ? 90 : 40} 
          tick={{ fontSize: 11, fontWeight: 500 }} 
          tickLine={false} 
          axisLine={false} 
        />
        <Tooltip 
          cursor={{ fill: '#f1f5f9' }}
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
        />
        <Bar dataKey="value" fill="#c026d3" radius={config.layout === 'vertical' ? [0, 4, 4, 0] : [4, 4, 0, 0]} name={config.dataKey || 'Value'} barSize={24} />
      </BarChart>
    );
  }

  if (config.chartType === 'area' || config.chartType === 'line') {
    const ChartComponent = config.chartType === 'area' ? AreaChart : LineChart;
    const DataComponent = config.chartType === 'area' ? Area : Line;
    return (
      <ChartComponent data={config.data} margin={{ left: -10, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
        <DataComponent 
          type="monotone" 
          dataKey="value" 
          stroke="#c026d3" 
          fill="#fae8ff" 
          strokeWidth={2}
          name={config.dataKey || 'Value'}
          dot={false}
        />
      </ChartComponent>
    );
  }

  return (
    <PieChart>
      <Pie
        data={config.data}
        cx="50%"
        cy="50%"
        innerRadius={config.chartType === 'donut' ? 50 : 0}
        outerRadius={70}
        paddingAngle={config.chartType === 'donut' ? 5 : 0}
        dataKey="value"
      >
        {config.data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
        ))}
      </Pie>
      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
    </PieChart>
  );
};

const BracImpactModal: React.FC<BracImpactModalProps> = ({ isOpen, onClose, data }) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !data) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-2xl shadow-2xl animate-[fadeIn_0.2s_ease-out] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white shrink-0">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900">{data.title}</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-3xl">{data.description}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-full transition-colors ml-4"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content - Scrollable Grid */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {data.charts.map((chartConfig, idx) => (
              <div key={idx} className="bg-slate-50 rounded-xl border border-slate-200 p-4 h-[350px] w-full flex flex-col">
                <h3 className="text-sm font-semibold text-slate-700 mb-4 px-2">{chartConfig.title}</h3>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <ChartRenderer config={chartConfig} />
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default BracImpactModal;
