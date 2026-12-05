import React from 'react';
import { Resource } from '../../types';
import { formatCurrency } from '../../lib/utils';
import {
  MapPin,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Award,
  ChevronRight,
  Fingerprint,
} from 'lucide-react';

interface ResourceCardProps {
  resource: Resource;
  onRequestAccess: (resource: Resource) => void;
  onOpenPassport: (resource: Resource) => void;
  hasCertifiedTraining: boolean;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onRequestAccess,
  onOpenPassport,
  hasCertifiedTraining,
}) => {
  const getStatusBadge = () => {
    switch (resource.status) {
      case 'available':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Available Now
          </span>
        );
      case 'in_use':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            In Active Session
          </span>
        );
      case 'maintenance':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            Scheduled Maintenance
          </span>
        );
      case 'reserved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            Reserved
          </span>
        );
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col group h-full border border-slate-800/80 hover:border-cyan-500/30 shadow-glass">
      {/* Image Thumbnail Container */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-950">
        <img
          src={resource.images[0]}
          alt={resource.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-transparent opacity-90" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <span className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-cyan-300 border border-cyan-500/30 shadow-sm">
            {resource.categoryLabel}
          </span>
          {getStatusBadge()}
        </div>

        {/* Passport Trigger pill on image */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenPassport(resource);
          }}
          className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-slate-900/85 hover:bg-cyan-950/90 text-slate-300 hover:text-cyan-300 border border-slate-700/80 hover:border-cyan-500/40 backdrop-blur-md transition flex items-center gap-1.5 shadow-md"
          title="Open Digital Equipment Passport"
        >
          <Fingerprint className="w-3.5 h-3.5 text-cyan-400" />
          <span>Passport #{resource.assetTag}</span>
        </button>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-bold text-lg text-white group-hover:text-cyan-300 transition-colors line-clamp-1 mb-1">
            {resource.name}
          </h3>

          <div className="flex items-center space-x-1.5 text-xs text-slate-400 mb-2.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
            <span className="truncate">{resource.room}</span>
          </div>

          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-3">
            {resource.description}
          </p>

          {/* Key Specifications Chips */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {Object.entries(resource.specifications)
              .slice(0, 2)
              .map(([key, val]) => (
                <span
                  key={key}
                  className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-900/70 border border-slate-800 text-slate-300"
                >
                  <strong className="text-slate-400">{key}:</strong> {val}
                </span>
              ))}
          </div>
        </div>

        {/* Footer Area: Pricing, Safety Badge, Action */}
        <div className="pt-3 border-t border-slate-800/80 space-y-3">
          {/* Safety & Prerequisite Status */}
          <div className="flex items-center justify-between text-xs">
            {resource.requiredTrainingIds.length > 0 ? (
              hasCertifiedTraining ? (
                <div className="flex items-center space-x-1 text-emerald-400 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Safety Certified</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 text-amber-400 text-[11px]">
                  <Award className="w-3.5 h-3.5" />
                  <span>Requires {resource.trainingName?.split('(')[0] || 'Training'}</span>
                </div>
              )
            ) : (
              <div className="flex items-center space-x-1 text-slate-400 text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                <span>Open Clearance</span>
              </div>
            )}

            <div className="text-right">
              <span className="font-bold text-sm text-cyan-300">
                {formatCurrency(resource.hourlyRate)}
              </span>
              {resource.hourlyRate > 0 && <span className="text-[10px] text-slate-400">/hr</span>}
              {resource.depositAmount > 0 && (
                <span className="text-[10px] text-slate-400 block">
                  (${resource.depositAmount} deposit)
                </span>
              )}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => onRequestAccess(resource)}
            disabled={resource.status === 'maintenance'}
            className={`w-full py-2.5 px-4 rounded-xl font-medium text-xs flex items-center justify-center space-x-1.5 transition-all shadow-sm ${
              resource.status === 'maintenance'
                ? 'bg-slate-800/50 text-slate-500 border border-slate-800 cursor-not-allowed'
                : 'bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-white border border-cyan-500/30 hover:border-cyan-400 hover:shadow-glow-cyan'
            }`}
          >
            <span>{resource.status === 'in_use' ? 'Join Waitlist / Reserve' : 'Request Access'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

