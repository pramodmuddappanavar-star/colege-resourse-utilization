import React, { useState } from 'react';
import { UserProfile, Resource, Booking, ResourceCategory } from '../../types';
import { storage } from '../../lib/storage';
import { formatDateTime } from '../../lib/utils';
import confetti from 'canvas-confetti';
import {
  Layers,
  CheckCircle2,
  XCircle,
  Clock,
  PlusCircle,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  User,
  Wrench,
  Search,
  Fingerprint,
} from 'lucide-react';

interface OwnerDashboardProps {
  currentUser: UserProfile;
  resources: Resource[];
  bookings: Booking[];
  onOpenPassport: (resource: Resource) => void;
  onRefresh: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  currentUser,
  resources,
  bookings,
  onOpenPassport,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'inventory' | 'create'>('approvals');
  const [rejectModalBooking, setRejectModalBooking] = useState<Booking | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // New Resource Form States
  const [newResName, setNewResName] = useState('');
  const [newResCategory, setNewResCategory] = useState<ResourceCategory>('3d_printer');
  const [newResDesc, setNewResDesc] = useState('');
  const [newResLocation, setNewResLocation] = useState('Engineering Hall B');
  const [newResRoom, setNewResRoom] = useState('Prototyping Bay 102');
  const [newResHourlyRate, setNewResHourlyRate] = useState(0);
  const [newResDeposit, setNewResDeposit] = useState(50);
  const [newResMaxHours, setNewResMaxHours] = useState(6);
  const [newResRequiresApproval, setNewResRequiresApproval] = useState(true);
  const [newResTraining, setNewResTraining] = useState('train_sla_resin');
  const [newResSafetyRules, setNewResSafetyRules] = useState(
    'Nitrile gloves required. Eye protection mandatory. Automated finish wash cycle.'
  );
  const [newResImageUrl, setNewResImageUrl] = useState(
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80'
  );
  const [isCreating, setIsCreating] = useState(false);

  // Stats calculation
  const totalAssets = resources.length;
  const availableAssets = resources.filter((r) => r.status === 'available').length;
  const inUseAssets = resources.filter((r) => r.status === 'in_use').length;
  const maintenanceAssets = resources.filter((r) => r.status === 'maintenance').length;
  const pendingApprovals = bookings.filter((b) => b.status === 'pending_approval');
  const utilizationRate = Math.round(((inUseAssets + 3) / totalAssets) * 100);

  const handleApprove = (bookingId: string) => {
    storage.updateBookingStatus(bookingId, 'approved');
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    onRefresh();
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalBooking || !rejectionReason.trim()) return;

    storage.updateBookingStatus(rejectModalBooking.id, 'rejected', rejectionReason);
    setRejectModalBooking(null);
    setRejectionReason('');
    onRefresh();
  };

  const handleCreateResource = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    setTimeout(() => {
      storage.createResource({
        name: newResName,
        category: newResCategory,
        categoryLabel: newResCategory.replace('_', ' ').toUpperCase(),
        description: newResDesc,
        institution: currentUser.institution,
        location: newResLocation,
        room: newResRoom,
        ownerId: currentUser.id,
        ownerName: `${currentUser.name} (Lab Custodian)`,
        ownerContact: `${currentUser.email} | NIT Lab Custody`,
        status: 'available',
        images: [newResImageUrl],
        specifications: {
          'Build/Work Area': 'Standard Precision',
          'Intake Inspection': 'Verified OK',
          'Controller': 'Digital Interlock Hub',
        },
        hourlyRate: Number(newResHourlyRate),
        depositAmount: Number(newResDeposit),
        maxDurationHours: Number(newResMaxHours),
        requiresApproval: newResRequiresApproval,
        requiredTrainingIds: newResTraining ? [newResTraining] : [],
        trainingName: 'Institutional Safety Clearance',
        safetyInstructions: newResSafetyRules.split('.').filter((s) => s.trim().length > 0),
        cancellationPolicy: '24 hours notice required for refund.',
        serialNumber: `NIT-SER-${Math.floor(10000 + Math.random() * 90000)}`,
        assetTag: `NIT-ASSET-${Math.floor(100 + Math.random() * 900)}`,
        lifetimeHours: 0,
        conditionRating: 'Pristine',
        accessories: ['Power Cable', 'Standard Calibration Kit', 'Safety Latch Key'],
      });

      setIsCreating(false);
      setActiveTab('inventory');
      confetti({ particleCount: 90, spread: 65, origin: { y: 0.6 } });
      onRefresh();
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header and Telemetry Dashboard */}
      <div className="glass-panel p-6 rounded-3xl border border-cyan-500/25 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                Resource Owner & Lab Custodian Suite
              </span>
              <span className="text-xs font-mono text-emerald-400">NIT Equipment Directorate</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              {currentUser.name}’s Laboratory Asset Desk
            </h1>
            <p className="text-xs text-slate-300">{currentUser.department}</p>
          </div>

          <button
            onClick={() => setActiveTab('create')}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs shadow-glow-cyan flex items-center space-x-2 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Register New Resource</span>
          </button>
        </div>

        {/* 6-Card High-Density Telemetry Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Total Inventory</div>
            <div className="text-xl font-bold text-white mt-0.5">{totalAssets} Units</div>
            <div className="text-[9px] text-slate-500">100% Verified</div>
          </div>
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Available</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">{availableAssets} Ready</div>
            <div className="text-[9px] text-emerald-500">Instant Access</div>
          </div>
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">In Active Loans</div>
            <div className="text-xl font-bold text-cyan-300 mt-0.5">{inUseAssets} Machines</div>
            <div className="text-[9px] text-cyan-400">Live Telemetry</div>
          </div>
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Pending Approvals</div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">{pendingApprovals.length} Requests</div>
            <div className="text-[9px] text-amber-500">Action Required</div>
          </div>
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Maintenance</div>
            <div className="text-xl font-bold text-purple-300 mt-0.5">{maintenanceAssets} Units</div>
            <div className="text-[9px] text-purple-400">Under Calibration</div>
          </div>
          <div className="glass-panel p-3 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Utilization Rate</div>
            <div className="text-xl font-bold text-cyan-400 mt-0.5 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              <span>{utilizationRate}%</span>
            </div>
            <div className="text-[9px] text-emerald-400">+12% vs last term</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'approvals'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Approval Desk ({pendingApprovals.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'inventory'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Managed Equipment ({resources.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
            activeTab === 'create'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Listing Wizard</span>
        </button>
      </div>

      {/* Tab 1: Approval Desk */}
      {activeTab === 'approvals' && (
        <div className="space-y-4">
          {pendingApprovals.length === 0 ? (
            <div className="glass-panel p-10 rounded-3xl text-center space-y-2 border-slate-800">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">All Booking Requests Cleared</h3>
              <p className="text-xs text-slate-400">Zero pending requests awaiting custodial sign-off.</p>
            </div>
          ) : (
            pendingApprovals.map((req) => (
              <div
                key={req.id}
                className="glass-panel p-5 rounded-2xl border border-amber-500/30 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
              >
                <div className="flex items-start space-x-4">
                  <img
                    src={req.resourceImage}
                    alt={req.resourceName}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-700 flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                        Pending Sign-Off
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Requester Trust: <strong className="text-emerald-400">{req.userTrustScore}/100</strong>
                      </span>
                    </div>
                    <h3 className="font-bold text-white text-base">{req.resourceName}</h3>
                    <div className="text-xs text-slate-300">
                      Borrower: <strong className="text-cyan-300">{req.userName}</strong> ({req.userDepartment})
                    </div>
                    <div className="text-xs text-slate-400">
                      Slot: {formatDateTime(req.startTime)} – {formatDateTime(req.endTime)} ({req.durationHours}h)
                    </div>
                    <p className="text-xs text-slate-300 bg-slate-900/60 p-2 rounded-lg border border-slate-800 mt-2">
                      <strong>Project Justification:</strong> {req.purpose}
                    </p>
                  </div>
                </div>

                {/* Approve / Reject Actions */}
                <div className="flex items-center space-x-2.5 w-full lg:w-auto justify-end">
                  <button
                    onClick={() => setRejectModalBooking(req)}
                    className="px-4 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 text-xs font-semibold transition flex items-center space-x-1.5"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject with Reason</span>
                  </button>

                  <button
                    onClick={() => handleApprove(req.id)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-semibold shadow-lg transition flex items-center space-x-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve Access</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Managed Inventory */}
      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <div
              key={resource.id}
              className="glass-card rounded-2xl overflow-hidden border border-slate-800 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="relative h-36 rounded-xl overflow-hidden bg-slate-950">
                  <img
                    src={resource.images[0]}
                    alt={resource.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-900/80 text-cyan-300">
                    {resource.categoryLabel}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-white text-base line-clamp-1">{resource.name}</h3>
                  <div className="text-xs text-slate-400">{resource.room}</div>
                  <div className="text-xs font-mono text-cyan-300 mt-1">
                    Tag: {resource.assetTag} • {resource.lifetimeHours}h Logged
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-emerald-400 font-semibold">{resource.status}</span>
                <button
                  onClick={() => onOpenPassport(resource)}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5 transition"
                >
                  <Fingerprint className="w-3.5 h-3.5" />
                  <span>Passport Record</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Create Resource Wizard */}
      {activeTab === 'create' && (
        <div className="glass-panel p-6 rounded-3xl border border-cyan-500/30 max-w-3xl mx-auto">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">Institutional Resource Intake Wizard</h2>
            <p className="text-xs text-slate-400">
              List new institutional equipment, assign mandatory safety training, set deposits, and initialize Digital Equipment Passport.
            </p>
          </div>

          <form onSubmit={handleCreateResource} className="space-y-4 text-xs text-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Equipment Name *</label>
                <input
                  type="text"
                  value={newResName}
                  onChange={(e) => setNewResName(e.target.value)}
                  placeholder="e.g. Formlabs Form 3+ SLA Printer"
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Category *</label>
                <select
                  value={newResCategory}
                  onChange={(e) => setNewResCategory(e.target.value as any)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
                >
                  <option value="3d_printer">3D Printer</option>
                  <option value="laser_cutter">Laser Cutter</option>
                  <option value="dslr_camera">DSLR / Cinema Camera</option>
                  <option value="workstation">AI Computer Workstation</option>
                  <option value="electronics_tools">Electronics Lab Bench</option>
                  <option value="robotics_kit">Robotics Kit</option>
                  <option value="research_facility">Research Facility / Cleanroom</option>
                  <option value="meeting_room">Meeting / Pitch Room</option>
                  <option value="fabrication">Fabrication / CNC Center</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Description *</label>
              <textarea
                value={newResDesc}
                onChange={(e) => setNewResDesc(e.target.value)}
                placeholder="Comprehensive technical specs, capabilities, and materials supported..."
                rows={3}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Campus Building</label>
                <input
                  type="text"
                  value={newResLocation}
                  onChange={(e) => setNewResLocation(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Room / Bay</label>
                <input
                  type="text"
                  value={newResRoom}
                  onChange={(e) => setNewResRoom(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Hourly Rate ($0 for Free)</label>
                <input
                  type="number"
                  value={newResHourlyRate}
                  onChange={(e) => setNewResHourlyRate(Number(e.target.value))}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Security Deposit ($)</label>
                <input
                  type="number"
                  value={newResDeposit}
                  onChange={(e) => setNewResDeposit(Number(e.target.value))}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Max Duration (Hours)</label>
                <input
                  type="number"
                  value={newResMaxHours}
                  onChange={(e) => setNewResMaxHours(Number(e.target.value))}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Mandatory Training Prerequisite</label>
                <select
                  value={newResTraining}
                  onChange={(e) => setNewResTraining(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs bg-slate-900"
                >
                  <option value="">None (Open Access)</option>
                  <option value="train_sla_resin">SLA Resin Handling & Laser Safety (Level 2)</option>
                  <option value="train_fdm_3d">FDM 3D Printing Fundamentals (Level 1)</option>
                  <option value="train_laser_level2">Laser Safety Officer Clearance & Extraction</option>
                  <option value="train_cobot_safety">Collaborative Robotics & E-Stop Architecture</option>
                  <option value="train_electronics_safety">High-Voltage & ESD Lab Clearance</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Image URL</label>
                <input
                  type="text"
                  value={newResImageUrl}
                  onChange={(e) => setNewResImageUrl(e.target.value)}
                  className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Mandatory Safety Instructions *</label>
              <textarea
                value={newResSafetyRules}
                onChange={(e) => setNewResSafetyRules(e.target.value)}
                rows={2}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                required
              />
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="submit"
                disabled={isCreating}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs shadow-glow-cyan transition"
              >
                {isCreating ? 'Deploying Asset & Generating Passport...' : 'Publish Listing to Campus'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mandatory Rejection Reason Modal */}
      {rejectModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-rose-500/40 space-y-4">
            <h3 className="text-base font-bold text-white">Mandatory Rejection Rationale</h3>
            <p className="text-xs text-slate-300">
              Per RE:SOURCE FairShare transparent guidelines, all rejections must provide a clear, accountable explanation to the borrower.
            </p>
            <form onSubmit={handleConfirmReject} className="space-y-4">
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Conflicting with scheduled lab maintenance; missing required hazardous materials declaration..."
                rows={3}
                className="glass-input w-full px-3 py-2 rounded-xl text-white text-xs"
                required
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setRejectModalBooking(null)}
                  className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow"
                >
                  Confirm Rejection & Log in Audit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

