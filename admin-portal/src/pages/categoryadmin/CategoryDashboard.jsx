import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Building2,
  Users,
  Flame,
  TrendingUp,
  BookOpen,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Send,
  CheckCircle2,
  Phone,
  Mail,
  Search,
  Loader2,
  X,
  Clock,
  Quote
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import api from '../../api';

export default function CategoryDashboard() {
  const { currentUser } = useAuth();

  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Overall KPI aggregates
  const [stats, setStats] = useState({
    totalTargetQty: 0,
    totalAchievedQty: 0,
    totalTargetLaxmi: 0,
    totalAchievedLaxmi: 0,
    totalDevotees: 0,
    overallPercent: 0
  });

  // Recent Guidance Remarks Feed
  const [categoryRemarks, setCategoryRemarks] = useState([]);

  useEffect(() => {
    api.get('/remarks', { params: { limit: 3 }, skipLoader: true })
      .then((res) => {
        setCategoryRemarks(res.data?.data?.remarks || []);
      })
      .catch(() => {});
  }, []);

  // Fetch Category Master Target and all centers for global KPI stats
  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const catId = typeof currentUser?.categoryId === 'object' ? (currentUser.categoryId?._id || currentUser.categoryId?.id) : currentUser?.categoryId;

        let categoryTarget = 0;
        let categoryTargetLaxmi = 0;
        let categoryAchieved = 0;
        let categoryAchievedLaxmi = 0;

        // 1. Fetch live Category Target strictly from Target collection
        if (catId) {
          try {
            const tRes = await api.get('/targets', {
              params: { targetLevel: 'CATEGORY', categoryId: catId, limit: 10 },
              skipLoader: true
            });
            const targets = (tRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
            if (targets.length > 0) {
              categoryTarget = targets.reduce((sum, t) => sum + (t.totalQty || 0), 0);
              categoryTargetLaxmi = targets.reduce((sum, t) => sum + (t.totalLaxmi || 0), 0);
              categoryAchieved = targets.reduce((sum, t) => sum + (t.achievedQty || 0), 0);
              categoryAchievedLaxmi = targets.reduce((sum, t) => sum + (t.achievedLaxmi || 0), 0);
            }
          } catch (e) {}
        }

        // 2. Fetch centers for devotee count and center rollups
        const res = await api.get('/centers?limit=all', { skipLoader: true });
        const list = res.data?.data?.centers || [];

        const centerAchievedQty = list.reduce((acc, c) => acc + (c.achievedQty || 0), 0);
        const centerAchievedLaxmi = list.reduce((acc, c) => acc + (c.achievedLaxmi || 0), 0);
        const devotees = list.reduce((acc, c) => acc + (c.devoteeCount || 0), 0);

        const finalAchievedQty = categoryAchieved > 0 ? categoryAchieved : centerAchievedQty;
        const finalAchievedLaxmi = categoryAchievedLaxmi > 0 ? categoryAchievedLaxmi : centerAchievedLaxmi;
        const percent = categoryTarget > 0 ? Math.round((finalAchievedQty / categoryTarget) * 100) : 0;

        setStats({
          totalTargetQty: categoryTarget,
          totalAchievedQty: finalAchievedQty,
          totalTargetLaxmi: categoryTargetLaxmi,
          totalAchievedLaxmi: finalAchievedLaxmi,
          totalDevotees: devotees,
          overallPercent: percent
        });
      } catch (err) {
        console.error('Failed to calculate category stats:', err);
      }
    };
    fetchGlobalStats();
  }, [currentUser]);

  // Fetch paginated centers for table
  const fetchCenters = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/centers', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined
        }
      });

      const data = res.data?.data || {};
      const items = data.centers || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setCenters(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load centers in category dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchCenters(currentPage, searchTerm);
  }, [currentPage, searchTerm, fetchCenters]);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Category Header Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-300 text-xs font-bold uppercase tracking-wider font-mono">
                Level 2: Category Master Admin
              </span>
              <span className="text-xs text-amber-200/80 font-medium">
                {currentUser?.templeName || currentUser?.temple || 'Assigned Temple'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              {currentUser?.categoryName || currentUser?.category || 'Category Command Center'}
            </h1>

            <p className="text-amber-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Category Command Center — Orchestrating preaching centers and devotees across this category with real-time Sankirtan tracking.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-amber-200/90 font-medium">
              <span className="bg-white/10 px-3 py-1 rounded-lg">
                Coordinator: {currentUser?.spiritualName && currentUser?.materialName && currentUser.spiritualName !== currentUser.materialName ? `${currentUser.spiritualName} (${currentUser.materialName})` : (currentUser?.spiritualName || currentUser?.materialName || 'Coordinator')}
              </span>
              <span className="bg-white/10 px-3 py-1 rounded-lg">
                Mentorship: {currentUser?.guideName || currentUser?.spiritualGuide || 'Spiritual Guide'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
            <Link
              to="/category/centers"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Building2 className="w-4 h-4" />
              Manage Centers & Incharges
            </Link>
            <Link
              to="/category/targets"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs transition-all"
            >
              <Layers className="w-4 h-4" />
              Center Target Allocation
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Category Target</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {stats.totalTargetQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 block">Quota: ₹{(stats.totalTargetLaxmi / 100000).toFixed(1)} Lakh</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Achieved Volume</span>
          <div className="text-2xl font-bold font-serif text-saffron-700">
            {stats.totalAchievedQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 block">Laxmi: ₹{(stats.totalAchievedLaxmi / 100000).toFixed(1)} Lakh</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Fulfillment Rate</span>
          <div className="text-2xl font-bold font-serif text-emerald-800">
            {stats.overallPercent}%
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, stats.overallPercent)}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Centers & Youth Army</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {totalItems} <span className="text-xs font-sans font-normal text-stone-500">centers</span>
          </div>
          <span className="text-xs text-stone-500 block">{stats.totalDevotees} Registered Devotees</span>
        </div>
      </div>

      {/* Performance Matrix Table */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md overflow-hidden">
        <div className="p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-saffron-700" />
              Center Distribution Performance Matrix
            </h2>
            <p className="text-xs text-stone-500">
              Real-time target vs achievement breakdown across all centers under this preaching wing.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search centers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-5">Center Name</th>
                <th className="py-3.5 px-4">Center Incharge</th>
                <th className="py-3.5 px-4 text-right">Target Qty</th>
                <th className="py-3.5 px-4 text-right">Target Amount (₹)</th>
                <th className="py-3.5 px-4 text-right">Achieved Qty</th>
                <th className="py-3.5 px-4 text-right">Achieved Amount (₹)</th>
                <th className="py-3.5 px-4 text-center">% Achieved</th>
                <th className="py-3.5 px-5 text-center">Devotee Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    Loading performance matrix...
                  </td>
                </tr>
              ) : centers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    No centers found matching search.
                  </td>
                </tr>
              ) : (
                centers.map((ctr) => {
                  const targetQty = ctr.targetQty || 0;
                  const achievedQty = ctr.achievedQty || 0;
                  const pct = targetQty > 0 ? Math.round((achievedQty / targetQty) * 100) : 0;

                  return (
                    <tr key={ctr._id || ctr.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-stone-900">
                        {ctr.name}
                        <span className="block text-[11px] font-normal text-stone-400 font-mono">{ctr.shortCode}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-800">{ctr.inchargeName}</div>
                        <div className="text-[11px] text-stone-500">Mentor: {ctr.mentorName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        {targetQty.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        ₹{(ctr.targetLaxmi || targetQty * 250).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-saffron-700 font-mono">
                        {achievedQty.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono">
                        ₹{(ctr.achievedLaxmi || achievedQty * 250).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-center font-bold text-stone-800">
                        {ctr.devoteeCount ?? 0} warriors
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          isLoading={loading}
          onPageChange={(p) => setCurrentPage(p)}
        />
      </div>

      {/* Bottom Section: Center Incharge Guidance & Remarks Feed */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-saffron-600" />
            <h3 className="text-base font-cinzel font-bold text-stone-900">
              Center Incharge Guidance & Circulars
            </h3>
          </div>
          <Link
            to="/category/remarks"
            className="text-xs font-bold text-saffron-700 hover:text-saffron-800 flex items-center gap-1"
          >
            <span>+ Send New Remark</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {categoryRemarks.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">No guidance remarks published yet.</p>
        ) : (
          <div className="space-y-3">
            {categoryRemarks.map((item) => (
              <div
                key={item._id || item.id}
                className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 space-y-2 hover:border-amber-300 transition-all text-left"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-cinzel text-stone-900">{item.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold uppercase font-mono">
                      {item.priority || 'Normal'}
                    </span>
                    <span className="text-[10px] text-stone-400">• To: {item.targetCenterName || item.targetAudience || 'All Centers'}</span>
                  </div>
                  <span className="text-[10px] text-stone-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />{' '}
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed">
                  {item.message || item.content}
                </p>
                {(item.sutraQuote || item.quote) && (
                  <p className="text-[11px] font-serif italic text-amber-900 bg-white/70 p-2 rounded-xl border border-amber-200/60">
                    {item.sutraQuote || item.quote}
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
