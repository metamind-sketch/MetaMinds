import React from 'react';

interface BrandLogoProps {
  className?: string;
  iconOnly?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', iconOnly = false }) => {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="logo-container">
      {/* Circle Blue Logo with White letter C */}
      <div 
        className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-md shadow-blue-200 transition-transform hover:scale-105"
        id="logo-circle"
      >
        <span className="text-white font-extrabold text-xl tracking-tight leading-none">
          C
        </span>
      </div>
      
      {!iconOnly && (
        <div className="flex flex-col" id="logo-text">
          <span className="font-extrabold text-xl font-sans tracking-tight text-gray-900 leading-none">
            Coursezy
          </span>
          <span className="text-[10px] font-semibold text-blue-600 tracking-wider uppercase font-mono mt-0.5">
            Digital Hub
          </span>
        </div>
      )}
    </div>
  );
};
