import React from 'react';

interface ProgressBarProps {
  label: string;
  current: number;
  max: number;
  colorClass: string; // Tailwind color prefix e.g. 'blue'
  formatter?: (val: number) => string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ label, current, max, colorClass, formatter }) => {
  const percentage = max > 0 ? Math.min(100, (current / max) * 100) : 0;
  const isOverBudget = current > max;
  
  // Dynamic tailwind classes
  const bgClass = `bg-${colorClass}-500`;
  const bgLightClass = `bg-${colorClass}-100`;
  const textClass = `text-${colorClass}-700`;

  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className={`text-sm font-medium ${textClass}`}>{label}</span>
        <span className="text-sm font-medium text-slate-600">
          {formatter ? formatter(current) : current} / {formatter ? formatter(max) : max}
        </span>
      </div>
      <div className={`w-full rounded-full h-2.5 ${bgLightClass}`}>
        <div
          className={`h-2.5 rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : bgClass}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      {isOverBudget && (
        <p className="text-xs text-red-500 mt-1 font-semibold">¡Presupuesto Excedido!</p>
      )}
    </div>
  );
};

export default ProgressBar;