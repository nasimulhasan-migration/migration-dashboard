import React, { useMemo, useState } from 'react';

interface CountryPoint {
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  value: number;
}

interface DestinationMapProps {
  data: { country: string; value: number }[];
}

// Approximate coordinates for destination countries (X, Y as percentages of a 1000x500 map)
const COUNTRY_COORDS: Record<string, [number, number]> = {
  "USA": [18, 35],
  "Canada": [18, 22],
  "UK": [46.5, 25],
  "France": [47.5, 32],
  "Germany": [51, 28],
  "Italy": [51.5, 36],
  "Greece": [55, 40],
  "Hungary": [53, 31],
  "South Africa": [55, 82],
  "Australia": [87, 80],
  "Japan": [88, 38],
  "Brazil": [32, 70],
  "Argentina": [30, 85],
  "Austria": [51, 32],
  "Belgium": [48, 28],
  "Sweden": [52, 18],
  "Norway": [49, 18],
  "Switzerland": [49.5, 34],
  "Netherlands": [48.5, 26],
  "Spain": [45, 38],
  "Romania": [56, 32],
  "Poland": [54, 26],
  "Ukraine": [59, 28],
  "Finland": [56, 18],
  "Cyprus": [58, 43],
  "Ireland": [44, 25],
  "New Zealand": [93, 88],
  "South Korea": [86, 38],
  "Mexico": [16, 48],
  "Indonesia": [78, 65]
};

const DestinationMap: React.FC<DestinationMapProps> = ({ data }) => {
  const [hoveredCountry, setHoveredCountry] = useState<CountryPoint | null>(null);

  const points = useMemo(() => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    return data
      .filter(d => COUNTRY_COORDS[d.country])
      .map(d => ({
        name: d.country,
        x: COUNTRY_COORDS[d.country][0],
        y: COUNTRY_COORDS[d.country][1],
        value: d.value,
        radius: Math.max(4, Math.sqrt(d.value / maxValue) * 35) // Scale radius logarithmically/sqrt
      }));
  }, [data]);

  return (
    <div className="relative w-full aspect-[2/1] bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden group">
      {/* Tooltip */}
      {hoveredCountry && (
        <div 
          className="absolute z-50 bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs pointer-events-none transition-all duration-200"
          style={{ 
            left: `${hoveredCountry.x}%`, 
            top: `${hoveredCountry.y}%`,
            transform: 'translate(-50%, -120%)'
          }}
        >
          <div className="font-bold border-b border-white/20 pb-1 mb-1">{hoveredCountry.name}</div>
          <div className="text-primary-soft font-medium">{hoveredCountry.value.toLocaleString()} Applications</div>
        </div>
      )}

      {/* World Map SVG Background */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
         <rect width="100%" height="100%" fill="none" />
         {/* Simple Grid to give "Tech" feel */}
         {[...Array(10)].map((_, i) => (
           <line key={`h-${i}`} x1="0" y1={i*10} x2="100" y2={i*10} stroke="currentColor" strokeWidth="0.1" />
         ))}
         {[...Array(20)].map((_, i) => (
           <line key={`v-${i}`} x1={i*5} y1="0" x2={i*5} y2="100" stroke="currentColor" strokeWidth="0.1" />
         ))}
      </svg>

      {/* Simplified World Map Silhouette */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="text-[10rem] font-black text-slate-200/40 select-none uppercase tracking-tighter">Destinations</span>
      </div>

      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        {points.map((point, idx) => (
          <g 
            key={idx} 
            className="cursor-pointer"
            onMouseEnter={() => setHoveredCountry(point)}
            onMouseLeave={() => setHoveredCountry(null)}
          >
            {/* Outer Glow */}
            <circle 
              cx={point.x} 
              cy={point.y} 
              r={point.radius} 
              fill="var(--tw-color-primary)" 
              className="fill-primary/20 animate-pulse"
            />
            {/* Main Bubble */}
            <circle 
              cx={point.x} 
              cy={point.y} 
              r={point.radius * 0.7} 
              fill="var(--tw-color-primary)" 
              className="fill-primary transition-all duration-300 hover:fill-fuchsia-400 stroke-white stroke-[0.5]"
            />
            {/* Label for larger values */}
            {point.value > 5000 && (
              <text 
                x={point.x} 
                y={point.y + point.radius + 4} 
                textAnchor="middle" 
                className="text-[2px] font-bold fill-slate-500 uppercase tracking-tighter"
              >
                {point.name}
              </text>
            )}
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Application Volume</div>
        <div className="flex items-end gap-3">
          <div className="flex flex-col items-center">
            <div className="w-2 h-2 rounded-full bg-primary mb-1"></div>
            <span className="text-[8px] font-bold text-slate-500">Low</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-4 h-4 rounded-full bg-primary/60 mb-1"></div>
            <span className="text-[8px] font-bold text-slate-500">Med</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-6 h-6 rounded-full bg-primary/40 mb-1"></div>
            <span className="text-[8px] font-bold text-slate-500">High</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationMap;