import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Layers,
  BookOpen,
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
  Calendar,
  Flame,
  Search,
  Plus,
  X,
  Building2,
  Users,
  AlertCircle,
  TrendingUp,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function DevoteeTargets() {
  const { currentUser } = useAuth();
  const { showAlert } = useDialog();

  // Campaign Filter & Active Selection
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [campaign, setCampaign] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Master Books dynamically fetched from Backend
  const [masterBooks, setMasterBooks] = useState([]);
  const [devoteeTargetBooks, setDevoteeTargetBooks] = useState({});
  const [devoteeDistributedBooks, setDevoteeDistributedBooks] = useState({});

  // Devotee Scorecard Profile
  const [devoteeData, setDevoteeData] = useState({
    _id: '',
    spiritualName: currentUser?.spiritualName || 'Devotee',
    materialName: currentUser?.materialName || '',
    targetQty: 0,
    targetLaxmi: 0,
    achievedQty: 0,
    achievedLaxmi: 0,
    books: {}
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Fetch Master Books
  useEffect(() => {
    api.get('/books?limit=all', { skipLoader: true })
      .then(res => {
        if (res?.data?.data?.books) setMasterBooks(res.data.data.books);
      })
      .catch(() => {});
  }, []);

  const activeBooks = useMemo(() => {
    const list = masterBooks.filter(b => b.status === 'Active');
    return list.length > 0 ? list : masterBooks;
  }, [masterBooks]);

  // Campaign Options for SearchableSelect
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

  // Fetch campaigns for dropdown & select active campaign
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const res = await api.get('/campaigns?limit=all', { skipLoader: true });
        const list = res.data?.data?.campaigns || [];
        setCampaigns(list);
        if (list.length > 0) {
          if (selectedCampaignId === 'All') {
            const active = list.find(c => c.status === 'Active') || list[0];
            setCampaign(active);
          } else {
            const found = list.find(c => (c._id || c.id) === selectedCampaignId) || list[0];
            setCampaign(found);
          }
        }
      } catch (err) {
        console.error('Failed to load campaigns for devotee targets:', err);
      }
    };
    fetchCampaigns();
  }, [selectedCampaignId]);

  // Fetch devotee target & achievements strictly for selected campaign
  const fetchDevoteeScorecard = useCallback(async () => {
    try {
      setProfileLoading(true);

      // 1. Identify devotee record
      let devId = currentUser?.devoteeId || currentUser?._id;
      let devRecord = null;
      try {
        const queryTerm = currentUser?.email || currentUser?.username || '';
        const dRes = await api.get('/devotees', {
          params: { search: queryTerm || undefined, limit: 1 },
          skipLoader: true
        });
        devRecord = dRes.data?.data?.devotees?.[0];
        if (devRecord) {
          devId = devRecord._id || devRecord.id || devId;
        } else {
          const anyRes = await api.get('/devotees', { params: { limit: 1 }, skipLoader: true });
          devRecord = anyRes.data?.data?.devotees?.[0];
          if (devRecord) {
            devId = devRecord._id || devRecord.id;
          }
        }
      } catch (e) {}

      // 2. Fetch TARGETS for this devotee
      const tParams = {
        targetLevel: 'DEVOTEE',
        limit: 100
      };
      if (devId) {
        tParams.devoteeId = devId;
      }
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        tParams.campaignId = selectedCampaignId;
      }

      let tQty = 0;
      let tLaxmi = 0;
      let aQty = 0;
      let aLaxmi = 0;
      const bMap = {};

      try {
        const tRes = await api.get('/targets', { params: tParams, skipLoader: true });
        const targetsList = (tRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);

        if (targetsList.length > 0) {
          targetsList.forEach(t => {
            tQty += (t.totalQty || 0);
            tLaxmi += (t.totalLaxmi || 0);
            aQty += (t.achievedQty || 0);
            aLaxmi += (t.achievedLaxmi || 0);
            if (t.books) {
              Object.entries(t.books).forEach(([code, qty]) => {
                bMap[code] = (bMap[code] || 0) + (Number(qty) || 0);
              });
            }
          });
        }
      } catch (e) {}

      setDevoteeTargetBooks(bMap);

      // 3. Fetch verified achievements strictly for this devotee & campaign (from batches and logs)
      const distMap = {};
      let verifiedQty = 0;
      let verifiedLaxmi = 0;

      // Check verified distribution batches
      try {
        const batchParams = { limit: 1000 };
        if (devId) batchParams.devoteeId = devId;
        if (selectedCampaignId && selectedCampaignId !== 'All') batchParams.campaignId = selectedCampaignId;
        const bRes = await api.get('/distribution-batches', { params: batchParams, skipLoader: true });
        const allBatches = bRes.data?.data?.batches || [];
        allBatches.forEach(b => {
          if (b.status === 'Verified') {
            verifiedQty += Number(b.totalQty) || 0;
            verifiedLaxmi += Number(b.totalAmount) || 0;
            (b.items || []).forEach(it => {
              const code = it.bookCode || 'BG-HI';
              distMap[code] = (distMap[code] || 0) + (Number(it.qty) || 0);
            });
          }
        });
      } catch (e) {}

      // Check verified legacy logs
      try {
        const logParams = { limit: 1000 };
        if (devId) logParams.devoteeId = devId;
        if (selectedCampaignId && selectedCampaignId !== 'All') logParams.campaignId = selectedCampaignId;
        const logsRes = await api.get('/distribution-logs', { params: logParams, skipLoader: true });
        const allLogs = logsRes.data?.data?.logs || [];
        allLogs.forEach(l => {
          if (l.status === 'Verified') {
            const qty = Number(l.qty) || 0;
            const laxmi = Number(l.amountCollected) || 0;
            verifiedQty += qty;
            verifiedLaxmi += laxmi;
            const code = l.bookCode || 'BG-HI';
            distMap[code] = (distMap[code] || 0) + qty;
          }
        });
      } catch (e) {}

      setDevoteeDistributedBooks(distMap);

      setDevoteeData({
        _id: devId,
        spiritualName: devRecord?.spiritualName || currentUser?.spiritualName || 'Devotee',
        materialName: devRecord?.materialName || currentUser?.materialName || '',
        targetQty: tQty,
        targetLaxmi: tLaxmi,
        achievedQty: verifiedQty,
        achievedLaxmi: verifiedLaxmi,
        books: bMap
      });
    } catch (err) {
      console.error('Failed to load devotee scorecard:', err);
    } finally {
      setProfileLoading(false);
    }
  }, [currentUser, selectedCampaignId]);

  useEffect(() => {
    fetchDevoteeScorecard();
  }, [fetchDevoteeScorecard]);

  const targetQty = Number(devoteeData.targetQty) || 0;
  const targetLaxmi = Number(devoteeData.targetLaxmi) || targetQty * 250;
  const achievedQty = Number(devoteeData.achievedQty) || 0;
  const achievedLaxmi = Number(devoteeData.achievedLaxmi) || achievedQty * 250;
  const remainingQty = Math.max(0, targetQty - achievedQty);
  const goalPercent = targetQty > 0 ? Math.min(100, Math.round((achievedQty / targetQty) * 100)) : 0;

  // Literature items rollup for this devotee & campaign
  const literatureItems = useMemo(() => {
    const relevant = activeBooks.filter(b => {
      const q = Number(devoteeTargetBooks[b.code]) || 0;
      return q > 0 || (devoteeDistributedBooks[b.code] || 0) > 0;
    });

    const list = relevant.length > 0 ? relevant : activeBooks;

    return list.map(b => {
      const quota = Number(devoteeTargetBooks[b.code]) || 0;
      const distributed = devoteeDistributedBooks[b.code] || 0;
      const remaining = Math.max(0, quota - distributed);
      const price = b.laxmiPrice || b.mrp || 250;
      const points = b.points || 1.0;
      return {
        title: b.title,
        code: b.code,
        language: b.language || 'Hindi',
        category: b.category || 'Maha-Big',
        price,
        points,
        quota,
        distributed,
        remaining
      };
    });
  }, [activeBooks, devoteeTargetBooks, devoteeDistributedBooks]);

  const filteredLiteratureItems = useMemo(() => {
    if (!searchTerm.trim()) return literatureItems;
    const term = searchTerm.toLowerCase();
    return literatureItems.filter(item =>
      item.title.toLowerCase().includes(term) ||
      item.code.toLowerCase().includes(term) ||
      item.language.toLowerCase().includes(term)
    );
  }, [literatureItems, searchTerm]);

  return (
    <div className="space-y-8 pb-12 font-sans text-left">
      {/* Header — Aligned with Temple & Other Panels */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Layers className="w-3.5 h-3.5 text-saffron-600" />
            Level 4: Devotee Target Allocation & Literature Quotas
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Literature Quotas & Target Breakdown
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Subdivide personal literature quotas across BBT literature titles for <strong>{devoteeData.spiritualName}</strong> ({devoteeData.materialName || 'Sankirtan Soldier'}), track book fulfillment %, and submit daily logs.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-stone-700 text-xs font-semibold font-mono">
              <Building2 className="w-3 h-3 text-amber-700" />
              Temple: <strong className="text-stone-900 font-bold">{currentUser?.templeName || currentUser?.temple || 'Temple Admin'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold font-mono">
              <Users className="w-3 h-3 text-emerald-700" />
              Center: <strong className="text-emerald-900 font-bold">{currentUser?.centerName || 'Distribution Center'}</strong>
            </span>
          </div>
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
            onClick={fetchDevoteeScorecard}
            className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer"
            title="Refresh scorecard"
          >
            <RefreshCw className={`w-4 h-4 ${profileLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Selected Campaign Info Banner (Shown when specific campaign is selected, matching Temple layout) */}
      {selectedCampaignId !== 'All' && campaign && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-saffron-500/10 to-amber-500/15 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-saffron-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Flame className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-saffron-900 uppercase font-mono">Selected Campaign:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  {campaign.status}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 font-serif">{campaign.title}</h2>
              <p className="text-xs text-slate-600">{campaign.theme || 'Srila Prabhupada Transcendental Book Distribution'}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600 font-mono">
            <span>Period: <strong>{campaign.startDate ? new Date(campaign.startDate).toLocaleDateString('en-IN') : 'Active'}</strong> to <strong>{campaign.endDate ? new Date(campaign.endDate).toLocaleDateString('en-IN') : 'Ongoing'}</strong></span>
          </div>
        </div>
      )}

      {/* 4 Summary Target KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Card 1: Total Allocated Target */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Campaign Allocated Target
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-stone-900 mt-1">
            {targetQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-stone-500 font-mono block">
            Target Laxmi: ₹{targetLaxmi.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Card 2: Distributed Books */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-saffron-700">
            Distributed & Verified
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-saffron-800 mt-1">
            {achievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-saffron-700 font-mono block">
            Laxmi Remitted: ₹{achievedLaxmi.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Card 3: Target Fulfillment */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
            Target Fulfillment
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-emerald-700 mt-1">
            {goalPercent}%
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 mt-2">
            <div
              className="bg-emerald-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${goalPercent}%` }}
            />
          </div>
        </div>

        {/* Card 4: Remaining Target Quota */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            Remaining Target Quota
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-amber-800 mt-1">
            {remainingQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-[11px] text-amber-700 font-mono block">
            ₹{Math.max(0, targetLaxmi - achievedLaxmi).toLocaleString('en-IN')} Laxmi
          </span>
        </div>
      </div>

      {/* Campaign Literature Target Breakdown Matrix Card */}
      {literatureItems.length > 0 && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-[10px] uppercase border border-saffron-300">
                  Campaign Literature Allocation Matrix
                </span>
                <span className="text-xs font-semibold text-slate-700">{campaign?.title || 'Active Campaign'}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Literature targets and allocated quotas by BBT book title for this campaign.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                Total Quota: {targetQty.toLocaleString()} Books
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {literatureItems.map((item) => {
              const percent = item.quota > 0 ? Math.min(100, Math.round((item.distributed / item.quota) * 100)) : 0;
              return (
                <div
                  key={item.code}
                  className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/50 via-white to-amber-50/20 border border-amber-200/80 hover:border-saffron-400 transition-all space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.5 rounded bg-saffron-100 text-saffron-900 font-mono font-bold text-[9px]">
                          {item.code}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{item.language}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-xs mt-1 truncate" title={item.title}>
                        {item.title}
                      </h4>
                      <div className="text-[10px] text-slate-500 font-mono">
                        ₹{item.price} • {item.points} pts
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 ${
                      item.remaining === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {item.remaining === 0 ? '100% Fulfilled' : `${item.remaining.toLocaleString()} left`}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Distributed: <strong className="text-saffron-800">{item.distributed.toLocaleString()}</strong></span>
                      <span className="text-slate-500">Quota: <strong className="text-slate-800">{item.quota.toLocaleString()}</strong></span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-saffron-600 h-full rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Target Breakdown Table by Literature Title */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-md">
        {/* Table Header with Allocate/Action */}
        <div className="p-4 sm:p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-saffron-700" />
              Campaign Literature Quota & Target Breakdown ({filteredLiteratureItems.length})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Supervise literature title breakdown, pricing, verified distribution fulfillment, and remaining balances.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
              Total Quota: {targetQty.toLocaleString()} Books
            </span>
          </div>
        </div>

        {/* Search Toolbar (Clean single search bar, no duplicate campaign filter) */}
        <div className="p-4 border-b border-stone-100 bg-stone-50/40 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search literature title, code, language..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto rounded-b-3xl w-full">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3 px-4">Literature Title</th>
                <th className="py-3 px-4">Language & Category</th>
                <th className="py-3 px-4 text-right">Unit Laxmi (₹)</th>
                <th className="py-3 px-4 text-right">Points</th>
                <th className="py-3 px-4 text-right font-bold text-slate-800">Assigned Quota</th>
                <th className="py-3 px-4 text-right font-bold text-saffron-800">Distributed</th>
                <th className="py-3 px-4 text-right font-bold text-amber-900">Remaining Bal</th>
                <th className="py-3 px-4 text-right">Total Laxmi (₹)</th>
                <th className="py-3 px-4 text-center">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {filteredLiteratureItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No literature titles matching search filter.
                  </td>
                </tr>
              ) : (
                filteredLiteratureItems.map((item) => {
                  const percent = item.quota > 0 ? Math.min(100, Math.round((item.distributed / item.quota) * 100)) : 0;
                  return (
                    <tr key={item.code} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-stone-900">{item.title}</div>
                        <span className="text-[10px] font-mono text-saffron-700 bg-saffron-50 px-1.5 py-0.5 rounded border border-saffron-200">
                          {item.code}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {item.language} • {item.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        ₹{item.price}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-600">
                        {item.points}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 font-mono">
                        {item.quota.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-saffron-800 font-mono">
                        {item.distributed.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-amber-900 font-mono">
                        {item.remaining.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-slate-700">
                        ₹{(item.distributed * item.price).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                          item.remaining === 0
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : percent > 0
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-stone-100 text-stone-600 border border-stone-200'
                        }`}>
                          {item.remaining === 0 ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : null}
                          {percent}% ({item.distributed}/{item.quota})
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
