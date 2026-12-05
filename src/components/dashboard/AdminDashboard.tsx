import React from 'react';
import { UserProfile, Resource, Booking, Incident } from '../../types';
import { storage } from '../../lib/storage';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  ShieldCheck,
  Building2,
  Users,
  Activity,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  FileText,
  Download,
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: UserProfile;
  resources: Resource[];
  bookings: Booking[];
  incidents: Incident[];
  onOpenAudit: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  resources,
  bookings,
  incidents,
  onOpenAudit,
}) => {
  // Category breakdown for Pie Chart
  const categoryCountMap: Record<string, number> = {};
  resources.forEach((r) => {
    categoryCountMap[r.categoryLabel] = (categoryCountMap[r.categoryLabel] || 0) + 1;
  });

  const categoryChartData = Object.entries(categoryCountMap).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#00f0ff', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#6366f1'];

  // Monthly Activity for Line / Bar Chart
  const monthlyActivityData = [
    { month: 'May', bookings: 38, utilization: 72, hours: 210 },
    { month: 'Jun', bookings: 54, utilization: 78, hours: 320 },
    { month: 'Jul', bookings: 62, utilization: 84, hours: 410 },
    { month: 'Aug', bookings: 49, utilization: 76, hours: 350 },
    { month: 'Sep', bookings: 88, utilization: 91, hours: 590 },
    { month: 'Oct', bookings: 104, utilization: 94, hours: 740 },
  ];

  const totalUsers = 428;
  const totalInstitutions = 8;
  const completedLoans = bookings.filter((b) => b.status === 'completed').length + 84;
  const activeIncidents = incidents.filter((i) => i.status === 'reported' || i.status === 'investigating').length;
  const averageUtilization = 92;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Admin Header */}
      <div className="glass-panel p-6 rounded-3xl border border-cyan-500/25 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30">
                Vice Provost for Research & Platform Administration
              </span>
              <span className="text-xs font-mono text-emerald-400">Institutional Multi-Tenant Core</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Global Platform Command & Analytics
            </h1>
            <p className="text-xs text-slate-300">
              {currentUser.name} • {currentUser.institution}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onOpenAudit}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 font-mono text-xs flex items-center space-x-1.5 transition"
            >
              <FileText className="w-4 h-4" />
              <span>Inspect Global Audit Log</span>
            </button>
          </div>
        </div>

        {/* 6 High-Level Key Performance Indicators */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Registered Innovators</div>
            <div className="text-xl font-bold text-white mt-0.5 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>{totalUsers}</span>
            </div>
            <div className="text-[9px] text-emerald-400">+28 this week</div>
          </div>

          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Institutions Connected</div>
            <div className="text-xl font-bold text-white mt-0.5 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-purple-400" />
              <span>{totalInstitutions}</span>
            </div>
            <div className="text-[9px] text-slate-400">NIT Main & Regional Hubs</div>
          </div>

          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Listed Equipment</div>
            <div className="text-xl font-bold text-cyan-300 mt-0.5">{resources.length} Assets</div>
            <div className="text-[9px] text-slate-400">$1.2M CapEx Unlocked</div>
          </div>

          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Completed Loans</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">{completedLoans}</div>
            <div className="text-[9px] text-emerald-500">99.4% Damage-Free</div>
          </div>

          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Asset Utilization</div>
            <div className="text-xl font-bold text-white mt-0.5 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>{averageUtilization}%</span>
            </div>
            <div className="text-[9px] text-emerald-400">High Efficiency</div>
          </div>

          <div className="glass-panel p-3.5 rounded-2xl border-slate-800">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Active Incidents</div>
            <div className="text-xl font-bold text-amber-400 mt-0.5">{activeIncidents}</div>
            <div className="text-[9px] text-slate-400">Under Review</div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Platform Monthly Booking Volume */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-base">Monthly Institutional Booking Trends</h3>
              <p className="text-xs text-slate-400">Total verified machine hours and reservation volume.</p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono text-cyan-400">
              <Activity className="w-3.5 h-3.5" />
              <span>Live NIT Stream</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: 'rgba(56, 189, 248, 0.3)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="bookings" fill="#00f0ff" radius={[6, 6, 0, 0]} name="Completed Bookings" />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Operating Hours" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Category Distribution */}
        <div className="glass-panel p-6 rounded-3xl border-slate-800 space-y-4">
          <div>
            <h3 className="font-bold text-white text-base">Asset Category Distribution</h3>
            <p className="text-xs text-slate-400">Hardware classification across campus.</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d1527',
                    borderColor: 'rgba(56, 189, 248, 0.3)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-800">
            {categoryChartData.slice(0, 4).map((entry, index) => (
              <div key={entry.name} className="flex items-center space-x-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-slate-300 truncate">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

