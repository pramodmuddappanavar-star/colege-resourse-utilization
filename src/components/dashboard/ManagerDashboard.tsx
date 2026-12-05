import React, { useState } from 'react';
import { UserProfile, Incident, Booking, Resource } from '../../types';
import { storage } from '../../lib/storage';
import { aiService, AIIncidentSummary } from '../../lib/aiService';
import { formatDate } from '../../lib/utils';
import confetti from 'canvas-confetti';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileText,
  UserCheck,
  Scale,
  Sparkles,
  Search,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';

interface ManagerDashboardProps {
  currentUser: UserProfile;
  incidents: Incident[];
  onRefresh: () => void;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({
  currentUser,
  incidents,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'incidents' | 'fairshare' | 'safety'>('incidents');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [aiSummary, setAiSummary] = useState<AIIncidentSummary | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const pendingIncidents = incidents.filter((i) => i.status === 'reported' || i.status === 'investigating');
  const resolvedIncidents = incidents.filter((i) => i.status === 'resolved' || i.status === 'dismissed');

  const handleInspectIncident = async (incident: Incident) => {
    setSelectedIncident(incident);
    setLoadingAi(true);
    const summary = await aiService.summarizeIncident(incident);
    setAiSummary(summary);
    setLoadingAi(false);
  };

  const handleResolveIncident = (action: 'resolved' | 'dismissed') => {
    if (!selectedIncident) return;
    storage.resolveIncident(
      selectedIncident.id,
      resolutionNotes || 'Formal custodial inspection completed. Corrective safety protocols confirmed.',
      action
    );
    setSelectedIncident(null);
    setResolutionNotes('');
    setAiSummary(null);
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    onRefresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="glass-panel p-6 rounded-3xl border border-purple-500/25 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">
                Institutional Safety & Operations Director
              </span>
              <span className="text-xs font-mono text-cyan-400">NIT Campus Oversight Core</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Makerspace Director Oversight Deck
            </h1>
            <p className="text-xs text-slate-300">
              {currentUser.name} • {currentUser.department}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="glass-panel px-4 py-2.5 rounded-2xl border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Active Incidents</div>
              <div className="text-lg font-bold text-amber-400">{pendingIncidents.length} Pending</div>
            </div>
            <div className="glass-panel px-4 py-2.5 rounded-2xl border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Safety Compliance</div>
              <div className="text-lg font-bold text-emerald-400">99.4%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('incidents')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'incidents'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Incident Desk ({pendingIncidents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('fairshare')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'fairshare'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span>FairShare Allocation Engine</span>
        </button>

        <button
          onClick={() => setActiveTab('safety')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'safety'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Institutional Safety Policies</span>
        </button>
      </div>

      {/* Tab 1: Incident Desk */}
      {activeTab === 'incidents' && (
        <div className="space-y-6">
          {pendingIncidents.length === 0 ? (
            <div className="glass-panel p-10 rounded-3xl text-center space-y-2 border-slate-800">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">Zero Unresolved Incidents</h3>
              <p className="text-xs text-slate-400">All equipment return condition reports verified clear.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="glass-panel p-5 rounded-2xl border border-amber-500/30 flex flex-col sm:flex-row items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {incident.severity} Severity
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Category: {incident.category.replace('_', ' ').toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500">• {formatDate(incident.timestamp)}</span>
                    </div>
                    <h3 className="font-bold text-white text-base">{incident.resourceName}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{incident.description}</p>
                    <div className="text-xs text-slate-400">
                      Reported by: <strong className="text-slate-200">{incident.reportedByName}</strong> ({incident.reportedRole})
                    </div>
                  </div>

                  <button
                    onClick={() => handleInspectIncident(incident)}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition shadow flex items-center space-x-1.5 flex-shrink-0"
                  >
                    <span>Investigate & Resolve</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Historical Resolved Incidents */}
          <div className="space-y-3 pt-6 border-t border-slate-800">
            <h3 className="text-xs font-mono font-semibold uppercase text-slate-400 tracking-wider">
              Resolved Incident Archive ({resolvedIncidents.length})
            </h3>
            {resolvedIncidents.map((inc) => (
              <div key={inc.id} className="glass-panel p-4 rounded-xl border-slate-800 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{inc.resourceName}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300">
                    {inc.status}
                  </span>
                </div>
                <p className="text-slate-300">{inc.description}</p>
                <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                  Resolution: <strong className="text-emerald-300">{inc.resolutionNotes}</strong> (Signed by {inc.assignedManagerName || 'Director'})
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: FairShare Allocation Engine */}
      {activeTab === 'fairshare' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-300">
          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-4">
            <div className="flex items-center space-x-2.5 text-cyan-400 font-semibold text-sm">
              <Scale className="w-5 h-5" />
              <span>Anti-Monopolization Rules</span>
            </div>
            <p className="leading-relaxed">
              The FairShare Engine prevents repetitive block-booking of scarce high-value fabrication machinery (such as 3D printers and laser cutters).
            </p>
            <div className="space-y-2 pt-2">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Maximum Active Concurrent Reservations:</span>
                <strong className="text-white font-mono">2 Bookings / User</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Rolling Weekly Usage Cap:</span>
                <strong className="text-white font-mono">16 Hours / Category</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Cancellation Slot Reallocation:</span>
                <strong className="text-emerald-400 font-mono">Automated Queue Dispatch</strong>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-4">
            <div className="flex items-center space-x-2.5 text-purple-400 font-semibold text-sm">
              <Sparkles className="w-5 h-5" />
              <span>Priority Weighting Metrics</span>
            </div>
            <p className="leading-relaxed">
              When multiple users request overlapping slots on restricted machinery, priority is computed transparently:
            </p>
            <div className="space-y-2 pt-2">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Doctoral / Senior Capstone Research:</span>
                <strong className="text-white font-mono">2.0x Priority Weight</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Undergraduate Coursework:</span>
                <strong className="text-white font-mono">1.5x Priority Weight</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex justify-between">
                <span>Campus Incubator Startups:</span>
                <strong className="text-white font-mono">1.2x Priority Weight</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Institutional Safety Policies */}
      {activeTab === 'safety' && (
        <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-4 text-xs text-slate-300">
          <div className="flex items-center space-x-2.5 text-emerald-400 font-semibold text-sm">
            <UserCheck className="w-5 h-5" />
            <span>Northstar Institute Safety Governance Framework</span>
          </div>
          <p className="leading-relaxed">
            All equipment listed on RE:SOURCE requires verified institutional compliance. Custodians establish mandatory PPE requirements, fume exhaust parameters, and hazardous chemical protocols.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-semibold text-white">Standard Clearance</div>
              <div className="text-[11px] text-slate-400 mt-1">
                FDM Printers, DSLR Cameras, Workstations. Self-guided safety checklist verification.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-semibold text-amber-300">Elevated Clearance</div>
              <div className="text-[11px] text-slate-400 mt-1">
                SLA Photopolymers, Collaborative Robotics. Interactive module examination required.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="font-semibold text-rose-300">High Hazard Clearance</div>
              <div className="text-[11px] text-slate-400 mt-1">
                80W CO2 Lasers, Cleanroom Chemistry. Physical buddy check and face-shield protocols.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Incident Resolution Modal with AI Synthesis */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="glass-panel w-full max-w-2xl rounded-3xl p-6 border border-purple-500/40 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 uppercase font-semibold">
                  Formal Incident Investigation
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{selectedIncident.resourceName}</h3>
                <div className="text-xs text-slate-400">
                  Reported by {selectedIncident.reportedByName} on {formatDate(selectedIncident.timestamp)}
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* AI Incident Synthesis Drawer */}
            <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2">
              <div className="flex items-center space-x-2 text-purple-300 text-xs font-semibold">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>AI Incident Assistant Synthesis</span>
              </div>
              {loadingAi ? (
                <div className="text-xs text-slate-400 animate-pulse">Generating advisory analysis...</div>
              ) : (
                aiSummary && (
                  <div className="text-xs text-slate-300 space-y-2">
                    <p>{aiSummary.executiveSummary}</p>
                    <div className="font-semibold text-white">Suggested Action Items:</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {aiSummary.suggestedActionItems.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                    <div className="text-[10px] text-slate-400 italic pt-1 border-t border-purple-500/20">
                      {aiSummary.liabilityGuideline}
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Resolution Form */}
            <div className="space-y-3 text-xs">
              <label className="block text-slate-300 font-semibold">Manager Resolution Notes *</label>
              <textarea
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Document remedial steps, repair dispatch, or student consultation notes..."
                rows={3}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                required
              />

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleResolveIncident('dismissed')}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-medium hover:bg-slate-700 transition"
                >
                  Dismiss Report
                </button>
                <button
                  type="button"
                  onClick={() => handleResolveIncident('resolved')}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold shadow hover:from-emerald-400 hover:to-teal-500 transition"
                >
                  Sign Off & Complete Resolution
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

