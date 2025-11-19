import React, { useState, useMemo } from 'react';
import { UserData, Transaction, MonthlySummary, BudgetConfig } from '../types';
import { StorageService } from '../services/storageService';
import { getFinancialAdvice } from '../services/geminiService';
import ProgressBar from './ProgressBar';
import MonthSelector from './MonthSelector';
import TransactionModal from './TransactionModal';
import ConfigModal from './ConfigModal';
import { Plus, Trash2, Sparkles, PieChart, Wallet, LogOut, Settings, TrendingUp, ArrowDownRight } from 'lucide-react';
import { PieChart as RePie, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [userData, setUserData] = useState<UserData>(StorageService.getData());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Dynamic currency formatter
  const formatCurrency = (val: number) => {
    const currency = userData.currency || 'MXN';
    
    // Map currency to specific locales for better formatting defaults
    const locales: Record<string, string> = {
      'USD': 'en-US',
      'EUR': 'es-ES', // 1.234,56 €
      'MXN': 'es-MX', // $1,234.56
      'COP': 'es-CO', // $ 1.234,56
      'ARS': 'es-AR', // $ 1.234,56
      'PEN': 'es-PE', // S/ 1,234.56
      'CLP': 'es-CL', // $ 1.234
    };

    const locale = locales[currency] || 'es-MX';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  // Calculate Monthly Summary
  const { summary, incomeSources } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthlyTransactions = userData.transactions.filter(t => {
      const tDate = new Date(t.date + 'T00:00:00'); // fix local timezone issue
      return tDate.getFullYear() === year && tDate.getMonth() === month;
    });

    const incomeTrans = monthlyTransactions.filter(t => t.type === 'income');
    
    // Group incomes by description (Source)
    const sourcesMap = new Map<string, number>();
    incomeTrans.forEach(t => {
      const current = sourcesMap.get(t.description) || 0;
      sourcesMap.set(t.description, current + t.amount);
    });

    const totalIncome = incomeTrans.reduce((sum, t) => sum + t.amount, 0);

    const needsSpent = monthlyTransactions
      .filter(t => t.type === 'expense' && t.category === 'needs')
      .reduce((sum, t) => sum + t.amount, 0);

    const wantsSpent = monthlyTransactions
      .filter(t => t.type === 'expense' && t.category === 'wants')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const savingsSpent = monthlyTransactions
      .filter(t => t.type === 'expense' && t.category === 'savings')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      summary: {
        totalIncome,
        needsSpent,
        wantsSpent,
        savingsSpent,
        needsLimit: totalIncome * (userData.budgetConfig.needs / 100),
        wantsLimit: totalIncome * (userData.budgetConfig.wants / 100),
        savingsTarget: totalIncome * (userData.budgetConfig.savings / 100),
      },
      incomeSources: Array.from(sourcesMap.entries()).map(([name, amount]) => ({ name, amount }))
    };
  }, [userData, currentDate]);

  const handleAddTransaction = (newT: Omit<Transaction, 'id' | 'createdAt'>) => {
    const transaction: Transaction = {
      ...newT,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    const updatedData = StorageService.addTransaction(transaction);
    setUserData(updatedData);
    setAiAdvice(null);
  };

  const handleDeleteTransaction = (id: string) => {
    const updatedData = StorageService.deleteTransaction(id);
    setUserData(updatedData);
    setAiAdvice(null);
  };

  const handleUpdateSettings = (newConfig: BudgetConfig, newCurrency: string) => {
    const updatedData = StorageService.updateSettings(newConfig, newCurrency);
    setUserData(updatedData);
    setAiAdvice(null);
  };

  const handleGetAiAdvice = async () => {
    setLoadingAi(true);
    setAiAdvice(null);
    const monthName = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(currentDate);
    const advice = await getFinancialAdvice(summary, userData.budgetConfig, monthName);
    setAiAdvice(advice);
    setLoadingAi(false);
  };

  // Prepare data for Pie Chart
  const pieData = [
    { name: 'Necesidades', value: summary.needsSpent, color: '#3b82f6' }, // blue-500
    { name: 'Deseos', value: summary.wantsSpent, color: '#f59e0b' }, // amber-500
    { name: 'Ahorros', value: summary.savingsSpent, color: '#10b981' }, // emerald-500
  ].filter(d => d.value > 0);

  // Filter list for display
  const monthlyTransactions = userData.transactions
    .filter(t => {
      const tDate = new Date(t.date + 'T00:00:00');
      return tDate.getFullYear() === currentDate.getFullYear() && tDate.getMonth() === currentDate.getMonth();
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Wallet className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 hidden sm:block">FinanceFlow</h1>
          </div>
          <div className="flex gap-2">
             <button
              onClick={() => setIsConfigModalOpen(true)}
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors hover:bg-slate-50 rounded-lg"
              title="Configuración"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={handleGetAiAdvice}
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              <Sparkles size={16} />
              <span className="hidden sm:inline">Asesor IA</span>
            </button>
            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors hover:bg-slate-50 rounded-lg"
              title="Cerrar Sesión"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <MonthSelector currentDate={currentDate} onChange={setCurrentDate} />

        {/* AI Advice Section */}
        {(aiAdvice || loadingAi) && (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-6 rounded-2xl animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-indigo-600" size={20} />
              <h3 className="font-bold text-indigo-900">Insights de Gemini</h3>
            </div>
            {loadingAi ? (
              <div className="space-y-2">
                <div className="h-4 bg-indigo-200 rounded w-3/4 animate-pulse"></div>
                <div className="h-4 bg-indigo-200 rounded w-full animate-pulse"></div>
                <div className="h-4 bg-indigo-200 rounded w-5/6 animate-pulse"></div>
              </div>
            ) : (
              <p className="text-indigo-800 text-sm leading-relaxed whitespace-pre-line">{aiAdvice}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1: Income Sources (New) */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-1 h-fit">
             <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-500" />
              Fuentes de Ingresos
            </h3>
            
            <div className="bg-emerald-50 rounded-xl p-4 mb-4 border border-emerald-100">
               <span className="text-sm text-emerald-700 font-medium">Total Disponible</span>
               <div className="text-3xl font-bold text-emerald-800 mt-1">{formatCurrency(summary.totalIncome)}</div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Desglose</h4>
              {incomeSources.length > 0 ? (
                incomeSources.map((source, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm p-2 hover:bg-slate-50 rounded-lg transition-colors">
                    <span className="text-slate-700 font-medium">{source.name}</span>
                    <span className="text-emerald-600 font-semibold">{formatCurrency(source.amount)}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic">No hay ingresos registrados.</p>
              )}
            </div>
            
            {summary.totalIncome > 0 && (
               <div className="mt-4 pt-4 border-t border-slate-100">
                 <p className="text-xs text-slate-500 flex items-center gap-1">
                   <ArrowDownRight size={14} />
                   Este monto se reparte en tu presupuesto.
                 </p>
               </div>
            )}
          </div>

          {/* Column 2 & 3: Budget Distribution */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Bars */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <PieChart size={20} className="text-blue-500" />
                  Distribución del Presupuesto
                </h3>
                <div className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                  Regla: {userData.budgetConfig.needs}/{userData.budgetConfig.wants}/{userData.budgetConfig.savings}
                </div>
              </div>
              
              <ProgressBar 
                label={`Necesidades (${userData.budgetConfig.needs}%)`} 
                current={summary.needsSpent} 
                max={summary.needsLimit} 
                colorClass="blue" 
                formatter={formatCurrency} 
              />
              <ProgressBar 
                label={`Deseos (${userData.budgetConfig.wants}%)`} 
                current={summary.wantsSpent} 
                max={summary.wantsLimit} 
                colorClass="amber" 
                formatter={formatCurrency} 
              />
              <ProgressBar 
                label={`Ahorros (${userData.budgetConfig.savings}%)`} 
                current={summary.savingsSpent} 
                max={summary.savingsTarget} 
                colorClass="emerald" 
                formatter={formatCurrency} 
              />
            </div>

            {/* Visualization Graph */}
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between min-h-[200px]">
               <div className="mb-4 sm:mb-0">
                  <h4 className="font-bold text-slate-700 mb-1">Gasto Real vs. Ahorro</h4>
                  <p className="text-sm text-slate-500">Visualiza a dónde va tu dinero</p>
               </div>
               
                {pieData.length > 0 ? (
                  <div className="w-48 h-48 relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePie>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => formatCurrency(value)}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                      </RePie>
                    </ResponsiveContainer>
                    {/* Center Text */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                       <span className="text-xs font-bold text-slate-400">Gastos</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-400 text-sm italic pr-10">Sin datos aún</div>
                )}
             </div>
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-800">Historial de Movimientos</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {monthlyTransactions.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No se encontraron transacciones este mes.
              </div>
            ) : (
              monthlyTransactions.map((t) => (
                <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 
                      t.category === 'needs' ? 'bg-blue-100 text-blue-600' :
                      t.category === 'wants' ? 'bg-amber-100 text-amber-600' : 'bg-purple-100 text-purple-600'
                    }`}>
                      {t.type === 'income' ? <TrendingUp size={18}/> : <ArrowDownRight size={18}/>}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{t.description}</p>
                      <p className="text-xs text-slate-500 capitalize">
                        {t.date} • {
                          t.type === 'income' ? 'Ingreso' :
                          t.category === 'needs' ? 'Necesidad' :
                          t.category === 'wants' ? 'Deseo' : 'Ahorro'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </span>
                    <button 
                      onClick={() => handleDeleteTransaction(t.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg shadow-blue-600/30 transition-all hover:scale-110 active:scale-95 z-30"
      >
        <Plus size={24} />
      </button>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleAddTransaction} 
      />

      <ConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        config={userData.budgetConfig}
        currentCurrency={userData.currency || 'MXN'}
        onSave={handleUpdateSettings}
      />
    </div>
  );
};

export default Dashboard;