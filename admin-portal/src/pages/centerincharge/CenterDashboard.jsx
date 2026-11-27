import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Users,
  CheckCircle2,
  Clock,
  Flame,
  TrendingUp,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Send,
  Sparkles,
  MapPin,
  HeartHandshake,
  Search,
  Loader2,
  X,
  Quote
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Pagination from '../../components/Pagination';
import api from '../../api';

export default function CenterDashboard() {
  const { currentUser } = useAuth();

  const [devotees, setDevotees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Center info
  const [centerInfo, setCenterInfo] = useState({
    name: currentUser?.centerName || currentUser?.center || 'Preaching Center',
    inchargeName: currentUser?.spiritualName || currentUser?.materialName || 'Incharge',
    mentorName: currentUser?.guideName || 'Mentor',
    templeName: currentUser?.templeName || currentUser?.temple || 'Temple',
    locationName: currentUser?.locationName || currentUser?.location || ''
  });

  // Pending logs count
  const [pendingLogsCount, setPendingLogsCount] = useState(0);

  // Remarks state
  const [centerRemarks, setCenterRemarks] = useState([]);

  useEffect(() => {
    api.get('/remarks', { params: { limit: 3 }, skipLoader: true })
      .then((res) => {
        setCenterRemarks(res.data?.data?.remarks || []);
      })
      .catch(() => {});
  }, []);

  // Global totals for this center's devotees
  const [stats, setStats] = useState({
    totalTargetQty: 0,
    totalTargetLaxmi: 0,
    totalAchievedQty: 0,
    totalAchievedLaxmi: 0,
    overallPercent: '0.00'
  });

  // Fetch pending logs count, center target, and global stats
  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const ctrId = typeof currentUser?.centerId === 'object' ? (currentUser.centerId?._id || currentUser.centerId?.id) : currentUser?.centerId;

        const [pendingRes, allDevsRes, centerRes, targetRes] = await Promise.all([
          api.get('/distribution-logs', { params: { status: 'Pending Verification', limit: 'all' }, skipLoader: true }).catch(() => null),
          api.get('/devotees?limit=all', { skipLoader: true }).catch(() => null),
          ctrId ? api.get(`/centers/${ctrId}`, { skipLoader: true }).catch(() => null) : Promise.resolve(null),
          ctrId ? api.get('/targets', { params: { targetLevel: 'CENTER', centerId: ctrId, limit: 10 }, skipLoader: true }).catch(() => null) : Promise.resolve(null)
        ]);

        if (pendingRes?.data?.data?.logs) {
          setPendingLogsCount(pendingRes.data.data.logs.length);
        }

        // 1. Live Center Target from Target collection
        let centerTarget = 0;
        let centerTargetLaxmi = 0;
        let centerAchieved = 0;
        let centerAchievedLaxmi = 0;

        const targets = (targetRes?.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
        if (targets.length > 0) {
          centerTarget = targets.reduce((sum, t) => sum + (t.totalQty || 0), 0);
          centerTargetLaxmi = targets.reduce((sum, t) => sum + (t.totalLaxmi || 0), 0);
          centerAchieved = targets.reduce((sum, t) => sum + (t.achievedQty || 0), 0);
          centerAchievedLaxmi = targets.reduce((sum, t) => sum + (t.achievedLaxmi || 0), 0);
        }

        // 2. Devotee totals
        const devList = allDevsRes?.data?.data?.devotees || [];
        const devAchievedQty = devList.reduce((acc, d) => acc + (d.achievedQty || 0), 0);
        const devAchievedLaxmi = devList.reduce((acc, d) => acc + (d.achievedLaxmi || 0), 0);

        const finalAchievedQty = centerAchieved > 0 ? centerAchieved : devAchievedQty;
        const finalAchievedLaxmi = centerAchievedLaxmi > 0 ? centerAchievedLaxmi : devAchievedLaxmi;
        const percent = centerTarget > 0 ? ((finalAchievedQty / centerTarget) * 100).toFixed(1) : '0.00';

        setStats({
          totalTargetQty: centerTarget,
          totalTargetLaxmi: centerTargetLaxmi,
          totalAchievedQty: finalAchievedQty,
          totalAchievedLaxmi: finalAchievedLaxmi,
          overallPercent: percent
        });

        if (centerRes?.data?.data?.center) {
          const c = centerRes.data.data.center;
          const incDisp = c.inchargeSpiritualName && c.inchargeName && c.inchargeSpiritualName !== c.inchargeName
            ? `${c.inchargeSpiritualName} (${c.inchargeName})`
            : (c.inchargeSpiritualName || c.inchargeName || prev.inchargeName);
          setCenterInfo((prev) => ({
            ...prev,
            name: c.name || prev.name,
            inchargeName: incDisp,
            mentorName: c.mentorName || prev.mentorName,
            templeName: c.templeId?.name || prev.templeName
          }));
        }
      } catch (err) {
        console.error('Failed to load center dashboard meta:', err);
      }
    };

    fetchMeta();
  }, [currentUser]);

  // Fetch paginated devotees for table
  const fetchDevotees = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/devotees', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined
        }
      });

      const data = res.data?.data || {};
      const items = data.devotees || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setDevotees(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load devotees in center dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchDevotees(currentPage, searchTerm);
  }, [currentPage, searchTerm, fetchDevotees]);

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* ================= SRS SPECIFIED HEADER (2.3.3) ================= */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-300 text-xs font-bold uppercase tracking-wider font-mono">
                Level 3: Center Incharge Dashboard
              </span>
              <span className="text-xs text-amber-200/80 font-mono">
                SRS Specification 2.3.3
              </span>
            </div>

            {/* SRS Header Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 text-xs">
              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Center Name:</span>
                <strong className="text-sm font-serif text-white block mt-0.5">{centerInfo.name}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Center Incharge Name:</span>
                <strong className="text-sm text-white block mt-0.5">{centerInfo.inchargeName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Spiritual Guide / Mentor:</span>
                <strong className="text-sm text-white block mt-0.5">{centerInfo.mentorName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Temple Name:</span>
                <strong className="text-sm text-white block mt-0.5">{centerInfo.templeName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10">
                <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Location Zone:</span>
                <strong className="text-sm text-white block mt-0.5">{centerInfo.locationName}</strong>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xs border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-amber-200/70 uppercase text-[10px] font-bold block font-mono">Pending Verifications:</span>
                  <strong className="text-sm text-saffron-300 block mt-0.5">{pendingLogsCount} Logs Waiting</strong>
                </div>
                {pendingLogsCount > 0 && (
                  <Link
                    to="/center/verification"
                    className="px-3 py-1.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold text-xs shadow-xs"
                  >
                    Verify
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
            <Link
              to="/center/devotees"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Users className="w-4 h-4" />
              Manage Devotees
            </Link>
            <Link
              to="/center/verification"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              Audit Daily Logs ({pendingLogsCount})
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Center Target Quota</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {stats.totalTargetQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 block">Quota: ₹{(stats.totalTargetLaxmi / 1000).toFixed(0)}k Laxmi</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Total Distributed</span>
          <div className="text-2xl font-bold font-serif text-saffron-700">
            {stats.totalAchievedQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 block">Laxmi: ₹{(stats.totalAchievedLaxmi / 1000).toFixed(0)}k Collected</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-2">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Target Realization</span>
          <div className="text-2xl font-bold font-serif text-emerald-800">
            {stats.overallPercent}%
          </div>
          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, Number(stats.overallPercent))}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block">Active Devotees</span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {totalItems} <span className="text-xs font-sans font-normal text-stone-500">warriors</span>
          </div>
          <span className="text-xs text-stone-500 block">Logging books on frontline</span>
        </div>
      </div>

      {/* Devotee Performance Matrix Table */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md overflow-hidden">
        <div className="p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-saffron-700" />
              Devotee Distribution Performance Matrix
            </h2>
            <p className="text-xs text-stone-500">
              Live individual target vs verified achievement rollup across all center devotees.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search devotees..."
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
                <th className="py-3.5 px-5">Devotee Name</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4 text-right">Target Qty</th>
                <th className="py-3.5 px-4 text-right">Target Laxmi (₹)</th>
                <th className="py-3.5 px-4 text-right">Achieved Qty</th>
                <th className="py-3.5 px-4 text-right">Achieved Laxmi (₹)</th>
                <th className="py-3.5 px-4 text-center">% Achieved</th>
                <th className="py-3.5 px-5 text-center">Marathon Badge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    Loading devotee matrix...
                  </td>
                </tr>
              ) : devotees.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500">
                    No devotees found matching query.
                  </td>
                </tr>
              ) : (
                devotees.map((dev) => {
                  const targetQty = dev.targetQty || 0;
                  const achievedQty = dev.achievedQty || 0;
                  const pct = targetQty > 0 ? Math.round((achievedQty / targetQty) * 100) : 0;

                  return (
                    <tr key={dev._id || dev.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3.5 px-5 font-bold text-stone-900">
                        {dev.spiritualName || dev.materialName}
                        <span className="block text-[11px] font-normal text-stone-400">Legal: {dev.materialName}</span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        <div>{dev.phone}</div>
                        <div className="text-[11px] text-stone-400 truncate max-w-[140px]">{dev.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        {targetQty.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-stone-600 font-mono">
                        ₹{(dev.targetLaxmi || targetQty * 250).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-saffron-700 font-mono">
                        {achievedQty.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono">
                        ₹{(dev.achievedLaxmi || achievedQty * 250).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-saffron-100 text-saffron-900">
                          {dev.badge || 'Sankirtan Soldier'}
                        </span>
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

      {/* Bottom Section: Center Daily Sutras & Guidance Feed */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs p-6 space-y-4 text-left">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-saffron-600" />
            <h3 className="text-base font-cinzel font-bold text-stone-900">
              Daily Sankirtan Sutras & Guidance Feed
            </h3>
          </div>
          <Link
            to="/center/remarks"
            className="text-xs font-bold text-saffron-700 hover:text-saffron-800 flex items-center gap-1"
          >
            <span>+ Post Daily Sutra</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {centerRemarks.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">No guidance sutras published yet. Post daily sutras to inspire your devotees!</p>
        ) : (
          <div className="space-y-3">
            {centerRemarks.map((item) => (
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
                    <span className="text-[10px] text-stone-400">• By {item.senderName || item.sender || 'Center Incharge'}</span>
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
