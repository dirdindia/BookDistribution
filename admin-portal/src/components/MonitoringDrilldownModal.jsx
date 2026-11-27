import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  X,
  Building2,
  Users,
  Flame,
  Award,
  BookOpen,
  ChevronRight,
  TrendingUp,
  Layers,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  Phone,
  Mail,
  Loader2,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BatchDistributionList from './BatchDistributionList';
import api from '../api';

/**
 * Universal Hierarchical Monitoring Drilldown Modal
 * Supports multi-level drill-down:
 * TEMPLE -> CATEGORY -> CENTER -> DEVOTEE -> LOGS
 */
export default function MonitoringDrilldownModal({
  isOpen,
  onClose,
  initialEntity,
  initialLevel = 'CATEGORY', // 'TEMPLE' | 'CATEGORY' | 'CENTER' | 'DEVOTEE'
  campaignId = null
}) {
  // Navigation stack for breadcrumbs and drill-down
  const [navStack, setNavStack] = useState([]);
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'sublevels' | 'logs'

  // Master Books from DB
  const [masterBooks, setMasterBooks] = useState([]);
  
  // Current entity data & stats
  const [loading, setLoading] = useState(false);
  const [targetDoc, setTargetDoc] = useState(null);
  const [logs, setLogs] = useState([]);
  const [batches, setBatches] = useState([]);
  const [subEntities, setSubEntities] = useState([]);
  const [subLoading, setSubLoading] = useState(false);
  const [subSearch, setSubSearch] = useState('');

  // Active campaign title for header badge
  const [campaignTitle, setCampaignTitle] = useState('');

  useEffect(() => {
    if (campaignId && campaignId !== 'All') {
      api.get(`/campaigns/${campaignId}`, { skipLoader: true })
        .then(res => {
          const c = res.data?.data?.campaign;
          if (c) setCampaignTitle(c.title);
        })
        .catch(() => {
          setCampaignTitle('');
        });
    } else {
      setCampaignTitle('All Campaigns');
    }
  }, [campaignId]);

  // Initialize stack when opened with initialEntity or when campaignId changes
  useEffect(() => {
    if (isOpen && initialEntity) {
      setNavStack([{
        level: initialLevel,
        entity: initialEntity
      }]);
      setActiveTab('books');
      setSubSearch('');
    } else {
      setNavStack([]);
    }
  }, [isOpen, initialEntity, initialLevel, campaignId]);

  // Fetch Master Books once
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await api.get('/books?limit=all');
        setMasterBooks(res.data?.data?.books || []);
      } catch (e) {
        console.error('Failed to load books for drilldown:', e);
      }
    };
    fetchBooks();
  }, []);

  // Current entity on top of navigation stack
  const currentNav = navStack[navStack.length - 1];
  const currentEntity = currentNav?.entity;
  const currentLevel = currentNav?.level;

  // Determine sub-entity level
  const nextLevel = useMemo(() => {
    if (currentLevel === 'TEMPLE') return 'CATEGORY';
    if (currentLevel === 'CATEGORY') return 'CENTER';
    if (currentLevel === 'CENTER') return 'DEVOTEE';
    return null;
  }, [currentLevel]);

  // Fetch target, logs, and sub-entities for the currently inspected item
  const loadEntityData = useCallback(async () => {
    if (!currentEntity || !currentLevel) return;

    setLoading(true);
    try {
      const entityId = currentEntity._id || currentEntity.id;
      const params = {};
      if (campaignId && campaignId !== 'All') params.campaignId = campaignId;

      if (currentLevel === 'TEMPLE') params.templeId = entityId;
      if (currentLevel === 'CATEGORY') params.categoryId = entityId;
      if (currentLevel === 'CENTER') params.centerId = entityId;
      if (currentLevel === 'DEVOTEE') params.devoteeId = entityId;

      // 1. Fetch Target document
      const targetParams = { ...params };
      if (currentLevel === 'TEMPLE') targetParams.targetLevel = 'TEMPLE';
      if (currentLevel === 'CATEGORY') targetParams.targetLevel = 'CATEGORY';
      if (currentLevel === 'CENTER') targetParams.targetLevel = 'CENTER';
      if (currentLevel === 'DEVOTEE') targetParams.targetLevel = 'DEVOTEE';

      const [targetRes, logsRes, batchesRes] = await Promise.all([
        api.get('/targets', { params: targetParams, skipLoader: true }).catch(() => ({ data: {} })),
        api.get('/distribution-logs', { params: { ...params, limit: 'all' }, skipLoader: true }).catch(() => ({ data: {} })),
        api.get('/distribution-batches', { params: { ...params, limit: 'all' }, skipLoader: true }).catch(() => ({ data: {} }))
      ]);

      const targetsList = targetRes.data?.data?.targets || [];
      if (targetsList.length > 0) {
        const combinedBooks = {};
        let combinedQty = 0;
        let combinedLaxmi = 0;
        let combinedAchQty = 0;
        let combinedAchLaxmi = 0;

        targetsList.forEach(t => {
          combinedQty += Number(t.totalQty) || 0;
          combinedLaxmi += Number(t.totalLaxmi) || 0;
          combinedAchQty += Number(t.achievedQty) || 0;
          combinedAchLaxmi += Number(t.achievedLaxmi) || 0;
          if (t.books) {
            Object.entries(t.books).forEach(([k, v]) => {
              combinedBooks[k] = (combinedBooks[k] || 0) + (Number(v) || 0);
            });
          }
        });

        setTargetDoc({
          ...targetsList[0],
          totalQty: combinedQty,
          totalLaxmi: combinedLaxmi,
          achievedQty: combinedAchQty,
          achievedLaxmi: combinedAchLaxmi,
          books: combinedBooks
        });
      } else {
        setTargetDoc({
          totalQty: 0,
          totalLaxmi: 0,
          achievedQty: 0,
          achievedLaxmi: 0,
          books: {}
        });
      }

      const foundLogs = logsRes.data?.data?.logs || [];
      setLogs(foundLogs);

      const foundBatches = batchesRes.data?.data?.batches || [];
      setBatches(foundBatches);

      // 2. Fetch sub-entities if applicable with campaignId passed!
      if (nextLevel) {
        setSubLoading(true);
        let subRes;
        const subParams = { limit: 'all' };
        if (campaignId && campaignId !== 'All') {
          subParams.campaignId = campaignId;
        }

        if (nextLevel === 'CATEGORY') {
          subRes = await api.get('/categories', { params: { ...subParams, templeId: entityId }, skipLoader: true });
          setSubEntities(subRes.data?.data?.categories || []);
        } else if (nextLevel === 'CENTER') {
          subRes = await api.get('/centers', { params: { ...subParams, categoryId: entityId }, skipLoader: true });
          setSubEntities(subRes.data?.data?.centers || []);
        } else if (nextLevel === 'DEVOTEE') {
          subRes = await api.get('/devotees', { params: { ...subParams, centerId: entityId }, skipLoader: true });
          setSubEntities(subRes.data?.data?.devotees || []);
        }
        setSubLoading(false);
      } else {
        setSubEntities([]);
      }
    } catch (err) {
      console.error('Failed to load drilldown details:', err);
    } finally {
      setLoading(false);
      setSubLoading(false);
    }
  }, [currentEntity, currentLevel, campaignId, nextLevel]);

  useEffect(() => {
    loadEntityData();
  }, [loadEntityData]);

  // Aggregate book-wise targets & achievements
  const bookBreakdown = useMemo(() => {
    const targetBooks = targetDoc ? (targetDoc.books || {}) : {};
    
    // Aggregate achieved counts from logs
    const achievedMap = {};
    const achievedLaxmiMap = {};
    logs.forEach(l => {
      const type = (l.bookType || 'Other Books').trim();
      const qty = Number(l.qty) || 0;
      const amt = Number(l.amountCollected) || 0;
      achievedMap[type] = (achievedMap[type] || 0) + qty;
      achievedLaxmiMap[type] = (achievedLaxmiMap[type] || 0) + amt;
    });

    // Merge with master catalog or known book types
    const defaultCatalog = [
      { code: 'BG-HI', title: 'Bhagavad Gita As It Is (Hindi)', logKey: 'BG Hindi', price: 250, type: 'Maha-Big' },
      { code: 'BG-EN', title: 'Bhagavad Gita As It Is (English)', logKey: 'BG English', price: 250, type: 'Maha-Big' },
      { code: 'BG-REG', title: 'Bhagavad Gita (Regional Languages)', logKey: 'BG Regional', price: 250, type: 'Maha-Big' },
      { code: 'KB-HI', title: 'Krishna: Supreme Personality of Godhead', logKey: 'Krishna Book', price: 400, type: 'Big' },
      { code: 'SB-SET', title: 'Srimad Bhagavatam Full Set', logKey: 'Srimad Bhagavatam Set', price: 14000, type: 'Set' },
      { code: 'CC-SET', title: 'Sri Caitanya Caritamrita Set', logKey: 'Caitanya Caritamrita Set', price: 7500, type: 'Set' },
      { code: 'SM-BBD', title: 'Small / Medium Transcendental Books', logKey: 'Other Books', price: 100, type: 'Small' }
    ];

    const booksList = masterBooks.length > 0 ? masterBooks : defaultCatalog;

    return booksList.map(b => {
      // Find target qty by book code or title or key
      const tgt = Number(targetBooks[b.code] || targetBooks[b.title] || targetBooks[b.code?.toLowerCase()] || targetBooks[b.logKey] || 0);
      
      // Find achieved qty
      const ach = (achievedMap[b.title] || achievedMap[b.code] || (b.logKey && achievedMap[b.logKey]) || (b.type && achievedMap[b.type]) || 0);
      const achLaxmi = (achievedLaxmiMap[b.title] || achievedLaxmiMap[b.code] || (b.logKey && achievedLaxmiMap[b.logKey]) || 0);

      const price = Number(b.laxmiPrice || b.price || 250);
      const targetLaxmi = tgt * price;
      const rawPct = tgt > 0 ? (ach / tgt) * 100 : 0;
      const pct = rawPct > 0 && rawPct < 1 ? Number(rawPct.toFixed(2)) : Math.round(rawPct);
      const displayPct = rawPct > 0 && rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${pct}%`;

      return {
        code: b.code || b.title,
        title: b.title,
        language: b.language || 'Multi-lingual',
        type: b.type || 'Standard',
        price,
        targetQty: tgt,
        targetLaxmi,
        achievedQty: ach,
        achievedLaxmi: achLaxmi > 0 ? achLaxmi : ach * price,
        rawPct,
        percent: pct,
        displayPct
      };
    });
  }, [targetDoc, currentEntity, logs, masterBooks]);

  // Overall totals
  const totalTargetQty = Number(targetDoc ? targetDoc.totalQty : 0);
  const totalAchievedQty = Number(targetDoc ? targetDoc.achievedQty : logs.reduce((s, l) => s + (l.status === 'Verified' ? (Number(l.qty) || 0) : 0), 0));
  const totalTargetLaxmi = Number(targetDoc ? targetDoc.totalLaxmi : 0);
  const totalAchievedLaxmi = Number(targetDoc ? targetDoc.achievedLaxmi : logs.reduce((s, l) => s + (l.status === 'Verified' ? (Number(l.amountCollected) || 0) : 0), 0));
  const overallRawPct = totalTargetQty > 0 ? (totalAchievedQty / totalTargetQty) * 100 : 0;
  const overallPercent = overallRawPct > 0 && overallRawPct < 1 ? Number(overallRawPct.toFixed(2)) : Math.round(overallRawPct);
  const overallDisplayPct = overallRawPct > 0 && overallRawPct < 1 ? `${overallRawPct.toFixed(2)}%` : `${overallPercent}%`;

  // Drill down deeper into a sub-entity
  const handleDrillDown = (item, level) => {
    setNavStack(prev => [...prev, { level, entity: item }]);
    setActiveTab('books');
    setSubSearch('');
  };

  // Navigate back to a specific breadcrumb index
  const handleJumpToBreadcrumb = (index) => {
    if (index >= navStack.length - 1) return;
    setNavStack(prev => prev.slice(0, index + 1));
    setSubSearch('');
  };

  if (!isOpen || !currentEntity) return null;

  // Filtered sub-entities
  const filteredSubEntities = subEntities.filter(item => {
    if (!subSearch.trim()) return true;
    const q = subSearch.toLowerCase();
    const name = (item.name || item.spiritualName || item.materialName || '').toLowerCase();
    const code = (item.code || item.shortCode || '').toLowerCase();
    const lead = (item.coordinatorName || item.inchargeName || item.guideName || '').toLowerCase();
    return name.includes(q) || code.includes(q) || lead.includes(q);
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto p-3 sm:p-5 bg-black/60 backdrop-blur-sm flex items-center justify-center text-left font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-5xl bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[92vh] flex flex-col overflow-hidden"
        >
          {/* ================= MODAL HEADER ================= */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50/90 shrink-0">
            <div className="space-y-1">
              {/* Breadcrumb Path */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                {navStack.map((step, idx) => {
                  const isCurrent = idx === navStack.length - 1;
                  const label = step.entity.name || step.entity.spiritualName || step.entity.materialName || `${step.level} #${idx + 1}`;
                  return (
                    <React.Fragment key={idx}>
                      {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-stone-400" />}
                      <button
                        type="button"
                        onClick={() => handleJumpToBreadcrumb(idx)}
                        disabled={isCurrent}
                        className={`font-semibold flex items-center gap-1 transition-colors ${
                          isCurrent
                            ? 'text-saffron-800 font-bold bg-saffron-100/70 px-2.5 py-0.5 rounded-md cursor-default'
                            : 'hover:text-stone-900 hover:underline cursor-pointer'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-mono px-1 rounded bg-stone-200/80 text-stone-700">
                          {step.level}
                        </span>
                        <span>{label}</span>
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono bg-saffron-100 text-saffron-800 border border-saffron-300">
                  {currentLevel} Live Monitoring
                </span>
                {campaignId && campaignId !== 'All' ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-amber-500/15 text-amber-900 border border-amber-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block animate-pulse" />
                    Campaign: {campaignTitle || 'Active Selection'}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-stone-100 text-stone-700 border border-stone-200">
                    All Campaigns Consolidated
                  </span>
                )}
                <h2 className="text-lg font-cinzel font-bold text-stone-900 truncate">
                  {currentEntity.name || currentEntity.spiritualName || currentEntity.materialName}
                  {currentEntity.code || currentEntity.shortCode ? ` [${currentEntity.code || currentEntity.shortCode}]` : ''}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {navStack.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleJumpToBreadcrumb(navStack.length - 2)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* ================= ENTITY METRICS SUMMARY BANNER ================= */}
          <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white p-5 sm:p-6 shrink-0 border-b border-amber-500/20">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Target Books */}
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <span className="text-amber-200/70 text-[10px] uppercase font-bold tracking-wider block">
                  Target Books
                </span>
                <div className="text-xl sm:text-2xl font-bold font-serif text-white mt-0.5">
                  {totalTargetQty.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-amber-200/80 mt-1">
                  Quota: ₹{totalTargetLaxmi.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Achieved Books */}
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <span className="text-amber-200/70 text-[10px] uppercase font-bold tracking-wider block">
                  Achieved Books
                </span>
                <div className="text-xl sm:text-2xl font-bold font-serif text-saffron-300 mt-0.5">
                  {totalAchievedQty.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-emerald-300 mt-1">
                  Collected: ₹{totalAchievedLaxmi.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Fulfillment % */}
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10">
                <span className="text-amber-200/70 text-[10px] uppercase font-bold tracking-wider block">
                  Fulfillment
                </span>
                <div className="text-xl sm:text-2xl font-bold font-serif text-emerald-400 mt-0.5">
                  {overallDisplayPct}
                </div>
                <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden mt-2">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${totalAchievedQty > 0 ? Math.max(4, Math.min(100, overallRawPct)) : 0}%` }}
                  />
                </div>
              </div>

              {/* Entity Leadership Info */}
              <div className="bg-white/10 rounded-2xl p-3.5 border border-white/10 text-xs">
                <span className="text-amber-200/70 text-[10px] uppercase font-bold tracking-wider block">
                  Head / Incharge
                </span>
                <div className="font-semibold text-white truncate mt-0.5">
                  {currentEntity.spiritualName || currentEntity.coordinatorSpiritualName || currentEntity.inchargeSpiritualName || currentEntity.coordinatorName || currentEntity.inchargeName || currentEntity.presidentName || currentEntity.materialName || 'Leader'}
                </div>
                <div className="text-[11px] text-amber-200/80 truncate mt-0.5 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>{currentEntity.presidentPhone || currentEntity.coordinatorPhone || currentEntity.inchargePhone || currentEntity.phone || 'Contact on file'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= NAVIGATION TABS ================= */}
          <div className="flex items-center gap-1 px-6 pt-3 border-b border-stone-200 bg-stone-50/50 shrink-0 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('books')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'books'
                  ? 'border-saffron-600 text-saffron-700 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <BookOpen className="w-4 h-4 text-saffron-600" />
              <span>Book-Wise Target vs Achieved ({bookBreakdown.filter(b => b.targetQty > 0 || b.achievedQty > 0).length || bookBreakdown.length})</span>
            </button>

            {nextLevel && (
              <button
                type="button"
                onClick={() => setActiveTab('sublevels')}
                className={`flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'sublevels'
                    ? 'border-saffron-600 text-saffron-700 bg-white rounded-t-xl shadow-xs'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-600" />
                <span>
                  {nextLevel === 'CATEGORY' ? 'Preaching Wings / Categories' : nextLevel === 'CENTER' ? 'Distribution Centers' : 'Devotee Warriors'}{' '}
                  ({subEntities.length})
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === 'logs'
                  ? 'border-saffron-600 text-saffron-700 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Sankirtan Batches ({batches.length || logs.length})</span>
            </button>
          </div>

          {/* ================= MODAL BODY CONTENT ================= */}
          <div className="p-6 overflow-y-auto flex-1 custom-modal-scroll">
            {loading ? (
              <div className="py-16 text-center text-stone-400">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                <p className="text-xs font-semibold">Loading real-time scorecard and book targets...</p>
              </div>
            ) : (
              <>
                {/* ================= TAB 1: BOOK-WISE BREAKDOWN ================= */}
                {activeTab === 'books' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                      <div>
                        <h3 className="font-cinzel font-bold text-sm text-stone-900">
                          Complete Book-Wise Allocation & Achievement Matrix
                        </h3>
                        <p className="text-xs text-stone-500">
                          Live inventory target vs actual books distributed by this {currentLevel.toLowerCase()}.
                        </p>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-stone-200">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                            <th className="py-3 px-4 font-cinzel">Book Title & Code</th>
                            <th className="py-3 px-4 text-center">Language / Type</th>
                            <th className="py-3 px-4 text-right">Unit Price</th>
                            <th className="py-3 px-4 text-right">Target Books</th>
                            <th className="py-3 px-4 text-right">Achieved Books</th>
                            <th className="py-3 px-4 text-center">% Achieved</th>
                            <th className="py-3 px-4 text-right pr-4">Laxmi Collected</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {bookBreakdown.map((book) => (
                            <tr key={book.code} className="hover:bg-amber-50/30 transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-stone-900 font-serif">{book.title}</div>
                                <span className="text-[10px] font-mono font-bold text-saffron-800 bg-saffron-50 px-2 py-0.5 rounded border border-saffron-200">
                                  {book.code}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                <span className="text-[11px] text-stone-600 block">{book.language}</span>
                                <span className="text-[10px] text-stone-400 font-mono">[{book.type}]</span>
                              </td>

                              <td className="py-3.5 px-4 text-right font-mono text-stone-600">
                                ₹{book.price}
                              </td>

                              <td className="py-3.5 px-4 text-right font-mono font-bold text-stone-900">
                                {book.targetQty.toLocaleString('en-IN')}
                              </td>

                              <td className="py-3.5 px-4 text-right font-mono font-bold text-saffron-700">
                                {book.achievedQty.toLocaleString('en-IN')}
                              </td>

                              <td className="py-3.5 px-4 text-center">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full font-bold font-mono text-[10px] ${
                                    book.percent >= 80
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : book.percent >= 50
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-stone-100 text-stone-700'
                                  }`}
                                >
                                  {book.displayPct}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-right pr-4 font-mono font-bold text-emerald-700">
                                ₹{book.achievedLaxmi.toLocaleString('en-IN')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-stone-100 font-bold border-t-2 border-stone-300 text-stone-900">
                            <td className="py-3 px-4 font-cinzel">Total Consolidated</td>
                            <td className="py-3 px-4 text-center">—</td>
                            <td className="py-3 px-4 text-right">—</td>
                            <td className="py-3 px-4 text-right font-mono">{totalTargetQty.toLocaleString('en-IN')}</td>
                            <td className="py-3 px-4 text-right font-mono text-saffron-700">{totalAchievedQty.toLocaleString('en-IN')}</td>
                            <td className="py-3 px-4 text-center font-mono text-saffron-800">{overallDisplayPct}</td>
                            <td className="py-3 px-4 text-right pr-4 font-mono text-emerald-700">₹{totalAchievedLaxmi.toLocaleString('en-IN')}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}

                {/* ================= TAB 2: LOWER LEVEL HIERARCHICAL DRILLDOWN ================= */}
                {activeTab === 'sublevels' && nextLevel && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-cinzel font-bold text-sm text-stone-900">
                          {nextLevel === 'CATEGORY' ? 'Preaching Wings Breakdown' : nextLevel === 'CENTER' ? 'Distribution Centers Breakdown' : 'Devotee Warriors Breakdown'}
                        </h3>
                        <p className="text-xs text-stone-500">
                          Click any row or &ldquo;Drill Down&rdquo; to monitor book targets and field achievements at that tier.
                        </p>
                      </div>

                      {/* Search */}
                      <div className="relative min-w-[220px]">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={subSearch}
                          onChange={(e) => setSubSearch(e.target.value)}
                          placeholder={`Search ${nextLevel.toLowerCase()}...`}
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-saffron-500"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-stone-200">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                            <th className="py-3 px-4 font-cinzel">
                              {nextLevel === 'CATEGORY' ? 'Wing / Category' : nextLevel === 'CENTER' ? 'Center Name' : 'Devotee'}
                            </th>
                            <th className="py-3 px-4">Incharge / Lead</th>
                            <th className="py-3 px-4 text-right">Target Books</th>
                            <th className="py-3 px-4 text-right">Achieved Books</th>
                            <th className="py-3 px-4 text-center">% Achieved</th>
                            <th className="py-3 px-4 text-center">Status</th>
                            <th className="py-3 px-4 text-right pr-4">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {subLoading ? (
                            <tr>
                              <td colSpan={7} className="py-12 text-center text-stone-400">
                                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-saffron-500" />
                                <span>Loading sub-level entities...</span>
                              </td>
                            </tr>
                          ) : filteredSubEntities.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-12 text-center text-stone-400 font-medium">
                                No {nextLevel.toLowerCase()}s found for this selection.
                              </td>
                            </tr>
                          ) : (
                            filteredSubEntities.map((sub) => {
                              const sTarget = Number(sub.targetQty) || 0;
                              const sAchieved = Number(sub.achievedQty) || 0;
                              const sRawPct = sTarget > 0 ? (sAchieved / sTarget) * 100 : 0;
                              const sPct = sRawPct > 0 && sRawPct < 1 ? Number(sRawPct.toFixed(2)) : Math.round(sRawPct);
                              const sDisplayPct = sRawPct > 0 && sRawPct < 1 ? `${sRawPct.toFixed(2)}%` : `${sPct}%`;
                              const displayName = sub.name || sub.spiritualName || sub.materialName;
                              const displayCode = sub.code || sub.shortCode;
                              const leadName = sub.inchargeSpiritualName || sub.coordinatorSpiritualName || sub.coordinatorName || sub.inchargeName || sub.guideName || '—';

                              return (
                                <tr
                                  key={sub._id || sub.id}
                                  onClick={() => handleDrillDown(sub, nextLevel)}
                                  className="hover:bg-amber-50/40 transition-colors cursor-pointer group"
                                >
                                  <td className="py-3.5 px-4">
                                    <div className="font-bold text-stone-900 font-serif group-hover:text-saffron-700 transition-colors">
                                      {displayName}
                                    </div>
                                    {displayCode && (
                                      <span className="text-[10px] font-mono text-saffron-800 bg-saffron-50 px-1.5 py-0.5 rounded border border-saffron-200">
                                        {displayCode}
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-stone-800">{leadName}</div>
                                    <div className="text-[10px] text-stone-500 font-mono">
                                      {sub.inchargePhone || sub.coordinatorPhone || sub.phone || sub.email || ''}
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 text-right font-mono font-bold text-stone-900">
                                    {sTarget.toLocaleString('en-IN')}
                                  </td>

                                  <td className="py-3.5 px-4 text-right font-mono font-bold text-saffron-700">
                                    {sAchieved.toLocaleString('en-IN')}
                                  </td>

                                  <td className="py-3.5 px-4 text-center">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded-full font-bold font-mono text-[10px] ${
                                        sPct >= 80
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : sPct >= 50
                                          ? 'bg-amber-100 text-amber-800'
                                          : 'bg-stone-100 text-stone-700'
                                      }`}
                                    >
                                      {sDisplayPct}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 text-center">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                      {sub.status || 'Active'}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 text-right pr-4">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDrillDown(sub, nextLevel);
                                      }}
                                      className="px-3 py-1 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-saffron-800 text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <span>Drill Down</span>
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ================= TAB 3: BATCH-WISE SANKIRTAN DISTRIBUTION ================= */}
                {activeTab === 'logs' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-2">
                      <div>
                        <h3 className="font-cinzel font-bold text-sm text-stone-900">
                          Sankirtan Daily Settlement Batches ({batches.length})
                        </h3>
                        <p className="text-xs text-stone-500">
                          Batch settlements showing Day Name & Date. Click any batch or &ldquo;Buyers&rdquo; to expand individual buyer records.
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold text-stone-600">
                        {batches.length} Batches • {logs.length} Total Logs
                      </span>
                    </div>

                    {batches.length > 0 ? (
                      <BatchDistributionList
                        batches={batches}
                        loading={loading}
                        canVerify={false}
                        emptyMessage="No Sankirtan distribution batches recorded yet."
                      />
                    ) : logs.length > 0 ? (
                      <div className="overflow-x-auto rounded-2xl border border-stone-200">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
                              <th className="py-3 px-4">Date</th>
                              <th className="py-3 px-4">Devotee</th>
                              <th className="py-3 px-4">Book Type</th>
                              <th className="py-3 px-4 text-right">Qty</th>
                              <th className="py-3 px-4 text-right">Amount (₹)</th>
                              <th className="py-3 px-4">Spot</th>
                              <th className="py-3 px-4">Buyer / Remarks</th>
                              <th className="py-3 px-4 text-center pr-4">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {logs.map((log) => (
                              <tr key={log._id || log.id} className="hover:bg-amber-50/30">
                                <td className="py-3 px-4 font-mono text-stone-600">
                                  {log.date ? new Date(log.date).toLocaleDateString('en-IN') : '—'}
                                </td>
                                <td className="py-3 px-4 font-semibold text-stone-800">
                                  {log.devoteeId?.spiritualName || log.devoteeId?.materialName || log.devoteeName || 'Devotee'}
                                </td>
                                <td className="py-3 px-4 font-serif font-bold text-stone-900">
                                  {log.bookType}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-bold text-saffron-700">
                                  {log.qty}
                                </td>
                                <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">
                                  ₹{Number(log.amountCollected || 0).toLocaleString('en-IN')}
                                </td>
                                <td className="py-3 px-4 text-stone-600 max-w-[140px] truncate">
                                  {log.distributionSpot}
                                </td>
                                <td className="py-3 px-4 text-stone-500 max-w-[160px] truncate">
                                  {log.buyerName ? `${log.buyerName} (${log.buyerPhone || ''})` : log.remarks || '—'}
                                </td>
                                <td className="py-3 px-4 text-center pr-4">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                    {log.status || 'Verified'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-stone-400 font-medium bg-stone-50 rounded-2xl border border-stone-200">
                        No distribution batches or logs recorded yet for this entity.
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* ================= MODAL FOOTER ================= */}
          <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
            <div className="text-xs text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Authoritative Live Real-Time Central Sankirtan Database</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer"
            >
              Close Monitoring
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
