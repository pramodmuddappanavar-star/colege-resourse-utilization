import React from 'react';
import { UserProfile } from '../../types';
import {
  Layers,
  Search,
  PlusCircle,
  FileText,
  Shield,
  Bell,
  Cpu,
  LogOut,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  currentUser: UserProfile;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenCreateResource: () => void;
  onOpenAI: () => void;
  onOpenAudit: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  currentView,
  onNavigate,
  onOpenCreateResource,
  onOpenAI,
  onOpenAudit,
}) => {
  return (
    <header className="sticky top-8 z-40 w-full backdrop-blur-xl bg-[#070b14]/85 border-b border-cyan-500/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => onNavigate('landing')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-purple-600/20 border border-cyan-500/40 shadow-glow-cyan transition-transform group-hover:scale-105">
            <Cpu className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            <div className="absolute inset-0 rounded-xl bg-cyan-400/10 blur-sm"></div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-xl tracking-tight text-white font-mono">
                RE<span className="text-cyan-400">:</span>SOURCE
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold uppercase bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded">
                NIT Hub
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block tracking-wide">
              Unlock Idle Assets. Empower Innovation.
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-1">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              currentView === 'landing'
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('explore')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
              currentView === 'explore'
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Explore Catalog</span>
          </button>
          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center space-x-1.5 ${
              currentView === 'dashboard'
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-4 h-4 text-purple-400" />
            <span>
              {currentUser.role === 'user'
                ? 'My Bookings'
                : currentUser.role === 'owner'
                ? 'Owner Desk'
                : currentUser.role === 'manager'
                ? 'Manager Ops'
                : 'Admin Suite'}
            </span>
          </button>
          <button
            onClick={onOpenAudit}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/50 transition flex items-center space-x-1.5"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Audit Trail</span>
          </button>
          <button
            onClick={onOpenAI}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-purple-300 hover:text-purple-200 hover:bg-purple-950/40 transition flex items-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>AI Matcher</span>
          </button>
        </nav>

        {/* Right Action Stack */}
        <div className="flex items-center space-x-3">
          {/* List Resource CTA (for Owners/Managers/Admins or switch role) */}
          <button
            onClick={onOpenCreateResource}
            className="hidden sm:flex items-center space-x-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-sm shadow-glow-cyan transition-all transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>List Equipment</span>
          </button>

          {/* User Profile Card */}
          <div
            onClick={() => onNavigate('dashboard')}
            className="flex items-center space-x-2.5 pl-2 py-1 pr-3 rounded-full bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/40 transition cursor-pointer"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover border border-cyan-400/50"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-white leading-tight flex items-center gap-1">
                <span>{currentUser.name}</span>
                <span className="text-[10px] px-1 py-0.2 bg-cyan-500/20 text-cyan-300 rounded font-mono uppercase">
                  {currentUser.role}
                </span>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                <Shield className="w-2.5 h-2.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">{currentUser.trustScore} Trust</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

