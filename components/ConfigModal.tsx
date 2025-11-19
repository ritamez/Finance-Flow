import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Save, Globe } from 'lucide-react';
import { BudgetConfig } from '../types';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BudgetConfig;
  currentCurrency: string;
  onSave: (config: BudgetConfig, currency: string) => void;
}

const CURRENCIES = [
  { code: 'MXN', label: 'Peso Mexicano (MXN)', symbol: '$' },
  { code: 'USD', label: 'Dólar Estadounidense (USD)', symbol: '$' },
  { code: 'EUR', label: 'Euro (EUR)', symbol: '€' },
  { code: 'COP', label: 'Peso Colombiano (COP)', symbol: '$' },
  { code: 'ARS', label: 'Peso Argentino (ARS)', symbol: '$' },
  { code: 'CLP', label: 'Peso Chileno (CLP)', symbol: '$' },
  { code: 'PEN', label: 'Sol Peruano (PEN)', symbol: 'S/' },
];

const ConfigModal: React.FC<ConfigModalProps> = ({ isOpen, onClose, config, currentCurrency, onSave }) => {
  const [localConfig, setLocalConfig] = useState<BudgetConfig>(config);
  const [localCurrency, setLocalCurrency] = useState<string>(currentCurrency);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLocalConfig(config);
    setLocalCurrency(currentCurrency);
  }, [config, currentCurrency, isOpen]);

  const handleChange = (key: keyof BudgetConfig, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value);
    setLocalConfig(prev => ({ ...prev, [key]: isNaN(numValue) ? 0 : numValue }));
    setError(null);
  };

  const total = (localConfig.needs || 0) + (localConfig.wants || 0) + (localConfig.savings || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (total !== 100) {
      setError(`El total debe ser exactamente 100%. Total actual: ${total}%`);
      return;
    }
    onSave(localConfig, localCurrency);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold text-slate-800">Configuración</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          
          {/* Currency Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Globe size={16} className="text-blue-500" />
              Moneda Regional
            </h4>
            <select
              value={localCurrency}
              onChange={(e) => setLocalCurrency(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {CURRENCIES.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.symbol} - {curr.label}
                </option>
              ))}
            </select>
          </div>

          <hr className="border-slate-100" />

          {/* Budget Section */}
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
               Ajusta tus porcentajes de presupuesto (Regla 50/30/20).
            </div>

            <div className="space-y-4">
              <div>
                <label className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>Necesidades (%)</span>
                  <span className="text-blue-600 font-bold">{localConfig.needs}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={localConfig.needs}
                  onChange={(e) => handleChange('needs', e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div>
                <label className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>Deseos (%)</span>
                  <span className="text-amber-500 font-bold">{localConfig.wants}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={localConfig.wants}
                  onChange={(e) => handleChange('wants', e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              <div>
                <label className="flex justify-between text-sm font-medium text-slate-700 mb-1">
                  <span>Ahorros (%)</span>
                  <span className="text-emerald-500 font-bold">{localConfig.savings}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={localConfig.savings}
                  onChange={(e) => handleChange('savings', e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-between items-center font-bold text-slate-800 pt-4 border-t border-slate-100">
                <span>Total:</span>
                <span className={`text-lg ${total === 100 ? 'text-emerald-600' : 'text-rose-600'}`}>{total}%</span>
             </div>
             
             {error && (
              <div className="flex items-center gap-2 text-rose-600 text-sm bg-rose-50 p-3 rounded-lg">
                <AlertCircle size={16} />
                {error}
              </div>
             )}
           </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-all active:scale-[0.98] flex justify-center items-center gap-2"
          >
            <Save size={18} />
            Guardar Configuración
          </button>
        </form>
      </div>
    </div>
  );
};

export default ConfigModal;