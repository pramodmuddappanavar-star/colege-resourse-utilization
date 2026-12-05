import React from 'react';
import { storage } from '../../lib/storage';
import { UserProfile } from '../../types';
import { ShieldCheck, RefreshCw, Sparkles, User, Database, ArrowRight } from 'lucide-react';

interface JudgeQuickBarProps {
  currentUser: UserProfile;
  onUserChange: (user: UserProfile) => void;
  onOpenAI: () => void;
  onNavigate: (view: string) => void;
}

export const JudgeQuickBar: React.FC<JudgeQuickBarProps> = ({
  currentUser,
  onUserChange,
  onOpenAI,
  onNavigate,
}) => {
  const personas = [
    { key: 'student', label: 'Aarav (Student)', role: 'Student Innovator', icon: '🎓' },
    { key: 'owner', label: 'Marcus (Owner)', role: 'Lab Custodian', icon: '🔬' },
    { key: 'manager', label: 'Maya (Manager)', role: 'Makerspace Director', icon: '🛡️' },
    { key: 'admin', label: 'Dr. Elena (Admin)', role: 'Vice Provost / Admin', icon: '👑' },
  ] as const;

  const handleSelectPersona = (key: 'student' | 'owner' | 'manager' | 'admin') => {
    const updated = storage.switchPersona(key);
    onUserChange(updated);
  };

  const handleResetData = () => {
    if (window.confirm('Reset demonstration database to factory Hackathon seed state?')) {
      storage.resetDemoDatabase();
    }
  };

  return (
    <div className="bg-[#0b1329]/95 backdrop-blur-md border-b border-cyan-500/25 px-4 py-2 sticky top-0 z-50 shadow-lg text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Judge Badge */}
        <div className="flex items-center space-x-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="font-mono text-cyan-400 font-semibold tracking-wider uppercase text-[11px] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Judge Control Bar
          </span>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <div className="hidden md:flex items-center gap-1.5 text-slate-400">
            <Database className="w-3 h-3 text-emerald-400" />
            <span className="text-emerald-400 font-medium">Persistent Relational DB</span>
            <span className="text-slate-600">•</span>
            <span>Northstar Institute Seed</span>
          </div>
        </div>

        {/* Center: 1-Click Role Switcher */}
        <div className="flex items-center bg-[#070b14]/80 p-0.5 rounded-lg border border-slate-800">
          <span className="text-slate-400 px-2 py-0.5 font-medium hidden lg:inline">Switch Role:</span>
          {personas.map((p) => {
            const isSelected =
              (p.key === 'student' && currentUser.role === 'user') ||
              (p.key === 'owner' && currentUser.role === 'owner') ||
              (p.key === 'manager' && currentUser.role === 'manager') ||
              (p.key === 'admin' && currentUser.role === 'admin');

            return (
              <button
                key={p.key}
                onClick={() => handleSelectPersona(p.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow-cyan font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
                title={`Switch to ${p.role}`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Quick Demo Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenAI}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-purple-950/60 border border-purple-500/40 text-purple-300 hover:bg-purple-900/50 hover:text-white transition shadow-sm font-medium"
          >
            <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
            <span>AI Assistant</span>
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/50 hover:text-white transition shadow-sm font-medium"
          >
            <User className="w-3 h-3" />
            <span className="hidden sm:inline">Current Dashboard</span>
            <ArrowRight className="w-3 h-3 ml-0.5" />
          </button>

          <button
            onClick={handleResetData}
            title="Reset database to initial demo state"
            className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

