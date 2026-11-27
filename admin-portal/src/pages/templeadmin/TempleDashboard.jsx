import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Layers,
  Flame,
  TrendingUp,
  Users,
  BookOpen,
  ArrowUpRight,
  Sparkles,
  Award,
  ChevronRight,
  Send,
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  RefreshCw,
  Target
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function TempleDashboard() {
  const { currentUser } = useAuth();

  const [categories, setCategories] = useState([]);
  const [templeRemarks, setTempleRemarks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [templeInfo, setTempleInfo] = useState(null);
  const [templeMasterTarget, setTempleMasterTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  // Campaign options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns',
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

  // Load dynamic data on mount & campaign change
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const catParams = { limit: 'all' };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        catParams.campaignId = selectedCampaignId;
      }

      // 1. Fetch Categories dynamically
      const catRes = await api.get('/categories', { params: catParams });
      const fetchedCats = catRes.data?.data?.categories || [];
      setCategories(fetchedCats);

      // 2. Fetch Temple Guidance Remarks dynamically
      const remRes = await api.get('/remarks', {
        params: { limit: 5 }
      });
      const allRemarks = remRes.data?.data?.remarks || [];
      const filteredRem = allRemarks.filter(
        (r) => r.level === 'TEMPLE_TO_CATEGORY' || r.level === 'NATIONAL_BROADCAST'
      );
      setTempleRemarks(filteredRem.length > 0 ? filteredRem : allRemarks.slice(0, 3));

      // 3. Fetch Campaigns dynamically
      try {
        const campRes = await api.get('/campaigns', { params: { limit: 'all' } });
        const camps = campRes.data?.data?.campaigns || [];
        setCampaigns(camps);
        if (selectedCampaignId && selectedCampaignId !== 'All') {
          const found = camps.find(c => (c._id || c.id) === selectedCampaignId);
          if (found) setActiveCampaign(found);
        } else if (camps.length > 0) {
          const act = camps.find(c => c.status === 'Active') || camps[0];
          setActiveCampaign(act);
        }
      } catch (e) {}

      // 4. Fetch Temple details if templeId present
      const tId = typeof currentUser?.templeId === 'object' ? (currentUser.templeId?._id || currentUser.templeId?.id) : currentUser?.templeId;
      if (tId) {
        try {
          const tRes = await api.get(`/temples/${tId}`);
          setTempleInfo(tRes.data?.data?.temple);
        } catch (e) {}

        // 5. Fetch live Temple Target strictly from Target collection
        try {
          const tgtParams = { targetLevel: 'TEMPLE', templeId: tId, limit: 10 };
          if (selectedCampaignId && selectedCampaignId !== 'All') {
            tgtParams.campaignId = selectedCampaignId;
          }
          const tgtRes = await api.get('/targets', {
            params: tgtParams,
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
      }
    } catch (err) {
      console.error('Failed to load temple dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser, selectedCampaignId]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Dynamic names
  const templeName =
    templeInfo?.name ||
    currentUser?.temple ||
    (currentUser?.level === 1 ? 'Temple Admin' : '');

  const locObj = (templeInfo?.locationId && typeof templeInfo.locationId === 'object')
    ? templeInfo.locationId
    : (currentUser?.locationId && typeof currentUser.locationId === 'object')
    ? currentUser.locationId
    : null;

  const displayLocation = locObj?.name || templeInfo?.locationName || currentUser?.locationName || currentUser?.location || locObj?.zone || '';

  const presidentSpiritual = templeInfo?.spiritualName || currentUser?.spiritualName || '';
  const presidentLegal = templeInfo?.presidentName || currentUser?.materialName || 'Temple President';
  const presidentDisplay = presidentSpiritual && presidentSpiritual !== presidentLegal
    ? `${presidentSpiritual} (${presidentLegal})`
    : (presidentSpiritual || presidentLegal || 'Temple President');

  const dynamicCategoryList = categories.length > 0
    ? categories.map(c => c.name).join(', ')
    : '';

  // Aggregate live stats across real database categories and Master Temple Target
  const catTargetQty = categories.reduce((acc, c) => acc + (Number(c.targetQty) || 0), 0);
  const catAchievedQty = categories.reduce((acc, c) => acc + (Number(c.achievedQty) || 0), 0);
  const catTargetLaxmi = categories.reduce((acc, c) => acc + (Number(c.targetLaxmi) || 0), 0);
  const catAchievedLaxmi = categories.reduce((acc, c) => acc + (Number(c.achievedLaxmi) || 0), 0);

  const totalTargetQty = templeMasterTarget?.targetQty ?? catTargetQty;
  const totalTargetLaxmi = templeMasterTarget?.targetLaxmi ?? catTargetLaxmi;
  const totalAchievedQty = (templeMasterTarget?.achievedQty && templeMasterTarget.achievedQty > 0) ? templeMasterTarget.achievedQty : catAchievedQty;
  const totalAchievedLaxmi = (templeMasterTarget?.achievedLaxmi && templeMasterTarget.achievedLaxmi > 0) ? templeMasterTarget.achievedLaxmi : catAchievedLaxmi;
  const overallPercent = totalTargetQty > 0 ? Math.round((totalAchievedQty / totalTargetQty) * 100) : 0;
  const totalCenters = categories.reduce((acc, c) => acc + (Number(c.centerCount) || 0), 0);
  const totalActiveDevotees = categories.reduce((acc, c) => acc + (Number(c.activeDevotees) || 0), 0);

  return (
    <div className="space-y-8 pb-12 text-left">
      {/* Temple Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-stone-900 to-amber-950 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative">
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          <div className="absolute right-0 top-0 w-96 h-96 bg-saffron-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-300 text-xs font-bold uppercase tracking-wider font-mono">
                Level 1: Temple Super Master Admin
              </span>
              <span className="text-xs text-amber-200/70 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {displayLocation}
              </span>
              <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Central Database
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight text-white font-cinzel">
              {templeName}
            </h1>

            <p className="text-amber-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Temple President Command Center — Allocating book targets across {dynamicCategoryList ? `preaching wings (${dynamicCategoryList})` : 'preaching wings'} and tracking real-time Sankirtan results.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-amber-200/90 font-medium">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg backdrop-blur-xs">
                <Users className="w-3.5 h-3.5 text-saffron-400" />
                President: {presidentDisplay}
              </span>
              {activeCampaign?.title && (
                <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg backdrop-blur-xs">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  Campaign: {activeCampaign.title}
                </span>
              )}
            </div>
          </div>

          {/* Quick Action Buttons & Searchable Campaign Select */}
          <div className="flex flex-col gap-2.5 shrink-0 w-full lg:w-72">
            <div className="w-full text-stone-900">
              <SearchableSelect
                value={selectedCampaignId}
                onChange={(val) => setSelectedCampaignId(val)}
                options={campaignOptions}
                placeholder="Select Campaign"
                searchPlaceholder="Search campaign title..."
              />
            </div>
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Metrics</span>
            </button>
            <div className="flex flex-wrap lg:flex-nowrap gap-2">
              <Link
                to="/temple/categories"
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Categories</span>
              </Link>
              <Link
                to="/temple/monitoring"
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 font-semibold text-xs transition-all cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Monitoring</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider">
            <span>Temple Target Books</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-cinzel text-stone-900">
            {totalTargetQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="text-xs text-stone-500 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>Laxmi Target:</span>
            <span className="font-bold text-stone-800">
              ₹{totalTargetLaxmi >= 10000000
                ? `${(totalTargetLaxmi / 10000000).toFixed(2)} Cr`
                : `${(totalTargetLaxmi / 100000).toFixed(2)} Lakh`}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider">
            <span>Achieved Books</span>
            <Flame className="w-4 h-4 text-saffron-600" />
          </div>
          <div className="text-2xl font-bold font-cinzel text-saffron-700">
            {totalAchievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="text-xs text-stone-500 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>Laxmi Collected:</span>
            <span className="font-bold text-emerald-700">
              ₹{totalAchievedLaxmi >= 10000000
                ? `${(totalAchievedLaxmi / 10000000).toFixed(2)} Cr`
                : `${(totalAchievedLaxmi / 100000).toFixed(2)} Lakh`}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider">
            <span>Marathon Fulfillment</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-cinzel text-emerald-800">
            {overallPercent}%
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, overallPercent)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider">
            <span>Categories</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-cinzel text-stone-900">
            {categories.length}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">categories</span>
          </div>
          <div className="text-xs text-stone-500 flex items-center justify-between pt-1 border-t border-stone-100">
            <span>{totalCenters} Centers</span>
            <span className="font-bold text-blue-700">{totalActiveDevotees} Warriors</span>
          </div>
        </div>
      </div>

      {/* Category Performance Summary Grid */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
          <div>
            <h2 className="text-lg font-cinzel font-bold text-stone-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-saffron-600" />
              Categories Breakdown
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Live target allocation and real-time achievement across all registered preaching wings in this temple.
            </p>
          </div>
          <Link
            to="/temple/monitoring"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-saffron-700 hover:text-saffron-800"
          >
            Detailed Center Drilldown <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="py-12 text-center text-stone-400">
            <Layers className="w-10 h-10 mx-auto mb-2 text-stone-300" />
            <p className="text-xs">No Categories registered yet.</p>
            <Link
              to="/temple/categories"
              className="mt-3 inline-block px-4 py-2 bg-saffron-600 text-white rounded-xl text-xs font-bold hover:bg-saffron-700"
            >
              + Onboard Category
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat) => {
              const target = Number(cat.targetQty) || 0;
              const achieved = Number(cat.achievedQty) || 0;
              const pct = target > 0 ? Math.round((achieved / target) * 100) : 0;
              return (
                <div
                  key={cat._id || cat.id}
                  className="bg-stone-50/70 border border-stone-200/80 rounded-2xl p-5 hover:border-amber-400 hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-saffron-100 text-saffron-800 font-mono">
                        {cat.code}
                      </span>
                      <h3 className="text-sm font-bold font-cinzel text-stone-900 mt-1.5">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        Head: {cat.coordinatorSpiritualName ? `${cat.coordinatorSpiritualName} (${cat.coordinatorName})` : cat.coordinatorName}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-saffron-700 bg-amber-100 px-2.5 py-1 rounded-full font-mono">
                      {pct}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-stone-200/60">
                    <div>
                      <span className="text-stone-400 text-[10px] uppercase font-bold block">Target</span>
                      <span className="font-bold text-stone-800 font-mono">
                        {target.toLocaleString('en-IN')} books
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400 text-[10px] uppercase font-bold block">Achieved</span>
                      <span className="font-bold text-saffron-700 font-mono">
                        {achieved.toLocaleString('en-IN')} books
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 80 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-saffron-600'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
                    <span>{cat.centerCount ?? 0} Centers</span>
                    <span>{cat.devoteeCount ?? cat.activeDevotees ?? 0} Warriors Active</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Section: Temple President Guidance & Remarks Feed */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-saffron-600" />
            <h3 className="text-base font-cinzel font-bold text-stone-900">
              Temple Guidance & Instructions
            </h3>
          </div>
          <Link
            to="/temple/remarks"
            className="text-xs font-bold text-saffron-700 hover:text-saffron-800"
          >
            + Send New Instruction
          </Link>
        </div>

        {templeRemarks.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">No guidance remarks published yet.</p>
        ) : (
          <div className="space-y-3">
            {templeRemarks.map((item) => (
              <div
                key={item._id || item.id}
                className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/70 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-cinzel text-stone-900">{item.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold uppercase font-mono">
                      {item.priority || 'Normal'}
                    </span>
                  </div>
                  <span className="text-[10px] text-stone-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />{' '}
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {item.message || item.content}
                </p>
                {item.quote && (
                  <p className="text-[11px] font-serif italic text-amber-900 bg-white/70 p-2 rounded-lg border border-amber-200/60">
                    {item.quote}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
