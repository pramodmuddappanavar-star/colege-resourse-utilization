import React, { useState, useMemo } from 'react';
import { Resource, UserProfile, ResourceCategory } from '../../types';
import { ResourceCard } from './ResourceCard';
import {
  Search,
  Filter,
  Grid,
  List,
  Sparkles,
  Layers,
  MapPin,
  CheckCircle2,
  DollarSign,
  GraduationCap,
} from 'lucide-react';

interface ExploreResourcesProps {
  resources: Resource[];
  currentUser: UserProfile;
  onRequestAccess: (resource: Resource) => void;
  onOpenPassport: (resource: Resource) => void;
  onOpenAI: () => void;
}

export const ExploreResources: React.FC<ExploreResourcesProps> = ({
  resources,
  currentUser,
  onRequestAccess,
  onOpenPassport,
  onOpenAI,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [onlyPreCleared, setOnlyPreCleared] = useState(false);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'all', label: 'All Equipment' },
    { id: '3d_printer', label: '3D Printers' },
    { id: 'laser_cutter', label: 'Laser Cutters' },
    { id: 'dslr_camera', label: 'DSLR & Cinema' },
    { id: 'workstation', label: 'AI Superstations' },
    { id: 'electronics_tools', label: 'Electronics Lab' },
    { id: 'robotics_kit', label: 'Robotics & Cobots' },
    { id: 'research_facility', label: 'Cleanrooms & Facilities' },
    { id: 'meeting_room', label: 'Meeting Rooms' },
    { id: 'fabrication', label: 'Fabrication / CNC' },
  ];

  const locations = useMemo(() => {
    const locs = new Set(resources.map((r) => r.location));
    return ['all', ...Array.from(locs)];
  }, [resources]);

  const filteredResources = useMemo(() => {
    return resources
      .filter((r) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matches =
            r.name.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q) ||
            r.room.toLowerCase().includes(q) ||
            r.categoryLabel.toLowerCase().includes(q) ||
            r.ownerName.toLowerCase().includes(q);
          if (!matches) return false;
        }

        // Category
        if (selectedCategory !== 'all' && r.category !== selectedCategory) {
          return false;
        }

        // Location
        if (selectedLocation !== 'all' && r.location !== selectedLocation) {
          return false;
        }

        // Availability
        if (selectedAvailability !== 'all') {
          if (selectedAvailability === 'available' && r.status !== 'available') return false;
          if (selectedAvailability === 'in_use' && r.status !== 'in_use') return false;
          if (selectedAvailability === 'maintenance' && r.status !== 'maintenance') return false;
        }

        // Price
        if (priceFilter === 'free' && r.hourlyRate > 0) return false;
        if (priceFilter === 'paid' && r.hourlyRate === 0) return false;

        // Pre-cleared safety training
        if (onlyPreCleared) {
          const isCleared = r.requiredTrainingIds.every((id) =>
            currentUser.certifications.includes(id)
          );
          if (!isCleared) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        }
        if (sortBy === 'rate_asc') {
          return a.hourlyRate - b.hourlyRate;
        }
        if (sortBy === 'rate_desc') {
          return b.hourlyRate - a.hourlyRate;
        }
        if (sortBy === 'hours_desc') {
          return b.lifetimeHours - a.lifetimeHours;
        }
        return 0;
      });
  }, [
    resources,
    searchQuery,
    selectedCategory,
    selectedLocation,
    selectedAvailability,
    priceFilter,
    onlyPreCleared,
    sortBy,
    currentUser.certifications,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Header with Title and AI Matcher Callout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Northstar Institute Asset Directory</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Explore Institutional Resources
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Discover and book verified equipment across campuses, research institutes, and fabrication cores.
          </p>
        </div>

        <button
          onClick={onOpenAI}
          className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-900/60 to-cyan-900/60 border border-purple-500/40 text-purple-200 hover:text-white font-semibold text-xs flex items-center space-x-2 shadow-lg transition-all transform hover:scale-[1.02]"
        >
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <span>Launch AI Project Matcher</span>
        </button>
      </div>

      {/* Search Bar & Primary Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by equipment name, specifications, room number, or custodian..."
              className="glass-input w-full pl-11 pr-4 py-3 rounded-2xl text-sm text-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300 font-mono"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick sorting and view toggle */}
          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="glass-input px-3.5 py-3 rounded-2xl text-xs text-white bg-slate-900"
            >
              <option value="featured">Sort: Featured First</option>
              <option value="rate_asc">Rate: Free / Lowest First</option>
              <option value="rate_desc">Rate: Highest First</option>
              <option value="hours_desc">Utilization: Most Experienced</option>
            </select>

            <div className="flex items-center bg-slate-900/80 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl transition ${
                  viewMode === 'grid' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-white'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-xl transition ${
                  viewMode === 'list' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-white'
                }`}
                title="Compact List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Horizontal Scrolling Bar */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow-cyan font-semibold'
                  : 'bg-slate-900/70 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800/80'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Secondary Filter Bar */}
        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Location selector */}
            <div className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="bg-transparent text-slate-300 hover:text-white focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Campus Buildings</option>
                {locations.filter((l) => l !== 'all').map((loc) => (
                  <option key={loc} value={loc} className="bg-slate-900">{loc}</option>
                ))}
              </select>
            </div>

            <span className="text-slate-700 hidden sm:inline">|</span>

            {/* Status selector */}
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="bg-transparent text-slate-300 hover:text-white focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Live Availability</option>
                <option value="available" className="bg-slate-900">Available Now</option>
                <option value="in_use" className="bg-slate-900">Currently In Session</option>
                <option value="maintenance" className="bg-slate-900">In Maintenance</option>
              </select>
            </div>

            <span className="text-slate-700 hidden sm:inline">|</span>

            {/* Price selector */}
            <div className="flex items-center space-x-1.5">
              <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="bg-transparent text-slate-300 hover:text-white focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-slate-900">Any Pricing</option>
                <option value="free" className="bg-slate-900">100% Free / Subsidized</option>
                <option value="paid" className="bg-slate-900">Hourly Fee Based</option>
              </select>
            </div>

            <span className="text-slate-700 hidden sm:inline">|</span>

            {/* Only pre-cleared for me toggle */}
            <label className="flex items-center space-x-2 cursor-pointer text-slate-300 hover:text-white">
              <input
                type="checkbox"
                checked={onlyPreCleared}
                onChange={(e) => setOnlyPreCleared(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-cyan-500 bg-slate-900 border-slate-700"
              />
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                <span>Pre-Cleared for My Profile</span>
              </span>
            </label>
          </div>

          <div className="font-mono text-slate-400 text-[11px]">
            Showing <strong className="text-cyan-400">{filteredResources.length}</strong> of {resources.length} assets
          </div>
        </div>
      </div>

      {/* Resource Grid / List */}
      {filteredResources.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3 border-slate-800">
          <Layers className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Matching Resources Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try adjusting your search criteria, clearing active filters, or asking the AI Assistant for recommendations.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedLocation('all');
              setSelectedAvailability('all');
              setPriceFilter('all');
              setOnlyPreCleared(false);
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 font-medium text-xs transition"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              onRequestAccess={onRequestAccess}
              onOpenPassport={onOpenPassport}
              hasCertifiedTraining={resource.requiredTrainingIds.every((id) =>
                currentUser.certifications.includes(id)
              )}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredResources.map((resource) => (
            <div
              key={resource.id}
              className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800"
            >
              <div className="flex items-center space-x-4">
                <img
                  src={resource.images[0]}
                  alt={resource.name}
                  className="w-16 h-16 rounded-xl object-cover border border-cyan-500/30 flex-shrink-0"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {resource.categoryLabel}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Tag: {resource.assetTag}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm mt-0.5">{resource.name}</h4>
                  <div className="text-xs text-slate-400">{resource.room} • Custodian: {resource.ownerName}</div>
                </div>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => onOpenPassport(resource)}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 transition"
                >
                  Passport
                </button>
                <button
                  onClick={() => onRequestAccess(resource)}
                  disabled={resource.status === 'maintenance'}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow-cyan hover:from-cyan-400 hover:to-blue-500 transition"
                >
                  Request Access
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

