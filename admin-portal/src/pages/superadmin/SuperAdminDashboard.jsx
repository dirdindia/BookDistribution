import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building2, 
  MapPin, 
  BookOpen, 
  Award, 
  Flame, 
  TrendingUp, 
  Users, 
  Plus, 
  ArrowRight, 
  Send, 
  CheckCircle2, 
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Calendar,
  Layers
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import SearchableSelect from '../../components/SearchableSelect.jsx';
import api from '../../api.js';

export default function SuperAdminDashboard() {
  const { currentUser } = useAuth();
  const [locations, setLocations] = useState([]);
  const [temples, setTemples] = useState([]);
  const [centers, setCenters] = useState([]);
  const [masterBooks, setMasterBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [broadcasts, setBroadcasts] = useState([]);
  const [devotees, setDevotees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.get('/locations?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/temples?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/centers?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/books?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/campaigns?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/remarks?limit=5', { skipLoader: true }).catch(() => null),
      api.get('/devotees?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/distribution-logs?limit=all', { skipLoader: true }).catch(() => null)
    ]).then(([locRes, templeRes, centerRes, bookRes, campRes, remarkRes, devRes, logRes]) => {
      if (!mounted) return;
      if (locRes?.data?.data?.locations) setLocations(locRes.data.data.locations);
      if (templeRes?.data?.data?.temples) setTemples(templeRes.data.data.temples);
      if (centerRes?.data?.data?.centers) setCenters(centerRes.data.data.centers);
      if (bookRes?.data?.data?.books) setMasterBooks(bookRes.data.data.books);
      if (campRes?.data?.data?.campaigns) setCampaigns(campRes.data.data.campaigns);
      if (devRes?.data?.data?.devotees) setDevotees(devRes.data.data.devotees);
      if (logRes?.data?.data?.logs) setLogs(logRes.data.data.logs);
      if (remarkRes?.data?.data?.remarks) {
        setBroadcasts(remarkRes.data.data.remarks.map(r => ({
          ...r,
          id: r._id || r.id,
          content: r.content || r.message,
          sender: r.sender || r.fromRole || 'National Sankirtan Board'
        })));
      }
      setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  // Campaign Options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns (Consolidated Pan-India)',
        badge: `${campaigns.length} Total`
      },
      ...campaigns.map((c) => ({
        value: c._id || c.id,
        label: c.title,
        subtext: c.theme || undefined,
        badge: c.status || 'Active'
      }))
    ];
  }, [campaigns]);

  const filteredLogs = useMemo(() => {
    if (selectedCampaignId && selectedCampaignId !== 'All') {
      return logs.filter(l => String(l.campaignId?._id || l.campaignId || '') === selectedCampaignId);
    }
    return logs;
  }, [logs, selectedCampaignId]);

  const activeCampaign = useMemo(() => {
    if (selectedCampaignId && selectedCampaignId !== 'All') {
      return campaigns.find(c => (c._id || c.id) === selectedCampaignId) || null;
    }
    return campaigns.find(c => c.status === 'Active') || campaigns[0] || null;
  }, [campaigns, selectedCampaignId]);

  const totalNationalBooks = filteredLogs.reduce((acc, l) => acc + (l.status === 'Verified' ? (l.qty || 0) : 0), 0) || activeCampaign?.achievedQty || 0;
  const totalNationalTemples = temples.filter(t => t.status === 'Active').length || temples.length;
  const totalNationalCenters = centers.length || locations.reduce((acc, l) => acc + (l.centerCount || 0), 0);
  const totalActiveDevotees = devotees.filter(d => d.status === 'Active').length || devotees.length;

  const totalTargetQty = activeCampaign?.targetTotalQty || locations.reduce((acc, l) => acc + (l.targetQty || 0), 0) || temples.reduce((acc, t) => acc + (t.targetQty || 0), 0);
  const totalAchievedQty = filteredLogs.reduce((acc, l) => acc + (l.status === 'Verified' ? (l.qty || 0) : 0), 0) || activeCampaign?.achievedQty || locations.reduce((acc, l) => acc + (l.achievedQty || 0), 0) || temples.reduce((acc, t) => acc + (t.achievedQty || 0), 0);
  const marathonPercent = totalTargetQty > 0 ? ((totalAchievedQty / totalTargetQty) * 100).toFixed(1) : '0.0';

  const kpiCards = [
    {
      label: 'Total Books Distributed',
      value: `${totalNationalBooks.toLocaleString()} Books`,
      change: totalNationalBooks > 0 ? `${marathonPercent}% of Goal` : '0 books logged',
      icon: BookOpen,
      color: 'from-amber-500 to-saffron-600',
      tag: 'Pan-India Distribution'
    },
    {
      label: 'Active ISKCON Temples',
      value: `${totalNationalTemples} Temples`,
      change: totalNationalTemples > 0 ? `${totalNationalTemples} Enrolled` : 'No temples enrolled',
      icon: Building2,
      color: 'from-saffron-500 to-red-600',
      tag: `Across ${locations.length} Territories`
    },
    {
      label: 'Preaching Centers & BACEs',
      value: `${totalNationalCenters} Centers`,
      change: totalNationalCenters > 0 ? `${totalNationalCenters} Active` : 'No centers enrolled',
      icon: MapPin,
      color: 'from-yellow-500 to-amber-600',
      tag: 'BACE, IYF & Congregation'
    },
    {
      label: 'Sankirtan Warriors Active',
      value: `${totalActiveDevotees} Warriors`,
      change: totalActiveDevotees > 0 ? `${totalActiveDevotees} Registered` : 'No devotees enrolled',
      icon: Users,
      color: 'from-orange-500 to-saffron-700',
      tag: 'Frontline Devotees'
    }
  ];

  return (
    <div className="space-y-8 text-left">
      
      {/* ================= 1. APEX HEADER & GREETINGS ================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Level 0 • National Directorate
            </span>
            <span className="text-xs text-slate-500 font-medium">Pan-India Operations HQ</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Welcome, {currentUser?.spiritualName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Real-time national command center for Srila Prabhupada's transcendental book distribution mission.
          </p>
        </div>

        {/* Right Header Controls: Searchable Campaign Select & Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-full sm:w-72">
            <SearchableSelect
              value={selectedCampaignId}
              onChange={(val) => setSelectedCampaignId(val)}
              options={campaignOptions}
              placeholder="Select Campaign"
              searchPlaceholder="Search campaign title..."
            />
          </div>

          <Link
            to="/locations"
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-xs font-bold text-slate-800 transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <MapPin className="w-3.5 h-3.5 text-saffron-600" />
            <span>Manage Zones</span>
          </Link>

          <Link
            to="/temples"
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-xs font-bold text-slate-800 transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 text-saffron-600" />
            <span>Onboard Temple</span>
          </Link>

          <Link
            to="/broadcasts"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-saffron-600/30"
          >
            <Send className="w-3.5 h-3.5" />
            <span>New Circular</span>
          </Link>
        </div>
      </div>

      {/* ================= 2. 4 NATIONAL KPI CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((kpi, idx) => {
          const KIcon = kpi.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="luxury-card p-5 rounded-3xl bg-white border border-amber-200 shadow-md relative overflow-hidden group hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</span>
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${kpi.color} flex items-center justify-center text-white shadow-md shadow-saffron-600/20 group-hover:scale-105 transition-transform`}>
                  <KIcon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel tracking-tight">
                {kpi.value}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {kpi.change}
                </span>
                <span className="text-slate-400 font-medium">{kpi.tag}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ================= 3. ACTIVE CAMPAIGN MASTER TRACKER ================= */}
      <div className="luxury-card p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white via-amber-50/40 to-orange-50/30 border border-amber-300 shadow-xl space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-100 border border-saffron-300 text-saffron-900 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 text-saffron-600" />
              <span>National Master Campaign Live</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-cinzel">
              {activeCampaign?.title || 'No Active Campaign'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 italic font-serif">
              {activeCampaign?.theme ? `"${activeCampaign.theme}"` : 'Create a campaign in Campaign Management to start tracking.'}
            </p>
          </div>

          <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Campaign Window</span>
            <span className="text-xs font-bold text-slate-800 font-mono bg-white px-3 py-1 rounded-xl border border-amber-200">
              {activeCampaign ? `${activeCampaign.startDate ? new Date(activeCampaign.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'} to ${activeCampaign.endDate ? new Date(activeCampaign.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}` : 'No active dates'}
            </span>
          </div>
        </div>

        {/* Progress Bar & Big Numbers */}
        <div className="space-y-2">
          <div className="flex items-end justify-between text-xs sm:text-sm">
            <div>
              <span className="text-slate-500 block text-xs">National Achieved</span>
              <span className="text-2xl font-black text-saffron-700 font-mono">
                {totalAchievedQty.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 font-sans ml-1.5">Books</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 block text-xs">National Master Target</span>
              <span className="text-xl font-bold text-slate-800 font-mono">
                {totalTargetQty.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 font-sans ml-1.5">Books</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-4 rounded-full bg-amber-100 border border-amber-200 overflow-hidden p-0.5 shadow-inner">
            <div 
              style={{ width: `${Math.min(100, marathonPercent)}%` }}
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-saffron-500 to-red-600 shadow-sm transition-all duration-1000"
            ></div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
            <span className="font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{totalTargetQty > 0 ? `${marathonPercent}% of National Goal Achieved` : 'Awaiting Campaign Launch'}</span>
            </span>
            <span className="font-medium text-slate-500">{totalNationalTemples} Temples Connected</span>
          </div>
        </div>

      </div>

      {/* ================= 4. TWO-COLUMN OPERATIONAL SUMMARY ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Top Reporting Temples (SRS Summary) */}
        <div className="lg:col-span-7 luxury-card p-6 sm:p-7 rounded-3xl bg-white border border-amber-200 shadow-md space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-cinzel">
                Registered ISKCON Temples
              </h3>
              <p className="text-xs text-slate-500">Level 1 Onboarded Temples & Status</p>
            </div>
            <Link to="/temples" className="text-xs font-bold text-saffron-700 hover:text-saffron-800 flex items-center gap-1">
              <span>View All ({temples.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500 uppercase font-mono text-[10px]">
                  <th className="pb-2.5 font-bold">Temple & Location</th>
                  <th className="pb-2.5 font-bold text-center">President</th>
                  <th className="pb-2.5 font-bold text-right">Target</th>
                  <th className="pb-2.5 font-bold text-right">Achieved</th>
                  <th className="pb-2.5 font-bold text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {temples.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400 font-medium">
                      No temples onboarded yet. Click "Onboard Temple" to add the first temple.
                    </td>
                  </tr>
                ) : (
                  temples.slice(0, 5).map(t => {
                    const percent = t.targetQty > 0 ? ((t.achievedQty / t.targetQty) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={t.id || t._id} className="hover:bg-amber-50/40 transition-colors">
                        <td className="py-3">
                          <div className="font-bold text-slate-900 font-cinzel">{t.name}</div>
                          <div className="text-[10px] text-slate-500 font-sans">{t.locationName || t.locationId?.name || 'General'} • {t.centersCount || 0} Centers</div>
                        </td>
                        <td className="py-3 text-center">
                          <span className="text-[11px] font-semibold text-slate-800">{t.presidentName || 'N/A'}</span>
                        </td>
                        <td className="py-3 text-right font-mono font-medium">
                          {(t.targetQty || 0).toLocaleString()}
                        </td>
                        <td className="py-3 text-right font-mono font-bold text-saffron-700">
                          {(t.achievedQty || 0).toLocaleString()}
                        </td>
                        <td className="py-3 text-right font-mono font-bold text-emerald-700">
                          {percent}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Geographical Zones & Recent Broadcasts */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Geographical Zones Quick Card */}
          <div className="luxury-card p-6 rounded-3xl bg-white border border-amber-200 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-cinzel">
                  Geographical Zones
                </h3>
                <p className="text-xs text-slate-500">Zonal Target Distributions</p>
              </div>
              <Link to="/locations" className="text-xs font-bold text-saffron-700 hover:text-saffron-800 flex items-center gap-1">
                <span>Configure</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {locations.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400 font-medium">
                  No zones configured yet.
                </div>
              ) : (
                locations.slice(0, 4).map(loc => {
                  const percent = loc.targetQty > 0 ? ((loc.achievedQty / loc.targetQty) * 100).toFixed(1) : '0.0';
                  return (
                    <div key={loc.id || loc._id} className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200/70 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-saffron-600" />
                          <span className="font-bold text-slate-900">{loc.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">({loc.templeCount || 0} Temples)</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-700">{percent}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div style={{ width: `${Math.min(100, Number(percent))}%` }} className="h-full bg-saffron-600 rounded-full"></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recent Broadcasts Pill */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500 via-saffron-600 to-amber-700 text-white shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Latest National Circular</span>
              </span>
              {broadcasts[0]?.priority && (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/20 text-white font-bold uppercase">
                  {broadcasts[0].priority}
                </span>
              )}
            </div>
            {broadcasts.length === 0 ? (
              <p className="text-xs text-amber-100/90 py-2">
                No active national circulars published yet. Click "New Circular" to broadcast instructions.
              </p>
            ) : (
              <>
                <h4 className="text-sm font-bold font-cinzel leading-snug">
                  {broadcasts[0]?.title}
                </h4>
                <p className="text-xs text-amber-50/90 line-clamp-2 leading-relaxed">
                  {broadcasts[0]?.content}
                </p>
                <div className="pt-1 flex items-center justify-between text-[11px] text-amber-200 border-t border-white/20">
                  <span>{broadcasts[0]?.sender?.split('(')[0] || 'National Board'}</span>
                  <Link to="/broadcasts" className="font-bold text-white hover:underline flex items-center gap-1">
                    <span>View Full</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
