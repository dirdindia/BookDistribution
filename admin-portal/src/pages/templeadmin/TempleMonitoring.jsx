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
  Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import MonitoringDrilldownModal from '../../components/MonitoringDrilldownModal';
import api from '../../api';

export default function TempleMonitoring() {
  const { currentUser } = useAuth();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Campaign Filter & Search
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Hierarchical Drilldown Modal State
  const [selectedCategory, setSelectedCategory] = useState(null);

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
        console.error('Failed to load campaigns for temple monitoring:', err);
      }
    };
    fetchCampaigns();
  }, []);

  // Temple Master Target for aggregated KPI cards
  const [templeMasterTarget, setTempleMasterTarget] = useState({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });

  const fetchTempleMasterStats = useCallback(async () => {
    try {
      const tgtRes = await api.get('/targets', {
        params: {
          templeId: currentUser?.templeId,
          campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined,
          targetLevel: 'TEMPLE',
          limit: 10
        },
        skipLoader: true
      });
      const targets = (tgtRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
      if (targets.length > 0) {
        setTempleMasterTarget({
          targetQty: targets.reduce((acc, t) => acc + (t.totalQty || 0), 0),
          targetLaxmi: targets.reduce((acc, t) => acc + (t.totalLaxmi || 0), 0),
          achievedQty: targets.reduce((acc, t) => acc + (t.achievedQty || 0), 0),
          achievedLaxmi: targets.reduce((acc, t) => acc + (t.achievedLaxmi || 0), 0)
        });
      } else {
        setTempleMasterTarget({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
      }
    } catch (e) {
      setTempleMasterTarget({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
    }
  }, [currentUser?.templeId, selectedCampaignId]);

  useEffect(() => {
    fetchTempleMasterStats();
  }, [fetchTempleMasterStats]);

  // Fetch paginated categories from API with campaign & search filters
  const fetchPaginatedCategories = useCallback(async (page = 1) => {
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
      const res = await api.get('/categories', { params });

      const data = res.data?.data || {};
      const items = data.categories || [];
      const pagination = data.pagination || {};

      setCategories(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load categories for monitoring:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCampaignId, searchTerm]);

  useEffect(() => {
    fetchPaginatedCategories(currentPage);
  }, [currentPage, fetchPaginatedCategories]);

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
            Level 1: Temple-Level Real-Time Monitoring
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Category Real-Time Monitoring
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Live Category scorecard with book-wise Target vs Achievement, server-side pagination, and full hierarchical drill-down.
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
            onClick={() => fetchPaginatedCategories(currentPage)}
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
            {(templeMasterTarget.targetQty || categories.reduce((sum, c) => sum + (Number(c.targetQty) || 0), 0)).toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-stone-500 font-mono">
            ₹{(templeMasterTarget.targetLaxmi || categories.reduce((sum, c) => sum + (Number(c.targetLaxmi) || (Number(c.targetQty) || 0) * 250), 0)).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Achieved Books
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-saffron-700 mt-1">
            {(templeMasterTarget.achievedQty || categories.reduce((sum, c) => sum + (Number(c.achievedQty) || 0), 0)).toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-mono font-semibold">
            ₹{(templeMasterTarget.achievedLaxmi || categories.reduce((sum, c) => sum + (Number(c.achievedLaxmi) || (Number(c.achievedQty) || 0) * 250), 0)).toLocaleString('en-IN')}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Categories & Centers
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-stone-900 mt-1">
            {totalItems}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">Categories</span>
          </div>
          <span className="text-[11px] text-stone-500 font-mono">
            {categories.reduce((sum, c) => sum + (Number(c.centerCount) || 0), 0)} Registered Centers
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Overall Progress
          </span>
          {(() => {
            const totTgt = templeMasterTarget.targetQty || categories.reduce((sum, c) => sum + (Number(c.targetQty) || 0), 0);
            const totAch = templeMasterTarget.achievedQty || categories.reduce((sum, c) => sum + (Number(c.achievedQty) || 0), 0);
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
            placeholder="Search category name, code, coordinator..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>
      </div>

      {/* Main Monitoring Table */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900">
              Temple Categories Consolidated Scorecard
            </h2>
            <p className="text-xs text-stone-500">
              Click on any row or &ldquo;View Details&rdquo; to monitor full book-wise targets, achievements, and drill-down into centers and devotees.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Total Categories: <strong className="text-saffron-900">{totalItems}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-y border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-cinzel">Category</th>
                <th className="py-3 px-4 text-right">Target Qty</th>
                <th className="py-3 px-4 text-right">Target Amount (₹)</th>
                <th className="py-3 px-4 text-right">Achieved Qty</th>
                <th className="py-3 px-4 text-right">Achieved Amount (₹)</th>
                <th className="py-3 px-4 text-center">% Achieved</th>
                <th className="py-3 px-4 text-center">Centers</th>
                <th className="py-3 px-4 text-center">Warriors</th>
                <th className="py-3 px-4 text-right pr-6">Monitoring Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading && categories.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                    <span>Loading scorecard data...</span>
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <Layers className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p>No Categories found in database.</p>
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const targetQty = Number(cat.targetQty) || 0;
                  const targetLaxmi = Number(cat.targetLaxmi) || targetQty * 250;
                  const achievedQty = Number(cat.achievedQty) || 0;
                  const achievedLaxmi = Number(cat.achievedLaxmi) || achievedQty * 250;
                  const rawPct = targetQty > 0 ? (achievedQty / targetQty) * 100 : 0;
                  const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
                  const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;
                  const headDisplay = cat.coordinatorSpiritualName ? `${cat.coordinatorSpiritualName} (${cat.coordinatorName})` : cat.coordinatorName;

                  return (
                    <tr
                      key={cat._id || cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      className="hover:bg-amber-50/50 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900 font-cinzel group-hover:text-saffron-700 transition-colors text-sm">
                          {cat.name}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          <span className="font-mono font-bold text-saffron-800">[{cat.code}]</span> • Head: {headDisplay}
                        </div>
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

                      <td className="py-3.5 px-4 text-center font-bold text-stone-700 font-mono">
                        {cat.centerCount ?? 0}
                      </td>

                      <td className="py-3.5 px-4 text-center font-bold text-blue-700 font-mono">
                        {cat.devoteeCount ?? cat.activeDevotees ?? 0}
                      </td>

                      {/* Monitoring Actions: Pure View / Drilldown Only */}
                      <td className="py-3.5 px-4 text-right pr-6">
                        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className="px-3 py-1.5 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-saffron-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                            title="View Full Book Details & Drilldown"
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
            fetchPaginatedCategories(p);
          }}
          isLoading={loading}
        />
      </div>

      {/* ================= UNIVERSAL MONITORING DRILLDOWN MODAL ================= */}
      <MonitoringDrilldownModal
        isOpen={Boolean(selectedCategory)}
        onClose={() => setSelectedCategory(null)}
        initialEntity={selectedCategory}
        initialLevel="CATEGORY"
        campaignId={selectedCampaignId}
      />
    </div>
  );
}
