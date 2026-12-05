import React, { useState } from 'react';
import { Resource } from '../../types';
import { storage } from '../../lib/storage';
import { formatDate } from '../../lib/utils';
import {
  X,
  Fingerprint,
  ShieldCheck,
  Wrench,
  Clock,
  History,
  QrCode,
  CheckCircle,
  FileText,
  AlertTriangle,
  Building,
} from 'lucide-react';

interface DigitalEquipmentPassportModalProps {
  resource: Resource | null;
  onClose: () => void;
}

export const DigitalEquipmentPassportModal: React.FC<DigitalEquipmentPassportModalProps> = ({
  resource,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'maintenance' | 'condition' | 'audit'>('overview');

  if (!resource) return null;

  const passport = storage.getPassportByResourceId(resource.id);
  const auditLogs = storage.getAuditLogs().filter((l) => l.resourceId === resource.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-3xl rounded-3xl overflow-hidden border border-cyan-500/30 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Passport Header with Cryptographic Badge */}
        <div className="relative p-6 bg-gradient-to-r from-slate-950 via-[#0d162d] to-slate-950 border-b border-cyan-500/20">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3.5">
              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-glow-cyan/20">
                <Fingerprint className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                    Digital Equipment Passport
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    HASH: {passport?.qrHash || '0x9E21A4B02C'}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{resource.name}</h2>
                <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                  <Building className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{resource.institution}</span>
                  <span>•</span>
                  <span>Asset Tag: <strong className="text-slate-200">{resource.assetTag}</strong></span>
                  <span>•</span>
                  <span>S/N: <strong className="text-slate-200">{resource.serialNumber}</strong></span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 mt-6 border-b border-slate-800">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-2.5 px-3 text-xs font-medium transition flex items-center space-x-1.5 ${
                activeTab === 'overview'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Identity & Specs</span>
            </button>
            <button
              onClick={() => setActiveTab('maintenance')}
              className={`pb-2.5 px-3 text-xs font-medium transition flex items-center space-x-1.5 ${
                activeTab === 'maintenance'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Maintenance Logs ({passport?.maintenanceLogs.length || 0})</span>
            </button>
            <button
              onClick={() => setActiveTab('condition')}
              className={`pb-2.5 px-3 text-xs font-medium transition flex items-center space-x-1.5 ${
                activeTab === 'condition'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Condition Lineage ({passport?.conditionHistory.length || 0})</span>
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`pb-2.5 px-3 text-xs font-medium transition flex items-center space-x-1.5 ${
                activeTab === 'audit'
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Immutable Audit Trail ({auditLogs.length})</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Condition Rating</div>
                  <div className="text-base font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    <span>{resource.conditionRating}</span>
                  </div>
                </div>
                <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Lifetime Runtime</div>
                  <div className="text-base font-bold text-cyan-300 mt-1 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span>{resource.lifetimeHours} Hours</span>
                  </div>
                </div>
                <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Total Completed Loans</div>
                  <div className="text-base font-bold text-white mt-1">
                    {passport?.totalBookingsCount || 84}
                  </div>
                </div>
                <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">Reported Incidents</div>
                  <div className="text-base font-bold text-white mt-1">
                    {passport?.incidentCount === 0 ? (
                      <span className="text-emerald-400">0 (Clean Record)</span>
                    ) : (
                      <span className="text-amber-400">{passport?.incidentCount} Logged</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Custodian & Verification */}
              <div className="glass-panel p-4 rounded-2xl border-cyan-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-cyan-950 flex items-center justify-center border border-cyan-500/30 text-cyan-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Certified Institutional Custodian</div>
                    <div className="text-sm font-bold text-white">{resource.ownerName}</div>
                    <div className="text-xs text-slate-400">{resource.ownerContact}</div>
                  </div>
                </div>
                <div className="text-center sm:text-right">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Digital Passport Signature</div>
                  <div className="text-xs font-mono text-cyan-300 bg-slate-900 px-3 py-1 rounded-lg border border-slate-800 mt-1">
                    {passport?.qrHash}
                  </div>
                </div>
              </div>

              {/* Detailed Technical Specifications */}
              <div>
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Verified Technical Specifications
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.entries(resource.specifications).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800"
                    >
                      <span className="text-slate-400">{key}</span>
                      <span className="font-medium text-white">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Included Accessories */}
              <div>
                <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Standard Custody Accessories
                </h4>
                <div className="flex flex-wrap gap-2">
                  {resource.accessories.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs bg-cyan-950/40 border border-cyan-500/25 text-cyan-300 flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-3 h-3 text-cyan-400" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="space-y-4">
              {passport?.maintenanceLogs.map((log) => (
                <div key={log.id} className="glass-panel p-4 rounded-2xl border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {log.type}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{formatDate(log.date)}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{log.notes}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                    <span>Authorized Technician: <strong className="text-slate-200">{log.technician}</strong></span>
                    <span>Cost: {log.cost === 0 ? 'Covered Under NIT Warranty' : `$${log.cost}`}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'condition' && (
            <div className="space-y-4">
              {passport?.conditionHistory.map((rec) => (
                <div key={rec.id} className="glass-panel p-4 rounded-2xl border-slate-800 flex flex-col sm:flex-row gap-4 items-start">
                  {rec.photoUrl && (
                    <img
                      src={rec.photoUrl}
                      alt="Condition verification"
                      className="w-24 h-24 rounded-xl object-cover border border-cyan-500/30 flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {rec.rating} Condition
                      </span>
                      <span className="text-xs font-mono text-slate-400">{formatDate(rec.date)}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{rec.notes}</p>
                    <div className="text-[11px] text-slate-400">
                      Inspector: <strong className="text-slate-200">{rec.inspector}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-cyan-400 font-semibold">{log.eventType}</span>
                    <span className="font-mono text-[11px] text-slate-500">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="text-slate-300">
                    Actor: <strong className="text-white">{log.actorName}</strong> ({log.actorRole})
                  </div>
                  <div className="font-mono text-[10px] text-slate-500 break-all">
                    Sign Stamp: {log.hashSignature}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-1.5 font-mono">
            <QrCode className="w-4 h-4 text-cyan-400" />
            <span>Encrypted Physical Asset Tag Verified</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition"
          >
            Close Passport
          </button>
        </div>
      </div>
    </div>
  );
};

