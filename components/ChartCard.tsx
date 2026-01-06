import React, { ReactNode, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ChartCardProps {
  title: string;
  meta: string;
  children: ReactNode;
  footer?: ReactNode;
  controls?: ReactNode;
  fullWidth?: boolean;
  className?: string;
}

const MaximizeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const ChartCard: React.FC<ChartCardProps> = ({ title, meta, children, footer, controls, fullWidth, className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };

    if (isExpanded) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isExpanded]);

  return (
    <>
      {/* Standard Card View */}
      <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col ${className || 'h-[300px]'} ${fullWidth ? 'md:col-span-2 lg:col-span-3' : ''} group relative transition-all duration-300 hover:shadow-md`}>
        <div className="flex justify-between items-start mb-3">
          <div className="pr-4">
            <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">{title}</h3>
            <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{meta}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {controls}
            <button
              onClick={() => setIsExpanded(true)}
              className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all opacity-60 hover:opacity-100 focus:opacity-100"
              title="Expand Chart"
              aria-label="Expand Chart"
            >
              <MaximizeIcon />
            </button>
          </div>
        </div>
        <div className="flex-1 w-full min-h-0 relative">
          {children}
        </div>
        {footer && (
          <div className="mt-2 text-[10px] text-slate-400 text-left border-t border-slate-100 pt-1.5">
            {footer}
          </div>
        )}
      </div>

      {/* Expanded Fullscreen View (Portal) */}
      {isExpanded && createPortal(
        <div className="fixed inset-0 z-[9999] bg-white/95 backdrop-blur-md p-4 sm:p-6 lg:p-8 flex flex-col animate-[fadeIn_0.2s_ease-out]">
          <div className="flex justify-between items-center mb-6 w-full max-w-[1600px] mx-auto">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{title}</h2>
              <p className="text-sm md:text-base text-slate-500 mt-1">{meta}</p>
            </div>
            <div className="flex items-center gap-4">
               {controls && <div className="bg-slate-100/80 p-1.5 rounded-lg shadow-sm">{controls}</div>}
               
               <button
                  onClick={() => setIsExpanded(false)}
                  className="p-3 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-full transition-colors shadow-sm"
                  aria-label="Close Fullscreen"
                  title="Close (Esc)"
                >
                  <CloseIcon />
                </button>
            </div>
          </div>
          
          <div ref={chartRef} className="flex-1 w-full max-w-[1600px] mx-auto bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 md:p-8 relative overflow-hidden flex flex-col">
             <div className="flex-1 w-full min-h-0 relative">
                {children}
             </div>
          </div>

          {footer && (
            <div className="w-full max-w-[1600px] mx-auto text-center mt-4 text-xs md:text-sm text-slate-400">
              {footer}
            </div>
          )}
        </div>,
        document.body
      )}
    </>
  );
};

export default ChartCard;