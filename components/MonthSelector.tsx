import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthSelectorProps {
  currentDate: Date;
  onChange: (date: Date) => void;
}

const MonthSelector: React.FC<MonthSelectorProps> = ({ currentDate, onChange }) => {
  const handlePrev = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    onChange(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    onChange(newDate);
  };

  // Use Spanish locale, capitalize first letter
  const formattedDate = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(currentDate);
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  return (
    <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6">
      <button 
        onClick={handlePrev}
        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
      >
        <ChevronLeft size={24} />
      </button>
      <h2 className="text-xl font-bold text-slate-800">{capitalizedDate}</h2>
      <button 
        onClick={handleNext}
        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
      >
        <ChevronRight size={24} />
      </button>
    </div>
  );
};

export default MonthSelector;