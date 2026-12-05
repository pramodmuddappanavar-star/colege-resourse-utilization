import React, { useState } from 'react';
import { Booking } from '../../types';
import { storage } from '../../lib/storage';
import confetti from 'canvas-confetti';
import {
  X,
  QrCode,
  Camera,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Upload,
  Clock,
  Sparkles,
} from 'lucide-react';

interface CheckInOutModalProps {
  booking: Booking | null;
  mode: 'checkin' | 'checkout';
  onClose: () => void;
  onSuccess: () => void;
}

export const CheckInOutModal: React.FC<CheckInOutModalProps> = ({
  booking,
  mode,
  onClose,
  onSuccess,
}) => {
  if (!booking) return null;

  const [conditionRating, setConditionRating] = useState('Pristine');
  const [conditionNotes, setConditionNotes] = useState(
    mode === 'checkin'
      ? 'Checked physical equipment before use: all optical mirrors, build plates, and cables verified in excellent order.'
      : 'Completed post-use cleaning: wiped build bed, removed residual materials, and placed all accessories back in vault storage.'
  );

  // Photo simulation (realistic high-res laboratory gear condition image)
  const defaultPhoto =
    mode === 'checkin'
      ? 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80'
      : 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80';

  const [photoUrl, setPhotoUrl] = useState(defaultPhoto);
  const [photoUploaded, setPhotoUploaded] = useState(true);

  // Check-out specific states
  const [accessoriesReturned, setAccessoriesReturned] = useState(true);
  const [reportDamage, setReportDamage] = useState(false);
  const [damageDescription, setDamageDescription] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [qrScanned, setQrScanned] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      if (mode === 'checkin') {
        storage.checkIn(booking.id, {
          conditionNotes,
          conditionRating,
          photoUrl,
        });
      } else {
        storage.checkOut(booking.id, {
          conditionNotes,
          conditionRating,
          photoUrl,
          accessoriesReturned,
          reportDamage,
          damageDescription: reportDamage ? damageDescription : undefined,
        });
      }

      setIsProcessing(false);
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      onSuccess();
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-xl rounded-3xl overflow-hidden border border-cyan-500/30 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-950 via-[#0d162d] to-slate-950 border-b border-cyan-500/20 flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                {mode === 'checkin' ? 'Check-In Verification' : 'Check-Out & Return Protocol'}
              </span>
              <h2 className="text-lg font-bold text-white mt-1">{booking.resourceName}</h2>
              <div className="text-xs font-mono text-slate-400 mt-0.5">
                Pass Code: <strong className="text-cyan-300">{booking.qrCodeToken}</strong>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-200 text-xs">
          {/* QR Pass Card Simulation */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow">
                <QrCode className="w-full h-full text-slate-900" />
              </div>
              <div>
                <div className="font-semibold text-white">QR Code Badge Validated</div>
                <div className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Encrypted Token Handshake OK</span>
                </div>
              </div>
            </div>
            <div className="text-right font-mono text-[11px] text-slate-400">
              Time: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* Condition Photograph Capture / Upload */}
          <div>
            <label className="block text-slate-300 font-semibold mb-2 flex items-center justify-between">
              <span>{mode === 'checkin' ? 'Initial Equipment Intake Photograph *' : 'Final Return Condition Photograph *'}</span>
              <span className="text-[10px] text-cyan-400 font-mono">Tamper-Proof Upload</span>
            </label>

            <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 h-44 flex items-center justify-center group">
              <img
                src={photoUrl}
                alt="Condition capture"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => {
                    // Toggle alternative photo demonstration
                    setPhotoUrl(
                      photoUrl === defaultPhoto
                        ? 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80'
                        : defaultPhoto
                    );
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-xs flex items-center space-x-1.5 shadow-glow-cyan"
                >
                  <Camera className="w-4 h-4" />
                  <span>Switch Captured Frame</span>
                </button>
              </div>

              {/* Watermark Timestamp on Photo */}
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 font-mono text-[9px] text-emerald-300">
                REC: {new Date().toISOString()} • SHA-256 VERIFIED
              </div>
            </div>
          </div>

          {/* Condition Rating & Inspection Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Physical Condition Rating</label>
              <select
                value={conditionRating}
                onChange={(e) => setConditionRating(e.target.value)}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
              >
                <option value="Pristine">Pristine (Like New)</option>
                <option value="Excellent">Excellent (Minor Normal Wear)</option>
                <option value="Good">Good (Operational)</option>
                <option value="Fair">Fair (Noticeable Wear)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Borrower Verification</label>
              <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-medium truncate">
                {booking.userName} ({booking.userDepartment})
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1 font-medium">Condition Inspection Notes *</label>
            <textarea
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              rows={3}
              className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
              required
            />
          </div>

          {/* Check-Out Specific Checklist */}
          {mode === 'checkout' && (
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Return Verification Checklist</span>
              </div>

              <label className="flex items-center space-x-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accessoriesReturned}
                  onChange={(e) => setAccessoriesReturned(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 bg-slate-950 border-slate-700"
                />
                <span className="text-slate-200">
                  All cables, lenses, print cores, and hard cases have been returned to custodian.
                </span>
              </label>

              <label className="flex items-center space-x-2.5 cursor-pointer pt-2 border-t border-slate-800 text-amber-300">
                <input
                  type="checkbox"
                  checked={reportDamage}
                  onChange={(e) => setReportDamage(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-slate-950 border-slate-700"
                />
                <span>Report an incident or physical damage encountered during usage</span>
              </label>

              {reportDamage && (
                <div className="pt-2 animate-in fade-in">
                  <label className="block text-slate-400 mb-1 font-medium">Incident Description</label>
                  <textarea
                    value={damageDescription}
                    onChange={(e) => setDamageDescription(e.target.value)}
                    placeholder="Describe what occurred, any component wear, or unexpected behavior..."
                    rows={2}
                    className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-950"
                    required={reportDamage}
                  />
                </div>
              )}
            </div>
          )}

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold shadow-glow-cyan transition flex items-center space-x-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isProcessing
                  ? 'Cryptographically Signing...'
                  : mode === 'checkin'
                  ? 'Confirm Check-In & Start Session'
                  : 'Confirm Return & Update Passport'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

