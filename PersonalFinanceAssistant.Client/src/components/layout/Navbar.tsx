import React from 'react';
import { Menu, Plus, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 md:px-8 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl lg:hidden transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="hidden sm:inline-block text-xs font-medium text-slate-400">
          Welcome back, <span className="text-slate-200 font-semibold">{user?.username}</span>
        </span>
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={() => navigate('/ai-assistant')}
          className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/20 text-xs font-medium transition-all shadow-sm cursor-pointer"
        >
          <Bot className="w-4 h-4" />
          <span className="hidden md:inline">Ask AI Advisor</span>
        </button>
        <button
          onClick={() => navigate('/transactions?add=true')}
          className="flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Transaction</span>
        </button>
      </div>
    </header>
  );
};
