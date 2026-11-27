import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  Award,
  Globe2,
  Users,
  BookOpen,
  MapPin,
  Calendar,
  Filter,
  Download,
  Flame,
  Star,
  Sparkles,
  ChevronRight,
  Layers,
  CheckCircle2,
  Building2,
  RefreshCw,
  Search,
  Eye,
  Loader2
} from 'lucide-react';
import api from '../../api.js';
import SearchableSelect from '../../components/SearchableSelect';
import MonitoringDrilldownModal from '../../components/MonitoringDrilldownModal';
import Pagination from '../../components/Pagination';

export default function NationalAnalytics() {
  const [temples, setTemples] = useState([]);
  const [locations, setLocations] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [targets, setTargets] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Server-Side Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filters
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [selectedZone, setSelectedZone] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Drilldown Modal
  const [inspectEntity, setInspectEntity] = useState(null);
  const [inspectLevel, setInspectLevel] = useState('TEMPLE');

  // Fetch initial master lists (locations, campaigns, categories)
  const fetchMasterData = useCallback(async () => {
    try {
      const [locRes, campRes, catRes] = await Promise.all([
        api.get('/locations?limit=all', { skipLoader: true }).catch(() => ({ data: {} })),
        api.get('/campaigns?limit=all', { skipLoader: true }).catch(() => ({ data: {} })),
        api.get('/categories?limit=all', { skipLoader: true }).catch(() => ({ data: {} }))
      ]);

      const lList = locRes?.data?.data?.locations || [];
      const cList = campRes?.data?.data?.campaigns || [];
      const catList = catRes?.data?.data?.categories || [];

      setLocations(lList);
      setCampaigns(cList);
      setCategories(catList);
    } catch (err) {
      console.error('Failed to load master metadata:', err);
    }
  }, []);

  useEffect(() => {
    fetchMasterData();
  }, [fetchMasterData]);

  // Fetch paginated temples from API with server-side pagination, search, zone, and campaign filters
  const fetchPaginatedTemples = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (selectedZone && selectedZone !== 'All') {
        params.zone = selectedZone;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      const res = await api.get('/temples', { params, skipLoader: true });
      const data = res.data?.data || {};
      const items = data.temples || [];
      const pagination = data.pagination || {};

      setTemples(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load paginated temples for national monitoring:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCampaignId, selectedZone, searchTerm]);

  useEffect(() => {
    fetchPaginatedTemples(currentPage);
  }, [currentPage, fetchPaginatedTemples]);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCampaignId, selectedZone, searchTerm]);

  // Fetch campaign-specific targets and logs across all temples to calculate national totals
  const fetchCampaignMetrics = useCallback(async () => {
    try {
      const params = { limit: 'all' };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }

      const [tgtRes, logRes] = await Promise.all([
        api.get('/targets', { params: { ...params, targetLevel: 'TEMPLE' }, skipLoader: true }).catch(() => ({ data: {} })),
        api.get('/distribution-logs', { params, skipLoader: true }).catch(() => ({ data: {} }))
      ]);

      setTargets(tgtRes?.data?.data?.targets || []);
      setLogs(logRes?.data?.data?.logs || []);
    } catch (err) {
      console.error('Failed to fetch campaign targets & logs:', err);
    }
  }, [selectedCampaignId]);

  useEffect(() => {
    fetchCampaignMetrics();
  }, [selectedCampaignId, fetchCampaignMetrics]);

  // Campaign Options for SearchableSelect
  const campaignOptions = useMemo(() => {
    const list = [
      {
        value: 'All',
        label: 'All Campaigns (Consolidated Pan-India)',
        badge: `${campaigns.length} Total`
      }
    ];

    campaigns.forEach(c => {
      list.push({
        value: c._id || c.id,
        label: c.title,
        subtext: c.theme || undefined,
        badge: c.status || 'Active'
      });
    });

    return list;
  }, [campaigns]);

  // Active campaign object
  const activeCampaign = useMemo(() => {
    if (selectedCampaignId && selectedCampaignId !== 'All') {
      return campaigns.find(c => (c._id || c.id) === selectedCampaignId) || null;
    }
    return campaigns.find(c => c.status === 'Active') || null;
  }, [campaigns, selectedCampaignId]);

  // Aggregate stats per temple (matching selected campaign)
  const templesWithMetrics = useMemo(() => {
    // Target map by templeId
    const targetMap = {};
    targets.forEach(t => {
      const tid = String(t.templeId?._id || t.templeId || '');
      if (tid) {
        targetMap[tid] = {
          targetQty: Number(t.totalQty) || 0,
          targetLaxmi: Number(t.totalLaxmi) || 0,
          achievedQty: Number(t.achievedQty) || 0,
          achievedLaxmi: Number(t.achievedLaxmi) || 0
        };
      }
    });

    // Achieved map from logs by templeId (strictly Verified logs)
    const logMap = {};
    logs.forEach(l => {
      if (l.status === 'Verified') {
        const tid = String(l.templeId?._id || l.templeId || '');
        if (tid) {
          if (!logMap[tid]) logMap[tid] = { qty: 0, laxmi: 0 };
          logMap[tid].qty += Number(l.qty) || 0;
          logMap[tid].laxmi += Number(l.amountCollected) || 0;
        }
      }
    });

    // Category count map by templeId
    const catCountMap = {};
    categories.forEach(c => {
      const tid = String(c.templeId?._id || c.templeId || '');
      if (tid) {
        catCountMap[tid] = (catCountMap[tid] || 0) + 1;
      }
    });

    return temples.map(temple => {
      const tid = String(temple._id || temple.id);
      const tgt = targetMap[tid];
      const log = logMap[tid];

      const targetQty = tgt ? tgt.targetQty : (Number(temple.targetQty) || 0);
      const targetLaxmi = tgt ? tgt.targetLaxmi : (Number(temple.targetLaxmi) || targetQty * 250);

      const achievedQty = log ? log.qty : (tgt?.achievedQty || Number(temple.achievedQty) || 0);
      const achievedLaxmi = log ? log.laxmi : (tgt?.achievedLaxmi || achievedQty * 250);

      const rawPct = targetQty > 0 ? (achievedQty / targetQty) * 100 : 0;
      const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
      const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;
      const categoriesCount = catCountMap[tid] || 0;

      const locZone = temple.locationId?.zone || temple.zone || 'North India';
      const locName = temple.locationId?.name || temple.locationName || 'Location';

      const presidentDisplay = temple.spiritualName && temple.presidentName && temple.spiritualName !== temple.presidentName
        ? `${temple.spiritualName} (${temple.presidentName})`
        : (temple.spiritualName || temple.presidentName || 'Temple President');

      return {
        ...temple,
        targetQty,
        targetLaxmi,
        achievedQty,
        achievedLaxmi,
        rawPct,
        pct,
        displayPct,
        categoriesCount,
        locZone,
        locName,
        presidentDisplay
      };
    });
  }, [temples, targets, logs, categories]);

  // Filtered & Ranked Temples (Server-Side Paginated)
  const filteredAndRankedTemples = useMemo(() => {
    return templesWithMetrics;
  }, [templesWithMetrics]);

  // National Rollup KPI Totals across all temples & targets
  const totalTargetQty = useMemo(() => {
    return targets.reduce((acc, t) => acc + (Number(t.totalQty) || 0), 0);
  }, [targets]);

  const totalAchievedQty = useMemo(() => {
    return logs.reduce((acc, l) => acc + (l.status === 'Verified' ? (Number(l.qty) || 0) : 0), 0);
  }, [logs]);

  const totalTargetLaxmi = useMemo(() => {
    return targets.reduce((acc, t) => acc + (Number(t.totalLaxmi) || (Number(t.totalQty) || 0) * 250), 0);
  }, [targets]);

  const totalAchievedLaxmi = useMemo(() => {
    return logs.reduce((acc, l) => acc + (l.status === 'Verified' ? (Number(l.amountCollected) || 0) : 0), 0);
  }, [logs]);

  const overallRawPct = totalTargetQty > 0 ? (totalAchievedQty / totalTargetQty) * 100 : 0;
  const overallPercent = overallRawPct > 0 && overallRawPct < 1 ? Number(overallRawPct.toFixed(2)) : Math.round(overallRawPct);
  const overallDisplayPct = overallRawPct > 0 && overallRawPct < 1 ? `${overallRawPct.toFixed(2)}%` : `${overallPercent}%`;

  const formatLaxmi = (amt) => {
    if (!amt || isNaN(amt)) return '₹0';
    if (amt >= 10000000) return `₹${(amt / 10000000).toFixed(2)} Cr`;
    if (amt >= 100000) return `₹${(amt / 100000).toFixed(1)} L`;
    return `₹${amt.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-8 pb-12 font-sans text-left">
      {/* ================= PAGE HEADER BANNER ================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-saffron-600" />
            Apex Directorate: Pan-India Sankirtan Monitoring
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            National Temples Real-Time Scorecard
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Authoritative national overview of ISKCON Temples, quotas, and field fulfillment. Click any temple to inspect categories, centers, and devotee logs.
          </p>
        </div>

        {/* Right Header Controls: Searchable Campaign Select & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Searchable Campaign Dropdown */}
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
              fetchAllData();
              fetchCampaignMetrics();
            }}
            className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer"
            title="Refresh scorecard"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export / Print</span>
          </button>
        </div>
      </div>

      {/* ================= TOP LEVEL NATIONAL KPI CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>National Target Books</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-stone-900 font-cinzel">
            {totalTargetQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="mt-2 text-xs text-stone-600 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>Quota Value:</span>
            <span className="font-semibold text-amber-800">{formatLaxmi(totalTargetLaxmi)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Total Distributed Books</span>
            <Flame className="w-4 h-4 text-saffron-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-saffron-700 font-cinzel">
            {totalAchievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="mt-2 text-xs text-stone-600 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>Collected Laxmi:</span>
            <span className="font-bold text-emerald-700">{formatLaxmi(totalAchievedLaxmi)}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>National Fulfillment</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-emerald-700 font-cinzel">
            {overallDisplayPct}
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden mt-2">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${totalAchievedQty > 0 ? Math.max(4, Math.min(100, overallRawPct)) : 0}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Participating Temples</span>
            <Building2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-serif text-stone-900 font-cinzel">
            {filteredAndRankedTemples.length}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">Temples</span>
          </div>
          <div className="mt-2 text-xs text-stone-600 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>Campaign Focus:</span>
            <span className="font-semibold text-blue-700 truncate max-w-[130px]">
              {activeCampaign?.title || 'All Campaigns'}
            </span>
          </div>
        </div>
      </div>

      {/* ================= FILTER AND SEARCH BAR ================= */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search temple name, short code, president..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium"
          />
        </div>

        {/* Zonal Region Filter Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">Zone:</span>
          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:border-saffron-500 bg-white cursor-pointer"
          >
            <option value="All">All Regional Zones</option>
            <option value="North India">North India</option>
            <option value="South India">South India</option>
            <option value="East India">East India</option>
            <option value="West India">West India</option>
            <option value="Central India">Central India</option>
            <option value="International">International</option>
          </select>
        </div>
      </div>

      {/* ================= MAIN MONITORING TABLE: TEMPLES CONSOLIDATED ================= */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900">
              National Temple Consolidated Leaderboard & Monitoring
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Click on any temple row or &ldquo;View Details&rdquo; to monitor full book targets, achievements, and drill-down into categories, centers, and devotee logs.
            </p>
          </div>
          <div className="text-xs text-stone-500 font-mono">
            Showing <strong className="text-saffron-800">{filteredAndRankedTemples.length}</strong> of {totalItems} temples
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-50 border-y border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 w-12 text-center font-cinzel">Rank</th>
                <th className="py-3 px-4 font-cinzel">Temple & President</th>
                <th className="py-3 px-4">Location Zone</th>
                <th className="py-3 px-4 text-right">Target Qty</th>
                <th className="py-3 px-4 text-right">Achieved Qty</th>
                <th className="py-3 px-4 text-right">Target Laxmi (₹)</th>
                <th className="py-3 px-4 text-right">Achieved Laxmi (₹)</th>
                <th className="py-3 px-4 text-center">Fulfillment %</th>
                <th className="py-3 px-4 text-center">Categories</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right pr-6">Monitoring Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading && temples.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-stone-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                    <span>Loading national temples scorecard...</span>
                  </td>
                </tr>
              ) : filteredAndRankedTemples.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-stone-400 font-medium">
                    <Building2 className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                    <p>No temples found matching this filter.</p>
                  </td>
                </tr>
              ) : (
                filteredAndRankedTemples.map((temple, idx) => {
                  const rank = (currentPage - 1) * 10 + idx + 1;
                  return (
                    <tr
                      key={temple._id || temple.id}
                      onClick={() => {
                        setInspectEntity(temple);
                        setInspectLevel('TEMPLE');
                      }}
                      className="hover:bg-amber-50/50 transition-colors cursor-pointer group"
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4 text-center font-bold">
                        {rank === 1 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-white font-bold text-xs shadow-xs font-mono">
                            1
                          </span>
                        )}
                        {rank === 2 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-stone-300 text-stone-800 font-bold text-xs font-mono">
                            2
                          </span>
                        )}
                        {rank === 3 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-white font-bold text-xs font-mono">
                            3
                          </span>
                        )}
                        {rank > 3 && <span className="text-stone-500 font-mono">#{rank}</span>}
                      </td>

                      {/* Temple Name & President */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-900 font-cinzel group-hover:text-saffron-700 transition-colors text-sm flex items-center gap-2">
                          <span>{temple.name}</span>
                          {(currentPage === 1 && idx === 0) && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold font-sans">
                              TOP TEMPLE
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500">
                          <span className="font-mono font-bold text-saffron-800">[{temple.shortCode}]</span> • President: {temple.presidentDisplay}
                        </div>
                      </td>

                      {/* Location / Zone */}
                      <td className="py-3.5 px-4 text-stone-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-stone-400" />
                          <span>{temple.locName}</span>
                          <span className="text-[10px] text-stone-400 font-mono">({temple.locZone})</span>
                        </span>
                      </td>

                      {/* Target Qty */}
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        {temple.targetQty.toLocaleString('en-IN')}
                      </td>

                      {/* Achieved Qty */}
                      <td className="py-3.5 px-4 text-right font-bold text-saffron-700 font-mono">
                        {temple.achievedQty.toLocaleString('en-IN')}
                      </td>

                      {/* Target Laxmi */}
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        {formatLaxmi(temple.targetLaxmi)}
                      </td>

                      {/* Achieved Laxmi */}
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono">
                        {formatLaxmi(temple.achievedLaxmi)}
                      </td>

                      {/* % Progress */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 bg-stone-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                temple.pct >= 80 ? 'bg-emerald-500' : temple.pct >= 50 ? 'bg-amber-500' : 'bg-saffron-600'
                              }`}
                              style={{ width: `${temple.achievedQty > 0 ? Math.max(4, Math.min(100, temple.rawPct)) : 0}%` }}
                            />
                          </div>
                          <span className="font-bold text-stone-800 font-mono text-[11px] whitespace-nowrap">
                            {temple.displayPct}
                          </span>
                        </div>
                      </td>

                      {/* Categories count */}
                      <td className="py-3.5 px-4 text-center font-bold text-stone-700 font-mono">
                        {temple.categoriesCount}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          {temple.status || 'Active'}
                        </span>
                      </td>

                      {/* Monitoring Actions: Pure View / Drilldown Only */}
                      <td className="py-3.5 px-4 text-right pr-6" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            setInspectEntity(temple);
                            setInspectLevel('TEMPLE');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-saffron-800 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                          title="View Full Book Breakdown & Drilldown Categories"
                        >
                          <Eye className="w-3.5 h-3.5 text-saffron-700" />
                          <span>View Details</span>
                          <ChevronRight className="w-3.5 h-3.5 text-saffron-500" />
                        </button>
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
            fetchPaginatedTemples(p);
          }}
          isLoading={loading}
        />
      </div>

      {/* ================= UNIVERSAL MONITORING DRILLDOWN MODAL ================= */}
      <MonitoringDrilldownModal
        isOpen={Boolean(inspectEntity)}
        onClose={() => setInspectEntity(null)}
        initialEntity={inspectEntity}
        initialLevel={inspectLevel}
        campaignId={selectedCampaignId}
      />
    </div>
  );
}
