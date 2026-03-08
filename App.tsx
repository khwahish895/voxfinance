
import React, { useState, useEffect } from 'react';
import { Transaction, Budget } from './types';
import Dashboard from './components/Dashboard';
import VoiceAssistant from './components/VoiceAssistant';
import { History, LayoutDashboard, PlusCircle, Settings, User } from 'lucide-react';

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', type: 'income', amount: 5000, category: 'Salary', description: 'Monthly paycheck', date: new Date().toISOString() },
  { id: '2', type: 'expense', amount: 120, category: 'Food', description: 'Groceries store', date: new Date().toISOString() },
  { id: '3', type: 'expense', amount: 45, category: 'Transport', description: 'Uber ride', date: new Date().toISOString() },
  { id: '4', type: 'expense', amount: 850, category: 'Housing', description: 'Rent payment', date: new Date().toISOString() },
];

const INITIAL_BUDGETS: Budget[] = [
  { category: 'Food', limit: 600 },
  { category: 'Transport', limit: 200 },
];

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('vox_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('vox_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [view, setView] = useState<'dashboard' | 'history'>('dashboard');

  useEffect(() => {
    localStorage.setItem('vox_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('vox_budgets', JSON.stringify(budgets));
  }, [budgets]);

  const handleAddTransaction = (t: Transaction) => {
    setTransactions(prev => [t, ...prev]);
  };

  const handleSetBudget = (b: Budget) => {
    setBudgets(prev => {
      const existing = prev.findIndex(item => item.category.toLowerCase() === b.category.toLowerCase());
      if (existing > -1) {
        const updated = [...prev];
        updated[existing] = b;
        return updated;
      }
      return [...prev, b];
    });
  };

  const currentBalance = transactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc - t.amount, 0);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Sidebar / Desktop Nav */}
      <nav className="fixed top-0 left-0 h-full w-20 bg-white border-r border-slate-200 hidden md:flex flex-col items-center py-8 gap-10">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-100">
          V
        </div>
        <div className="flex flex-col gap-6 flex-1">
          <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard />} />
          <NavItem active={view === 'history'} onClick={() => setView('history')} icon={<History />} />
          <NavItem icon={<PlusCircle />} />
          <NavItem icon={<Settings />} />
        </div>
        <div className="mt-auto">
          <NavItem icon={<User />} />
        </div>
      </nav>

      {/* Main Content */}
      <main className="md:ml-20 min-h-screen p-4 md:p-10 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">VoxFinance</h1>
            <p className="text-slate-500 font-medium">Welcome back, Alex</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 shadow-sm hidden sm:block">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-200">
              <img src="https://picsum.photos/100" alt="Profile" />
            </div>
          </div>
        </header>

        {view === 'dashboard' ? (
          <Dashboard transactions={transactions} budgets={budgets} />
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800">Transaction History</h2>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                      {t.type === 'income' ? <TrendingUp size={20}/> : <TrendingDown size={20} />}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{t.category}</p>
                      <p className="text-xs text-slate-400">{t.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-400">{new Date(t.date).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <VoiceAssistant 
          onAddTransaction={handleAddTransaction} 
          onSetBudget={handleSetBudget}
          currentBalance={currentBalance}
        />
      </main>

      {/* Mobile Nav */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 flex justify-around items-center p-4 md:hidden">
         <NavItem active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard />} />
         <NavItem active={view === 'history'} onClick={() => setView('history')} icon={<History />} />
         <NavItem icon={<Settings />} />
      </div>
    </div>
  );
};

const NavItem: React.FC<{ active?: boolean, icon: React.ReactNode, onClick?: () => void }> = ({ active, icon, onClick }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
        : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-50'
    }`}
  >
    {React.cloneElement(icon as React.ReactElement, { size: 24 })}
  </button>
);

const TrendingUp: React.FC<{size: number}> = ({size}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>;
const TrendingDown: React.FC<{size: number}> = ({size}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>;

export default App;
