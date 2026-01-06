import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface SubMetric {
  label: string;
  value: string;
}

export interface MetricDetailContent {
  title: string;
  description: string;
  subMetrics: SubMetric[];
  videoIds: string[];
}

interface MetricDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: MetricDetailContent | null;
}

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const MetricDetailModal: React.FC<MetricDetailModalProps> = ({ isOpen, onClose, content }) => {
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

  if (!isOpen || !content) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-[fadeIn_0.2s_ease-out]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white/90 backdrop-blur-md">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900">{content.title}</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 space-y-8">
          {/* Description */}
          <div className="prose prose-slate max-w-none">
            <p className="text-lg text-slate-600 leading-relaxed">
              {content.description}
            </p>
          </div>

          {/* Sub Metrics Cards */}
          {content.subMetrics.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {content.subMetrics.map((metric, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    {metric.label}
                  </div>
                  <div className="text-lg font-bold text-slate-800">
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Videos */}
          {content.videoIds.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-900">Related Media</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {content.videoIds.map((id, idx) => (
                  <div key={idx} className="aspect-video rounded-xl overflow-hidden bg-slate-100 shadow-sm border border-slate-200">
                    <iframe 
                      width="100%" 
                      height="100%" 
                      src={`https://www.youtube.com/embed/${id}?si=-MBj3y2Xrns-e1HS`} 
                      title="YouTube video player" 
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      referrerPolicy="strict-origin-when-cross-origin" 
                      allowFullScreen
                    ></iframe>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default MetricDetailModal;