import React from 'react';
import { Cpu, ShieldCheck, Database, ExternalLink, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenAudit: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAudit }) => {
  return (
    <footer className="w-full border-t border-cyan-500/15 bg-[#050810] text-xs text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Cpu className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white font-mono">
                RE<span className="text-cyan-400">:</span>SOURCE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Unlock Idle Assets. Empower Innovation. The institutional resource-sharing ecosystem connecting labs, makerspaces, and innovators.
            </p>
            <div className="flex items-center space-x-2 text-[10px] text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>10 Institutional Nodes Online • NIT Hub</span>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Platform Modules
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <button
                  onClick={() => onNavigate('explore')}
                  className="hover:text-cyan-400 transition"
                >
                  Equipment Catalog
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-cyan-400 transition"
                >
                  Role Dashboards
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenAudit}
                  className="hover:text-cyan-400 transition"
                >
                  Immutable Audit Log
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Trust & Governance */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Institutional Governance
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Digital Equipment Passport</span>
              </li>
              <li className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>FairShare Anti-Monopoly Guard</span>
              </li>
              <li className="flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Dual-Party Photographic Verification</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Hackathon Attribution */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Hackathon Project
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Developed for the 48-Hour Hackathon on "Unlock Underused Equipment and Spaces".
            </p>
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[10px] font-mono text-cyan-300">
              Fictional College: Northstar Institute of Technology (NIT)
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>© 2026 RE:SOURCE Platform. All rights reserved.</div>
          <div className="flex items-center space-x-1">
            <span>Designed & Engineered for Innovation</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

