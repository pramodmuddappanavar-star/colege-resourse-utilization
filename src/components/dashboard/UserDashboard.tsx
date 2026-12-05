import React, { useState } from 'react';
import { UserProfile, Booking, Resource } from '../../types';
import { storage } from '../../lib/storage';
import { formatDateTime, formatDate } from '../../lib/utils';
import {
  Layers,
  Clock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ShieldCheck,
  Award,
  ChevronRight,
  Fingerprint,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface UserDashboardProps {
  currentUser: UserProfile;
  bookings: Booking[];
  onOpenCheckInOut: (booking: Booking, mode: 'checkin' | 'checkout') => void;
  onOpenPassport: (resource: Resource) => void;
  onNavigate: (view: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentUser,
  bookings,
  onOpenCheckInOut,
  onOpenPassport,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'pending' | 'history' | 'certs'>('active');

  const userBookings = bookings.filter((b) => b.userId === currentUser.id);
  const activeAndUpcoming = userBookings.filter(
    (b) => b.status === 'approved' || b.status === 'in_progress'
  );
  const pendingAndWaitlist = userBookings.filter(
    (b) => b.status === 'pending_approval' || b.status === 'waitlisted'
  );
  const historyBookings = userBookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'rejected'
  );

  const trainingCourses = storage.getTrainingCourses();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Student Profile Card */}
      <div className="glass-panel p-6 rounded-3xl border border-cyan-500/25 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center space-x-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400 shadow-glow-cyan"
            />
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                  Resource User Dashboard
                </span>
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> ID: {currentUser.studentOrStaffId}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold text-white mt-1">{currentUser.name}</h1>
              <p className="text-xs text-slate-300">{currentUser.department} • {currentUser.institution}</p>
            </div>
          </div>

          {/* Trust Score & FairShare Quota Stats */}
          <div className="flex items-center space-x-4">
            <div className="glass-panel px-4 py-3 rounded-2xl border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Trust Score</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
                <span>{currentUser.trustScore}</span>
                <span className="text-xs text-slate-400">/ 100</span>
              </div>
              <div className="text-[9px] text-slate-400">Tier 1 Highest Clearance</div>
            </div>

            <div className="glass-panel px-4 py-3 rounded-2xl border-slate-800 text-center">
              <div className="text-[10px] font-mono text-slate-400 uppercase">FairShare Quota</div>
              <div className="text-2xl font-extrabold text-cyan-300 mt-0.5 flex items-center justify-center gap-1">
                <span>{activeAndUpcoming.length + pendingAndWaitlist.length}</span>
                <span className="text-xs text-slate-400">/ 2 Active</span>
              </div>
              <div className="text-[9px] text-emerald-400">Equitable Access Healthy</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'active'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Active & Upcoming ({activeAndUpcoming.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'pending'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>Pending & Waitlist ({pendingAndWaitlist.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'history'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Completed Loans ({historyBookings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('certs')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'certs'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>My Certifications ({currentUser.certifications.length})</span>
        </button>
      </div>

      {/* Tab 1: Active & Upcoming */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeAndUpcoming.length === 0 ? (
            <div className="glass-panel p-10 rounded-3xl text-center space-y-3 border-slate-800">
              <Clock className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Active Reservations</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Ready to bring your prototype to life? Discover available equipment in the campus catalog.
              </p>
              <button
                onClick={() => onNavigate('explore')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-xs shadow-glow-cyan"
              >
                Explore Resources Now
              </button>
            </div>
          ) : (
            activeAndUpcoming.map((booking) => {
              const res = storage.getResourceById(booking.resourceId);
              return (
                <div
                  key={booking.id}
                  className="glass-panel p-5 rounded-2xl border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-6"
                >
                  <div className="flex items-center space-x-4 w-full md:w-auto">
                    <img
                      src={booking.resourceImage}
                      alt={booking.resourceName}
                      className="w-20 h-20 rounded-2xl object-cover border border-cyan-500/40 flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase ${
                            booking.status === 'in_progress'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          }`}
                        >
                          {booking.status === 'in_progress' ? '🟢 In Active Usage' : '✓ Approved & Ready for Check-In'}
                        </span>
                        <span className="text-xs font-mono text-slate-400">Token: {booking.qrCodeToken}</span>
                      </div>
                      <h3 className="font-bold text-lg text-white">{booking.resourceName}</h3>
                      <div className="text-xs text-slate-300 flex items-center space-x-2">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Slot: {formatDateTime(booking.startTime)} – {formatDateTime(booking.endTime)}</span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">Purpose: {booking.purpose}</p>
                    </div>
                  </div>

                  {/* Actions: Check-in / Check-out Buttons */}
                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                    {res && (
                      <button
                        onClick={() => onOpenPassport(res)}
                        className="px-3 py-2 rounded-xl text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition flex items-center gap-1.5"
                      >
                        <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Passport</span>
                      </button>
                    )}

                    {booking.status === 'approved' && (
                      <button
                        onClick={() => onOpenCheckInOut(booking, 'checkin')}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs shadow-glow-cyan flex items-center space-x-2 transition"
                      >
                        <QrCode className="w-4 h-4" />
                        <span>Perform Check-In</span>
                      </button>
                    )}

                    {booking.status === 'in_progress' && (
                      <button
                        onClick={() => onOpenCheckInOut(booking, 'checkout')}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold text-xs shadow-lg flex items-center space-x-2 transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Return & Check-Out</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Pending & Waitlist */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingAndWaitlist.length === 0 ? (
            <div className="glass-panel p-8 rounded-3xl text-center space-y-2 border-slate-800">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="font-semibold text-white">No Pending Requests or Queues</div>
              <p className="text-xs text-slate-400">All your submissions have been processed.</p>
            </div>
          ) : (
            pendingAndWaitlist.map((booking) => (
              <div
                key={booking.id}
                className="glass-panel p-4 rounded-2xl border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={booking.resourceImage}
                    alt={booking.resourceName}
                    className="w-14 h-14 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                          booking.status === 'waitlisted'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {booking.status === 'waitlisted'
                          ? `Waitlist Queue #${booking.waitlistPosition}`
                          : 'Awaiting Owner Approval'}
                      </span>
                    </div>
                    <h4 className="font-bold text-white text-sm mt-0.5">{booking.resourceName}</h4>
                    <div className="text-xs text-slate-400">
                      Slot: {formatDateTime(booking.startTime)}
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs text-slate-400">
                  {booking.status === 'waitlisted' ? (
                    <span className="text-amber-400 font-medium">FairShare auto-release enabled</span>
                  ) : (
                    <span>Routing to Lab Custodian</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Completed History */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          {historyBookings.map((booking) => (
            <div
              key={booking.id}
              className="glass-panel p-4 rounded-2xl border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <img
                  src={booking.resourceImage}
                  alt={booking.resourceName}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                />
                <div>
                  <h4 className="font-bold text-white text-sm">{booking.resourceName}</h4>
                  <div className="text-xs text-slate-400">
                    Used on {formatDate(booking.startTime)} • Return Condition:{' '}
                    <strong className="text-emerald-400">{booking.returnConditionRating || 'Pristine'}</strong>
                  </div>
                </div>
              </div>
              <div className="text-right text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800">
                  {booking.durationHours} Hours • {booking.projectType}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Certifications */}
      {activeTab === 'certs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {trainingCourses.map((course) => {
            const hasPassed = currentUser.certifications.includes(course.id);
            return (
              <div
                key={course.id}
                className={`glass-panel p-4 rounded-2xl border transition-all ${
                  hasPassed
                    ? 'border-emerald-500/30 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-900/40'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900 text-slate-300">
                        {course.safetyLevel} Hazard
                      </span>
                      {hasPassed && (
                        <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Certified
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-white text-sm">{course.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{course.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

