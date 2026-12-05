import React from 'react';
import { Resource, UserProfile } from '../../types';
import { Makerspace3DHero } from '../3d/Makerspace3DHero';
import { ResourceCard } from '../explore/ResourceCard';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Sparkles,
  Layers,
  Scale,
  Award,
  Cpu,
  Building,
  Fingerprint,
  QrCode,
  CheckCircle2,
  Lock,
  Clock,
  Compass,
} from 'lucide-react';

interface LandingPageProps {
  resources: Resource[];
  currentUser: UserProfile;
  onNavigate: (view: string) => void;
  onRequestAccess: (resource: Resource) => void;
  onOpenPassport: (resource: Resource) => void;
  onOpenCreateResource: () => void;
  onOpenAI: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  resources,
  currentUser,
  onNavigate,
  onRequestAccess,
  onOpenPassport,
  onOpenCreateResource,
  onOpenAI,
}) => {
  const featuredResources = resources.filter((r) => r.featured).slice(0, 3);

  return (
    <div className="space-y-24 pb-20 animate-in fade-in duration-300">
      {/* 1. Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-10">
        <div className="text-center space-y-6 max-w-4xl mx-auto mb-10">
          {/* Tagline Pill */}
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono tracking-wider uppercase shadow-glow-cyan/20">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>Unlock Idle Assets. Empower Innovation.</span>
          </div>

          {/* Mandatory Hero Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
            Your Next Big Idea Needs a Resource.{' '}
            <span className="text-gradient-cyan block sm:inline">Not a Big Budget.</span>
          </h1>

          {/* Compelling Description */}
          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            RE:SOURCE bridges the gap between research institutions with idle multimillion-dollar equipment and innovators who need access. An intelligent, accountable, and trusted sharing ecosystem.
          </p>

          {/* Two Prominent CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('explore')}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm sm:text-base shadow-glow-cyan transition-all transform hover:scale-105 active:scale-95 flex items-center space-x-2.5"
            >
              <span>Explore Resources</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={onOpenCreateResource}
              className="px-8 py-4 rounded-2xl glass-panel hover:bg-slate-800/80 text-white font-bold text-sm sm:text-base border border-slate-700/80 hover:border-cyan-500/40 transition-all transform hover:scale-105 active:scale-95 flex items-center space-x-2.5"
            >
              <span>List Your Resources</span>
              <Compass className="w-5 h-5 text-cyan-400" />
            </button>
          </div>
        </div>

        {/* 3D WebGL Makerspace Scene */}
        <Makerspace3DHero />
      </section>

      {/* 2. Hackathon Judge Walkthrough Guide Pill */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-6 rounded-3xl border border-cyan-500/40 bg-gradient-to-r from-[#0d1c3a]/80 via-[#070b14] to-[#120f2e]/80 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                  Judges' 48-Hour Demonstration Journey
                </span>
                <span className="text-xs text-emerald-400 font-mono font-medium">100% Stateful & Verified</span>
              </div>
              <h3 className="text-xl font-bold text-white">Interactive 5-Stage Life-Cycle Walkthrough</h3>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                Test the complete flow: Switch to <strong>Marcus (Owner)</strong> to list equipment, switch to <strong>Aarav (Student)</strong> to discover and request it, complete safety training verification, approve as owner, perform QR check-in & condition photo upload, and view the immutable <strong>Digital Equipment Passport</strong>.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => onNavigate('explore')}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-glow-cyan transition flex items-center space-x-2"
              >
                <span>Start Live Demo Flow</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How RE:SOURCE Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-semibold">
            Seamless Institutional Governance
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">How RE:SOURCE Works</h2>
          <p className="text-sm text-slate-400">
            Eliminating the hesitation of sharing high-value institutional assets with end-to-end accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-3 relative group hover:border-cyan-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-lg">
              01
            </div>
            <h3 className="font-bold text-white text-base">Discovery & Safety Check</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Users search equipment catalogs with AI matchmaking. The system verifies safety qualifications before booking.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-3 relative group hover:border-cyan-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-mono font-bold text-lg">
              02
            </div>
            <h3 className="font-bold text-white text-base">FairShare Allocation</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Anti-monopolization engine guards against hoarding, automatically managing waiting lists and priority slots.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-3 relative group hover:border-cyan-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono font-bold text-lg">
              03
            </div>
            <h3 className="font-bold text-white text-base">QR Check-In & Photo Proof</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Borrower scans digital QR pass, records initial condition, uploads photographic proof, and confirms safety rules.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-3 relative group hover:border-cyan-500/40 transition">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-mono font-bold text-lg">
              04
            </div>
            <h3 className="font-bold text-white text-base">Digital Passport Update</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              On return, final condition and accessory returns are logged, immutably updating the machine’s lifetime passport.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Featured Equipment Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-semibold">
              Northstar Institute of Technology
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Featured Campus Machinery</h2>
          </div>
          <button
            onClick={() => onNavigate('explore')}
            className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
          >
            <span>View All 10 Catalog Assets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredResources.map((res) => (
            <ResourceCard
              key={res.id}
              resource={res}
              onRequestAccess={onRequestAccess}
              onOpenPassport={onOpenPassport}
              hasCertifiedTraining={res.requiredTrainingIds.every((id) =>
                currentUser.certifications.includes(id)
              )}
            />
          ))}
        </div>
      </section>

      {/* 5. Trust, Safety & Accountability Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0c1630] via-[#070b14] to-[#0c1630] shadow-2xl space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-semibold">
              Zero-Trust Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Trust, Safety & Accountability</h2>
            <p className="text-sm text-slate-300">
              Why leading research universities, laboratory directors, and makerspaces trust RE:SOURCE with multimillion-dollar hardware.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                <Fingerprint className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Digital Equipment Passport</h3>
              <p className="leading-relaxed">
                Every asset holds a cryptographically hashed passport tracking every previous borrower, operating hours, maintenance calibrations, and condition inspections.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">FairShare Anti-Monopoly</h3>
              <p className="leading-relaxed">
                Prevents single research groups or individuals from locking up scarce resources with rolling weekly limits, transparent waiting lists, and automated cancellation release.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white text-sm">Dual-Party Condition Proof</h3>
              <p className="leading-relaxed">
                High-resolution condition photographs and accessory return checklists are mandatory at both check-in and check-out, eliminating ambiguous damage disputes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Institutional Impact & Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-slate-800 text-center space-y-8">
          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-3xl font-extrabold text-white">Platform Impact at Northstar</h2>
            <p className="text-xs text-slate-400">
              Measuring efficiency gains, student innovation output, and equipment utilization across departments.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <div className="text-4xl font-extrabold text-cyan-400 font-mono">$1.2M+</div>
              <div className="text-xs text-slate-300 font-medium">Idle CapEx Unlocked</div>
              <div className="text-[10px] text-slate-500">Across 8 Campus Laboratories</div>
            </div>

            <div className="space-y-1">
              <div className="text-4xl font-extrabold text-purple-400 font-mono">99.4%</div>
              <div className="text-xs text-slate-300 font-medium">Damage-Free Return Rate</div>
              <div className="text-[10px] text-slate-500">Enforced by Digital Passport</div>
            </div>

            <div className="space-y-1">
              <div className="text-4xl font-extrabold text-emerald-400 font-mono">1,840h</div>
              <div className="text-xs text-slate-300 font-medium">Student Research Runtime</div>
              <div className="text-[10px] text-slate-500">Senior Theses & Startups</div>
            </div>

            <div className="space-y-1">
              <div className="text-4xl font-extrabold text-blue-400 font-mono">100%</div>
              <div className="text-xs text-slate-300 font-medium">Immutable Audit Trail</div>
              <div className="text-[10px] text-slate-500">Tamper-Proof Ledger</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

