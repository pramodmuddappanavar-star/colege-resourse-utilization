import React, { useState } from 'react';
import { storage } from '../../lib/storage';
import { AuditLog, AuditEventType } from '../../types';
import {
  X,
  FileText,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Fingerprint,
} from 'lucide-react';

interface AuditLogViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuditLogViewerModal: React.FC<AuditLogViewerModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const logs = storage.getAuditLogs();
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter((log) => {
    if (filterType !== 'all' && log.eventType !== filterType) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const match =
        log.actorName.toLowerCase().includes(q) ||
        (log.resourceName && log.resourceName.toLowerCase().includes(q)) ||
        log.eventType.toLowerCase().includes(q) ||
        log.hashSignature.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden border border-emerald-500/30 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-950 via-[#0a1e1b] to-slate-950 border-b border-emerald-500/20 flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                  Append-Only Ledger
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Cryptographically Hashed • Tamper-Resistant
                </span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1">Platform-Wide Immutable Audit Trail</h2>
              <p className="text-xs text-slate-400">
                Every listing, booking request, eligibility check, approval, check-in, check-out, and incident resolution is recorded here.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-3 flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by actor, machine, event type, or hash signature..."
              className="glass-input w-full px-3 py-1.5 rounded-xl text-white text-xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-slate-400">Event:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="glass-input px-3 py-1.5 rounded-xl text-xs text-white bg-slate-900"
            >
              <option value="all">All Events ({logs.length})</option>
              <option value="BOOKING_APPROVED">Bookings Approved</option>
              <option value="BOOKING_REQUESTED">Bookings Requested</option>
              <option value="CHECKED_IN">Check-Ins</option>
              <option value="CHECKED_OUT">Check-Outs</option>
              <option value="ELIGIBILITY_VERIFIED">Eligibility Verified</option>
              <option value="WAITLIST_ENQUEUED">Waitlist Enqueued</option>
              <option value="INCIDENT_REPORTED">Incidents</option>
              <option value="RESOURCE_CREATED">Resource Intake</option>
            </select>
          </div>
        </div>

        {/* Logs Table / List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1 text-xs text-slate-200">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/30 transition space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {log.eventType}
                  </span>
                  {log.resourceName && (
                    <span className="font-semibold text-white">{log.resourceName}</span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{new Date(log.timestamp).toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                <div>
                  Actor: <strong className="text-white">{log.actorName}</strong>{' '}
                  <span className="text-[10px] px-1 py-0.2 bg-slate-800 rounded font-mono uppercase text-slate-400">
                    {log.actorRole}
                  </span>
                </div>
                <div className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                  <Fingerprint className="w-3 h-3 text-emerald-400" />
                  <span>HASH: {log.hashSignature}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 font-mono text-[11px] text-slate-300">
                {JSON.stringify(log.details, null, 2)}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div>Immutable audit logs cannot be edited or erased by any role.</div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium transition"
          >
            Close Explorer
          </button>
        </div>
      </div>
    </div>
  );
};

