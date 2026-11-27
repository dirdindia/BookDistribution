import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  Layers,
  ChevronRight,
  Eye,
  Building2,
  Users,
  Flame,
  Award,
  Sparkles,
  Download,
  Filter,
  CheckCircle2,
  RefreshCw,
  Loader2,
  Phone,
  Mail,
  MapPin,
  Search,
  BookOpen,
  Calendar,
  Check
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import MonitoringDrilldownModal from '../../components/MonitoringDrilldownModal';
import api from '../../api';

export default function CenterMonitoring() {
  const { currentUser } = useAuth();

  const [devotees, setDevotees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filters
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Drilldown Modal & State
  const [selectedDevotee, setSelectedDevotee] = useState(null);

  // Center-wide Recent Live Verified Logs
  const [recentLogs, setRecentLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // Campaign Options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns',
        badge: `${campaigns.length} Total`
      },
      ...campaigns.map(c => ({
        value: c._id || c.id,
        label: c.title,
        subtext: c.theme || undefined,
        badge: c.status || 'Active'
      }))
    ];
  }, [campaigns]);

  // Fetch campaigns for dropdown
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const res = await api.get('/campaigns');
        const list = res.data?.data?.campaigns || [];
        setCampaigns(list);
      } catch (err) {
        console.error('Failed to load campaigns for center monitoring:', err);
      }
    };
    fetchCampaigns();
  }, []);

  // Center Master Target for aggregated KPI cards
  const [centerMasterTarget, setCenterMasterTarget] = useState({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });

  const fetchCenterMasterStats = useCallback(async () => {
    try {
      const tgtRes = await api.get('/targets', {
        params: {
          centerId: currentUser?.centerId,
          campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined,
          targetLevel: 'CENTER',
          limit: 10
        },
        skipLoader: true
      });
      const targets = (tgtRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
      if (targets.length > 0) {
        setCenterMasterTarget({
          targetQty: targets.reduce((acc, t) => acc + (t.totalQty || 0), 0),
          targetLaxmi: targets.reduce((acc, t) => acc + (t.totalLaxmi || 0), 0),
          achievedQty: targets.reduce((acc, t) => acc + (t.achievedQty || 0), 0),
          achievedLaxmi: targets.reduce((acc, t) => acc + (t.achievedLaxmi || 0), 0)
        });
      } else {
        setCenterMasterTarget({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
      }
    } catch (e) {
      setCenterMasterTarget({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
    }
  }, [currentUser?.centerId, selectedCampaignId]);

  useEffect(() => {
    fetchCenterMasterStats();
  }, [fetchCenterMasterStats]);

  // Fetch paginated devotees from API
  const fetchPaginatedDevotees = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }
      const res = await api.get('/devotees', { params });

      const data = res.data?.data || {};
      const items = data.devotees || [];
      const pagination = data.pagination || {};

      setDevotees(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotees for monitoring:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCampaignId, searchTerm]);

  // Fetch live recent verified distribution logs
  const fetchRecentLogs = useCallback(async () => {
    try {
      setLogsLoading(true);
      const params = { limit: 6, status: 'Verified' };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      const res = await api.get('/distribution-logs', { params });
      setRecentLogs(res.data?.data?.logs || []);
    } catch (err) {
      console.error('Failed to load recent logs for center monitoring:', err);
    } finally {
      setLogsLoading(false);
    }
  }, [selectedCampaignId]);

  useEffect(() => {
    fetchPaginatedDevotees(currentPage);
    fetchRecentLogs();
  }, [currentPage, selectedCampaignId, searchTerm, fetchPaginatedDevotees, fetchRecentLogs]);

  // Reset page to 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCampaignId, searchTerm]);

  return (
    <div className="space-y-8 pb-12 text-left font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <TrendingUp className="w-3.5 h-3.5 text-saffron-600" />
            Level 3: Center-Level Real-Time Monitoring
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Devotee Warriors Real-Time Monitoring
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Consolidated devotee scorecards with individual book targets, live field log verification, and drill-down metrics.
          </p>
        </div>

        {/* Right Header Controls: Searchable Campaign Select & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-72">
            <SearchableSelect
              value={selectedCampaignId}
              onChange={(val) => setSelectedCampaignId(val)}
              options={campaignOptions}
              placeholder="Select Campaign"
              searchPlaceholder="Search campaign title..."
            />
          </div>

          <button
            onClick={() => {
              fetchPaginatedDevotees(currentPage);
              fetchRecentLogs();
            }}
            className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer"
            title="Refresh scorecard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800 transition-all shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export / Print Report
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Total Target
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-stone-900 mt-1">
            {(centerMasterTarget.targetQty || devotees.reduce((sum, d) => sum + (Number(d.targetQty) || 0), 0)).toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-stone-500 font-mono">
            ₹{(centerMasterTarget.targetLaxmi || devotees.reduce((sum, d) => sum + (Number(d.targetLaxmi) || (Number(d.targetQty) || 0) * 250), 0)).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Achieved Books
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-saffron-700 mt-1">
            {(centerMasterTarget.achievedQty || devotees.reduce((sum, d) => sum + (Number(d.achievedQty) || 0), 0)).toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-mono font-semibold">
            ₹{(centerMasterTarget.achievedLaxmi || devotees.reduce((sum, d) => sum + (Number(d.achievedLaxmi) || (Number(d.achievedQty) || 0) * 250), 0)).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Registered Warriors
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-stone-900 mt-1">
            {totalItems}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">Devotees</span>
          </div>
          <span className="text-[11px] text-stone-500 font-mono">
            {devotees.filter(d => (d.achievedQty || 0) > 0).length} Active in Field
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Overall Progress
          </span>
          {(() => {
            const totTgt = centerMasterTarget.targetQty || devotees.reduce((sum, d) => sum + (Number(d.targetQty) || 0), 0);
            const totAch = centerMasterTarget.achievedQty || devotees.reduce((sum, d) => sum + (Number(d.achievedQty) || 0), 0);
            const rawPct = totTgt > 0 ? (totAch / totTgt) * 100 : 0;
            const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
            const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;
            return (
              <>
                <div className="text-xl sm:text-2xl font-bold font-cinzel text-emerald-800 mt-1">
                  {displayPct}
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden mt-1.5">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${totAch > 0 ? Math.max(4, Math.min(100, rawPct)) : 0}%` }}
                  />
                </div>
              </>
            );
          })()}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search devotee spiritual name, legal name, phone..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>
      </div>

      {/* Main Monitoring Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900">
              Center Devotee Warriors Consolidated Scorecard
            </h2>
            <p className="text-xs text-stone-500">
              Click on any devotee row or &ldquo;View Details&rdquo; to monitor full book-wise targets, achievements, and individual distribution logs.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Total Warriors: <strong className="text-saffron-900">{totalItems}</strong>
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-y border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-cinzel">Devotee Name</th>
                <th className="py-3 px-4">Guiding Mentor</th>
                <th className="py-3 px-4 text-right">Target Qty</th>
                <th className="py-3 px-4 text-right">Target Amount (₹)</th>
                <th className="py-3 px-4 text-right">Achieved Qty</th>
                <th className="py-3 px-4 text-right">Achieved Amount (₹)</th>
                <th className="py-3 px-4 text-center">% Achieved</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right pr-6">Monitoring Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading && devotees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                    <span>Loading devotees scorecard...</span>
                  </td>
                </tr>
              ) : devotees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p>No devotees found for this filter.</p>
                  </td>
                </tr>
              ) : (
                devotees.map((dev) => {
                  const targetQty = Number(dev.targetQty) || 0;
                  const targetLaxmi = Number(dev.targetLaxmi) || targetQty * 250;
                  const achievedQty = Number(dev.achievedQty) || 0;
                  const achievedLaxmi = Number(dev.achievedLaxmi) || achievedQty * 250;
                  const rawPct = targetQty > 0 ? (achievedQty / targetQty) * 100 : 0;
                  const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
                  const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;

                  return (
                    <tr
                      key={dev._id || dev.id}
                      onClick={() => setSelectedDevotee(dev)}
                      className="hover:bg-amber-50/50 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900 font-cinzel group-hover:text-saffron-700 transition-colors text-sm">
                          {dev.spiritualName || dev.materialName}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          {dev.materialName} • <span className="font-mono text-saffron-800">{dev.phone}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-stone-600">
                        {dev.guideName || '—'}
                      </td>

                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        {targetQty.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        ₹{targetLaxmi.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-saffron-700 font-mono">
                        {achievedQty.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono">
                        ₹{achievedLaxmi.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-bold font-mono text-[10px] ${
                            pct >= 80
                              ? 'bg-emerald-100 text-emerald-800'
                              : pct >= 50
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-saffron-100 text-saffron-800'
                          }`}
                        >
                          {displayPct}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                          Active
                        </span>
                      </td>

                      {/* Monitoring Actions: Pure View / Drilldown Only */}
                      <td className="py-3.5 px-4 text-right pr-6">
                        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setSelectedDevotee(dev)}
                            className="px-3 py-1.5 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-saffron-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            title="View Full Book Details & Distribution Logs"
                          >
                            <Eye className="w-3.5 h-3.5 text-saffron-700" />
                            <span>View Details</span>
                            <ChevronRight className="w-3.5 h-3.5 text-saffron-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Bar */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(p) => {
            setCurrentPage(p);
            fetchPaginatedDevotees(p);
          }}
          isLoading={loading}
        />
      </div>

      {/* Live Verified Sankirtan Activity Feed */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs p-5">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <h3 className="font-cinzel font-bold text-sm text-stone-900">
              Recent Center Distribution Logs
            </h3>
          </div>
          <span className="text-xs text-stone-500 font-mono">Live verified field feed</span>
        </div>

        {logsLoading ? (
          <div className="py-8 text-center text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-1 text-saffron-500" />
            <span className="text-xs">Streaming verified logs...</span>
          </div>
        ) : recentLogs.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">No distribution logs recorded yet for this center.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentLogs.map((log) => (
              <div
                key={log._id || log.id}
                className="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/70 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between font-semibold text-stone-800">
                  <span className="truncate max-w-[150px] font-cinzel">
                    {log.devoteeId?.spiritualName || log.devoteeId?.materialName || 'Devotee'}
                  </span>
                  <span className="text-emerald-700 font-mono font-bold">
                    +{log.qty || 1} books
                  </span>
                </div>
                <div className="text-[11px] text-stone-500 flex items-center justify-between">
                  <span>{log.bookType || 'Bhagavad Gita'}</span>
                  <span className="font-mono text-stone-700">₹{log.amountCollected || 0}</span>
                </div>
                <div className="text-[10px] text-stone-400 flex items-center justify-between pt-1 border-t border-amber-100">
                  <span className="truncate max-w-[150px]">{log.distributionSpot}</span>
                  <span className="font-mono">{log.date ? new Date(log.date).toLocaleDateString('en-IN') : 'Today'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ================= UNIVERSAL MONITORING DRILLDOWN MODAL ================= */}
      <MonitoringDrilldownModal
        isOpen={Boolean(selectedDevotee)}
        onClose={() => setSelectedDevotee(null)}
        initialEntity={selectedDevotee}
        initialLevel="DEVOTEE"
        campaignId={selectedCampaignId}
      />
    </div>
  );
}
