
import React, { ReactNode } from 'react';

interface SectionProps {
  id: string;
  action?: ReactNode;
  children: ReactNode;
}

const Section: React.FC<SectionProps> = ({ id, children, action }) => {
  return (
    <section id={id} className="scroll-mt-24 mb-5 animate-[fadeIn_0.3s_ease-out]">
      {action && (
        <div className="flex justify-end mb-3">
          {action}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {children}
      </div>
    </section>
  );
};

export default Section;
