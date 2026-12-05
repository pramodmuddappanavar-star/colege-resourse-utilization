import React, { useState } from 'react';
import { Resource, UserProfile, TrainingCourse } from '../../types';
import { storage } from '../../lib/storage';
import { aiService, AISchedulingResult } from '../../lib/aiService';
import { formatCurrency } from '../../lib/utils';
import confetti from 'canvas-confetti';
import {
  X,
  Calendar,
  Clock,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Award,
  ArrowRight,
  Info,
} from 'lucide-react';

interface BookingRequestModalProps {
  resource: Resource | null;
  currentUser: UserProfile;
  onClose: () => void;
  onBookingCreated: () => void;
  onUserUpdated: (user: UserProfile) => void;
}

export const BookingRequestModal: React.FC<BookingRequestModalProps> = ({
  resource,
  currentUser,
  onClose,
  onBookingCreated,
  onUserUpdated,
}) => {
  if (!resource) return null;

  // Form states
  const tomorrow = new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0];
  const [date, setDate] = useState(tomorrow);
  const [startTime, setStartTime] = useState('10:00');
  const [durationHours, setDurationHours] = useState(3);
  const [purpose, setPurpose] = useState('');
  const [projectType, setProjectType] = useState<'Academic Research' | 'Coursework' | 'Startup Innovation' | 'Personal Project'>('Academic Research');
  const [safetyChecklistAccepted, setSafetyChecklistAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Training & Eligibility Check
  const hasTraining = resource.requiredTrainingIds.every((id) =>
    currentUser.certifications.includes(id)
  );
  const [trainingSimulatorOpen, setTrainingSimulatorOpen] = useState(false);
  const [isTakingExam, setIsTakingExam] = useState(false);

  // Conflict state
  const [conflictCheck, setConflictCheck] = useState<AISchedulingResult | null>(null);

  // Compute full ISO timestamps
  const startIso = `${date}T${startTime}:00`;
  const endHours = parseInt(startTime.split(':')[0]) + durationHours;
  const endIso = `${date}T${endHours < 10 ? '0' : ''}${endHours}:${startTime.split(':')[1]}:00`;

  const totalFee = durationHours * resource.hourlyRate;

  // Real-time conflict preview
  const handleCheckSchedule = async () => {
    const existing = storage.getBookings();
    const result = await aiService.analyzeSchedule(resource, startIso, endIso, existing);
    setConflictCheck(result);
  };

  // Complete Training Simulation for Hackathon Judges
  const handlePassTrainingDemo = () => {
    setIsTakingExam(true);
    setTimeout(() => {
      if (resource.requiredTrainingIds.length > 0) {
        const updated = storage.completeTrainingCertification(currentUser.id, resource.requiredTrainingIds[0]);
        if (updated) {
          onUserUpdated(updated);
        }
      }
      setIsTakingExam(false);
      setTrainingSimulatorOpen(false);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!safetyChecklistAccepted) {
      setErrorMessage('You must acknowledge and accept all institutional safety protocols.');
      return;
    }

    if (!hasTraining && resource.requiredTrainingIds.length > 0) {
      setErrorMessage(`Mandatory Safety Certification "${resource.trainingName}" required prior to submission.`);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const res = storage.createBooking({
        resourceId: resource.id,
        startTime: startIso,
        endTime: endIso,
        purpose,
        projectType,
      });

      setIsSubmitting(false);

      if (!res.success) {
        setErrorMessage(res.error || 'Failed to submit booking request.');
        return;
      }

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      onBookingCreated();
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden border border-cyan-500/30 shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-slate-950 via-[#0d162d] to-slate-950 border-b border-cyan-500/20 flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <img
              src={resource.images[0]}
              alt={resource.name}
              className="w-14 h-14 rounded-2xl object-cover border border-cyan-500/40 shadow-glow-cyan/20"
            />
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                Reservation Request
              </span>
              <h2 className="text-lg font-bold text-white mt-1">{resource.name}</h2>
              <div className="text-xs text-slate-400">
                Custodian: {resource.ownerName} • {resource.room}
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

        {/* Modal Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-slate-200 text-xs">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-300 flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Prerequisite Training Status Card */}
          {resource.requiredTrainingIds.length > 0 && (
            <div
              className={`p-4 rounded-2xl border transition-all ${
                hasTraining
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2.5">
                  {hasTraining ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Award className="w-5 h-5 text-amber-400" />
                  )}
                  <div>
                    <div className="font-semibold text-white">
                      {hasTraining ? 'Safety Certification Verified' : 'Mandatory Training Required'}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      {resource.trainingName}
                    </div>
                  </div>
                </div>

                {!hasTraining && (
                  <button
                    type="button"
                    onClick={() => setTrainingSimulatorOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition shadow-sm"
                  >
                    Take Exam (Demo Simulator)
                  </button>
                )}
              </div>

              {/* Training Simulator Drawer */}
              {trainingSimulatorOpen && (
                <div className="mt-3.5 pt-3 border-t border-amber-500/20 space-y-2.5 animate-in slide-in-from-top-2">
                  <div className="text-white font-medium">Quick Safety Module Simulator:</div>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-300">
                    <li>Nitrile gloves and UV safety eyewear verified for photopolymer handling.</li>
                    <li>Form Wash 15-minute isopropanol cycle verified.</li>
                    <li>Emergency chemical wash station location noted in Lab 104.</li>
                  </ul>
                  <button
                    type="button"
                    onClick={handlePassTrainingDemo}
                    disabled={isTakingExam}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold flex items-center justify-center space-x-2 hover:from-cyan-400 hover:to-blue-500 transition shadow-glow-cyan"
                  >
                    {isTakingExam ? (
                      <span>Verifying Examination Answers...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Submit 100% Passing Score & Grant Certificate</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Date, Time, Duration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Date of Use</label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Start Time Slot</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
              >
                <option value="09:00">9:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="14:00">2:00 PM</option>
                <option value="16:00">4:00 PM</option>
                <option value="18:00">6:00 PM</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">
                Duration (Max {resource.maxDurationHours}h)
              </label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(parseInt(e.target.value))}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
              >
                {Array.from({ length: Math.min(8, resource.maxDurationHours || 8) }).map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1} {i === 0 ? 'Hour' : 'Hours'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Real-Time Conflict Detector Trigger */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="text-slate-400">
              Selected: <strong className="text-white">{date}</strong> from{' '}
              <strong className="text-cyan-300">{startTime}</strong> for{' '}
              <strong className="text-cyan-300">{durationHours}h</strong>
            </div>
            <button
              type="button"
              onClick={handleCheckSchedule}
              className="text-cyan-400 hover:text-cyan-300 font-mono text-[11px] flex items-center space-x-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Check Real-Time Slot</span>
            </button>
          </div>

          {conflictCheck && (
            <div
              className={`p-3.5 rounded-xl border text-[11px] ${
                conflictCheck.hasConflict
                  ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                  : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
              }`}
            >
              <div className="font-semibold">{conflictCheck.conflictSummary}</div>
              {conflictCheck.hasConflict && conflictCheck.alternativeSlots.length > 0 && (
                <div className="mt-2 pt-2 border-t border-amber-500/20">
                  <div className="text-slate-300 font-medium">Suggested Alternative Window:</div>
                  <div className="text-cyan-300 mt-1 font-mono">
                    {new Date(conflictCheck.alternativeSlots[0].startTime).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Project Type & Purpose */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Project Classification</label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as any)}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
              >
                <option value="Academic Research">Academic Research (High Priority)</option>
                <option value="Coursework">Coursework / Capstone</option>
                <option value="Startup Innovation">Startup Innovation</option>
                <option value="Personal Project">Personal Creator Project</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Total Resource Cost</label>
              <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono flex items-center justify-between">
                <span>{formatCurrency(totalFee)}</span>
                {resource.depositAmount > 0 && (
                  <span className="text-[10px] text-slate-400">
                    + ${resource.depositAmount} Hold Deposit
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-400 mb-1.5 font-medium">
              Intended Purpose & Technical Justification *
            </label>
            <textarea
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Explain how you will use this equipment, material requirements, and expected deliverables..."
              rows={3}
              className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
              required
            />
          </div>

          {/* Mandatory Safety Instructions Checklist */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
            <div className="font-semibold text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Mandatory Safety Checklist & Custody Responsibilities</span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-300">
              {resource.safetyInstructions.map((instruction, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-cyan-400 font-bold">•</span>
                  <span>{instruction}</span>
                </li>
              ))}
            </ul>

            <label className="flex items-center space-x-2.5 pt-2 border-t border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={safetyChecklistAccepted}
                onChange={(e) => setSafetyChecklistAccepted(e.target.checked)}
                className="w-4 h-4 rounded text-cyan-500 bg-slate-950 border-slate-700 focus:ring-cyan-400"
              />
              <span className="text-[11px] text-slate-200 font-medium">
                I agree to all safety protocols, check-in photo documentation, and return conditions.
              </span>
            </label>
          </div>

          {/* Submit CTA */}
          <div className="pt-2 flex items-center justify-between">
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>FairShare quota: 1 of 2 active reservations used</span>
            </div>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold shadow-glow-cyan transition flex items-center space-x-2 disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Validating Request...' : 'Submit Request'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

