import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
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
  BookOpen,
  Clock,
  ShieldCheck,
  Check,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import BatchDistributionList from '../../components/BatchDistributionList';
import RecordBatchModal from '../../components/RecordBatchModal';
import api from '../../api';

export default function DevoteeMonitoring() {
  const { currentUser } = useAuth();
  const { showAlert } = useDialog();

  // Campaign Filter & Active Selection
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [campaign, setCampaign] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Master Books dynamically fetched from Backend
  const [masterBooks, setMasterBooks] = useState([]);
  const [devoteeTargetBooks, setDevoteeTargetBooks] = useState({});

  // Devotee Scorecard Profile
  const [devoteeData, setDevoteeData] = useState({
    _id: '',
    spiritualName: currentUser?.spiritualName || 'Devotee',
    materialName: currentUser?.materialName || '',
    targetQty: 0,
    targetLaxmi: 0,
    achievedQty: 0,
    achievedLaxmi: 0,
    verifiedQty: 0,
    pendingQty: 0
  });
  const [profileLoading, setProfileLoading] = useState(false);

  // Batch Distribution State
  const [batches, setBatches] = useState([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Record Batch Modal State
  const [logModalOpen, setLogModalOpen] = useState(false);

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
    const source = list.length > 0 ? list : masterBooks;
    return [...source].sort((a, b) => {
      const getPriority = (code, type) => {
        if (code?.startsWith('BG')) return 1;
        if (type === 'Maha-Big') return 2;
        if (code?.startsWith('KB') || type === 'Big') return 3;
        if (type === 'Medium') return 4;
        if (code?.startsWith('SM') || type === 'Small') return 5;
        if (code?.startsWith('SB') || code?.startsWith('CC') || type === 'Set') return 6;
        return 7;
      };
      return getPriority(a.code, a.type) - getPriority(b.code, b.type);
    });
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
        console.error('Failed to load campaigns for devotee monitoring:', err);
      }
    };
    fetchCampaigns();
  }, [selectedCampaignId]);

  // Fetch devotee target & achievements
  const fetchDevoteeScorecard = useCallback(async () => {
    try {
      setProfileLoading(true);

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
        }
      } catch (e) {}

      // Fetch targets
      const tParams = { targetLevel: 'DEVOTEE', limit: 100 };
      if (devId) tParams.devoteeId = devId;
      if (selectedCampaignId && selectedCampaignId !== 'All') tParams.campaignId = selectedCampaignId;

      let tQty = 0;
      let tLaxmi = 0;
      const bMap = {};

      try {
        const tRes = await api.get('/targets', { params: tParams, skipLoader: true });
        const targetsList = (tRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
        if (targetsList.length > 0) {
          targetsList.forEach(t => {
            tQty += (t.totalQty || 0);
            tLaxmi += (t.totalLaxmi || 0);
            if (t.books) {
              Object.entries(t.books).forEach(([code, qty]) => {
                bMap[code] = (bMap[code] || 0) + (Number(qty) || 0);
              });
            }
          });
        }
      } catch (e) {}

      setDevoteeTargetBooks(bMap);

      // Fetch logs stats
      let totalQty = 0;
      let totalLaxmi = 0;
      let verifiedCount = 0;
      let pendingCount = 0;
      try {
        const lRes = await api.get('/distribution-logs', {
          params: {
            limit: 1000,
            devoteeId: devId,
            campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined
          },
          skipLoader: true
        });
        const allLogs = lRes.data?.data?.logs || [];
        allLogs.forEach(l => {
          const q = Number(l.qty) || 0;
          const lax = Number(l.amountCollected) || 0;
          if (l.status === 'Verified') {
            totalQty += q;
            totalLaxmi += lax;
            verifiedCount += q;
          } else {
            pendingCount += q;
          }
        });
      } catch (e) {}

      setDevoteeData({
        _id: devId,
        spiritualName: devRecord?.spiritualName || currentUser?.spiritualName || 'Devotee',
        materialName: devRecord?.materialName || currentUser?.materialName || '',
        targetQty: tQty,
        targetLaxmi: tLaxmi,
        achievedQty: verifiedCount,
        achievedLaxmi: totalLaxmi,
        verifiedQty: verifiedCount,
        pendingQty: pendingCount
      });
    } catch (err) {
      console.error('Failed to load devotee scorecard:', err);
    } finally {
      setProfileLoading(false);
    }
  }, [currentUser, selectedCampaignId]);

  // Fetch paginated distribution batches
  const fetchBatches = useCallback(async (page = 1) => {
    try {
      setBatchesLoading(true);
      const params = {
        page,
        limit: 10,
        devoteeId: devoteeData._id || currentUser?.devoteeId || undefined,
        search: searchTerm.trim() || undefined
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (statusFilter && statusFilter !== 'All') {
        params.status = statusFilter;
      }

      const res = await api.get('/distribution-batches', { params, skipLoader: true });
      const data = res.data?.data || {};
      const items = data.batches || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setBatches(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotee distribution batches:', err);
    } finally {
      setBatchesLoading(false);
    }
  }, [devoteeData._id, currentUser, selectedCampaignId, statusFilter, searchTerm]);

  useEffect(() => {
    fetchDevoteeScorecard();
  }, [fetchDevoteeScorecard]);

  useEffect(() => {
    fetchBatches(currentPage);
  }, [currentPage, fetchBatches]);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCampaignId, statusFilter, searchTerm]);

  // Modal Books: strictly filtered to books that exist in target or campaign
  const modalTargetBooks = useMemo(() => {
    const targeted = activeBooks.filter(b => (devoteeTargetBooks[b.code] || 0) > 0);
    if (targeted.length > 0) return targeted;

    if (campaign?.books) {
      const campBooks = activeBooks.filter(b => (campaign.books[b.code] || 0) > 0);
      if (campBooks.length > 0) return campBooks;
    }

    return activeBooks;
  }, [activeBooks, devoteeTargetBooks, campaign]);

  const handleOpenLogModal = () => {
    setLogModalOpen(true);
  };

  return (
    <div className="space-y-8 pb-12 font-sans text-left">
      {/* Header — Matching Temple & Other Monitoring Panels */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Award className="w-3.5 h-3.5 text-saffron-600" />
            Level 4: Devotee Real-Time Monitoring & Verification Audit
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Live Sankirtan Tracker & Audit Logs
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Real-time feed of daily book distribution entries by <strong>{devoteeData.spiritualName}</strong>, Center Incharge audit approvals, and buyer contact sync.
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
              onChange={(val) => {
                setSelectedCampaignId(val);
                setCurrentPage(1);
              }}
              options={campaignOptions}
              placeholder="Select Campaign"
              searchPlaceholder="Search campaign title..."
            />
          </div>

          <button
            onClick={() => {
              fetchDevoteeScorecard();
              fetchBatches(1);
            }}
            className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer"
            title="Refresh scorecard"
          >
            <RefreshCw className={`w-4 h-4 ${profileLoading || batchesLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800 transition-all shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export / Print Report
          </button>

          <button
            onClick={handleOpenLogModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs hover:from-saffron-700 hover:to-amber-700 transition-all shadow-md cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Record Distribution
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

      {/* 4 Summary Monitoring KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Card 1: Total Distributed Books */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Total Distributed Books
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-stone-900 mt-1">
            {devoteeData.achievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          {(() => {
            const rawPct = devoteeData.targetQty > 0 ? (devoteeData.achievedQty / devoteeData.targetQty) * 100 : 0;
            const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
            const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;
            return (
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono">
                  <span>Target: {devoteeData.targetQty.toLocaleString('en-IN')}</span>
                  <span className="font-bold text-emerald-700">{displayPct}</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden mt-1">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${devoteeData.achievedQty > 0 ? Math.max(4, Math.min(100, rawPct)) : 0}%` }}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        {/* Card 2: Total Laxmi Remitted */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-saffron-700">
            Total Laxmi Remitted
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-saffron-800 mt-1">
            ₹{devoteeData.achievedLaxmi.toLocaleString('en-IN')}
          </div>
          {(() => {
            const rawPct = devoteeData.targetLaxmi > 0 ? (devoteeData.achievedLaxmi / devoteeData.targetLaxmi) * 100 : 0;
            const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
            const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;
            return (
              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono">
                  <span>Target: ₹{devoteeData.targetLaxmi.toLocaleString('en-IN')}</span>
                  <span className="font-bold text-saffron-700">{displayPct}</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden mt-1">
                  <div
                    className="bg-saffron-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${devoteeData.achievedLaxmi > 0 ? Math.max(4, Math.min(100, rawPct)) : 0}%` }}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        {/* Card 3: Verified by Center */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
            Verified by Center
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-emerald-700 mt-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{devoteeData.verifiedQty.toLocaleString('en-IN')}</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block">
            Audited & Confirmed
          </span>
        </div>

        {/* Card 4: Pending Audit */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
            Pending Audit
          </span>
          <div className="text-xl sm:text-2xl font-bold font-cinzel text-amber-800 mt-1 flex items-center gap-1.5">
            <Clock className="w-5 h-5 text-amber-600 shrink-0" />
            <span>{devoteeData.pendingQty.toLocaleString('en-IN')}</span>
          </div>
          <span className="text-[11px] text-amber-700 font-mono block">
            Awaiting Incharge Verification
          </span>
        </div>
      </div>

      {/* Live Sankirtan Batches & Audit Trail */}
      <div className="space-y-4">
        {/* Table Toolbar with Status Filter & Search */}
        <div className="bg-white rounded-3xl border border-amber-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-saffron-700" />
              Daily Sankirtan Settlement Batches ({totalItems})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Daily distribution settlements with Day Name & Date. Click any batch to view individual buyer details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-48 shrink-0">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500 cursor-pointer"
              >
                <option value="All">All Verification Status</option>
                <option value="Verified">Verified Only</option>
                <option value="Pending Verification">Pending Audit</option>
                <option value="Rejected">Rejected Only</option>
              </select>
            </div>
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search batch, spot, buyer..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Batch Distribution List with Expandable Buyer Details Accordion */}
        <BatchDistributionList
          batches={batches}
          loading={batchesLoading}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={(p) => {
            setCurrentPage(p);
            fetchBatches(p);
          }}
          emptyMessage="No Sankirtan distribution batches recorded yet. Click 'Record Distribution' to log today's books!"
        />
      </div>

      {/* Record Daily Settlement Batch Modal */}
      <RecordBatchModal
        isOpen={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        onSuccess={() => {
          showAlert({
            title: 'Daily Batch Submitted',
            message: 'Daily Sankirtan Settlement Batch Submitted for Center Incharge Audit! All Glories to Srila Prabhupada!',
            type: 'success'
          });
          fetchDevoteeScorecard();
          fetchBatches(1);
        }}
        campaign={campaign}
        selectedCampaignId={selectedCampaignId}
        devoteeData={devoteeData}
        currentUser={currentUser}
        modalTargetBooks={modalTargetBooks}
      />
    </div>
  );
}
