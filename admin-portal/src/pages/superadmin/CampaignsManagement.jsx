import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, 
  Plus, 
  Calendar, 
  Building2, 
  CheckCircle2, 
  TrendingUp, 
  Clock, 
  X, 
  Edit3, 
  Trash2,
  Sparkles,
  BookOpen,
  Layers,
  Search,
  Loader2
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext.jsx';
import Pagination from '../../components/Pagination.jsx';
import api from '../../api.js';

export default function CampaignsManagement() {
  const [temples, setTemples] = useState([]);
  const [masterBooks, setMasterBooks] = useState([]);
  const { showAlert, showConfirm } = useDialog();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [bookSearchQuery, setBookSearchQuery] = useState('');

  useEffect(() => {
    api.get('/temples?limit=all', { skipLoader: true })
      .then(r => {
        if (r?.data?.data?.temples) setTemples(r.data.data.temples);
      })
      .catch(() => {});

    api.get('/books?limit=all', { skipLoader: true })
      .then(r => {
        if (r?.data?.data?.books) setMasterBooks(r.data.data.books);
      })
      .catch(() => {});
  }, []);

  const activeBooks = useMemo(() => {
    const list = masterBooks.filter(b => b.status === 'Active');
    return list.length > 0 ? list : masterBooks;
  }, [masterBooks]);

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverCampaigns, setServerCampaigns] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    theme: '',
    startDate: '',
    endDate: '',
    targetTotalQty: 1000000,
    targetTotalLaxmi: 250000000,
    status: 'Upcoming',
    books: {}
  });

  // Fetch paginated campaigns from server
  const fetchPaginatedCampaigns = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm.trim() || undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined
      };
      const res = await api.get('/campaigns', { params, skipLoader: true });
      if (res?.data?.data?.campaigns) {
        setServerCampaigns(res.data.data.campaigns);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated campaigns', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedStatus]);

  useEffect(() => {
    fetchPaginatedCampaigns(1);
  }, [fetchPaginatedCampaigns]);

  const displayCampaigns = useMemo(() => {
    return serverCampaigns;
  }, [serverCampaigns]);

  const filteredModalBooks = useMemo(() => {
    if (!bookSearchQuery.trim()) return activeBooks;
    const q = bookSearchQuery.toLowerCase();
    return activeBooks.filter(b =>
      b.code?.toLowerCase().includes(q) ||
      b.title?.toLowerCase().includes(q) ||
      b.language?.toLowerCase().includes(q) ||
      b.type?.toLowerCase().includes(q)
    );
  }, [activeBooks, bookSearchQuery]);

  const handleOpenAdd = () => {
    setEditingCampaign(null);
    setBookSearchQuery('');
    const initBooks = {};
    activeBooks.forEach(b => {
      initBooks[b.code] = 0;
    });
    setFormData({
      title: '',
      theme: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 45*24*60*60*1000).toISOString().split('T')[0],
      targetTotalQty: 0,
      targetTotalLaxmi: 0,
      status: 'Upcoming',
      books: initBooks
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (camp) => {
    setEditingCampaign(camp);
    setBookSearchQuery('');
    const campBooks = camp.books || {};
    const initBooks = {};
    activeBooks.forEach(b => {
      initBooks[b.code] = campBooks[b.code] !== undefined ? campBooks[b.code] : 0;
    });
    setFormData({
      title: camp.title || '',
      theme: camp.theme || '',
      startDate: camp.startDate || '',
      endDate: camp.endDate || '',
      targetTotalQty: camp.targetTotalQty || 0,
      targetTotalLaxmi: camp.targetTotalLaxmi || 0,
      status: camp.status || 'Upcoming',
      books: initBooks
    });
    setModalOpen(true);
  };

  const handleBookQtyChange = (code, rawVal) => {
    const qty = Math.max(0, parseInt(rawVal) || 0);
    const updatedBooks = {
      ...formData.books,
      [code]: qty
    };

    let totalQty = 0;
    let totalLaxmi = 0;
    activeBooks.forEach(b => {
      const q = updatedBooks[b.code] || 0;
      totalQty += q;
      totalLaxmi += q * (b.laxmiPrice || b.mrp || 250);
    });

    setFormData(prev => ({
      ...prev,
      books: updatedBooks,
      targetTotalQty: totalQty,
      targetTotalLaxmi: totalLaxmi
    }));
  };

  const handleBatchFillBooks = (amount) => {
    const updatedBooks = {};
    let totalQty = 0;
    let totalLaxmi = 0;
    activeBooks.forEach(b => {
      updatedBooks[b.code] = amount;
      totalQty += amount;
      totalLaxmi += amount * (b.laxmiPrice || b.mrp || 250);
    });
    setFormData(prev => ({
      ...prev,
      books: updatedBooks,
      targetTotalQty: totalQty,
      targetTotalLaxmi: totalLaxmi
    }));
  };

  const handleDeleteCampaign = async (camp) => {
    const confirmed = await showConfirm(
      `Are you sure you want to delete campaign "${camp.title}"?`,
      'danger'
    );
    if (!confirmed) return;

    try {
      await api.delete(`/campaigns/${camp.id || camp._id}`);
      showAlert(`Campaign "${camp.title}" deleted successfully.`, 'success');
      if (selectedCampaign?.id === camp.id || selectedCampaign?._id === camp.id || selectedCampaign?._id === camp._id) {
        setSelectedCampaign(null);
      }
      await fetchPaginatedCampaigns(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Failed to delete campaign', 'danger');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const bookDetails = activeBooks
        .filter(b => (formData.books[b.code] || 0) > 0)
        .map(b => ({
          bookId: b._id || b.id,
          code: b.code,
          title: b.title,
          language: b.language,
          type: b.type,
          laxmiPrice: b.laxmiPrice || b.mrp || 250,
          points: b.points || 1.0,
          qty: formData.books[b.code] || 0,
          totalLaxmi: (formData.books[b.code] || 0) * (b.laxmiPrice || b.mrp || 250)
        }));

      const payload = {
        title: formData.title,
        theme: formData.theme,
        startDate: formData.startDate,
        endDate: formData.endDate,
        targetTotalQty: Number(formData.targetTotalQty),
        targetTotalLaxmi: Number(formData.targetTotalLaxmi),
        status: formData.status,
        books: formData.books,
        bookDetails
      };

      if (editingCampaign) {
        await api.put(`/campaigns/${editingCampaign.id || editingCampaign._id}`, payload);
        showAlert('Campaign details updated successfully!', 'success');
      } else {
        await api.post('/campaigns', payload);
        showAlert('New campaign launched successfully!', 'success');
      }
      setModalOpen(false);
      await fetchPaginatedCampaigns(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Error saving campaign', 'danger');
    }
  };

  const handleUpdateTempleQuota = async (templeId, newQty) => {
    if (!selectedCampaign) return;
    const qty = Number(newQty) || 0;
    const laxmi = qty * 250; // standard BG calculation
    const updatedTargets = {
      ...(selectedCampaign.templeTargets || {}),
      [templeId]: { qty, laxmi }
    };
    try {
      await api.put(`/campaigns/${selectedCampaign.id || selectedCampaign._id}`, { templeTargets: updatedTargets });
      setSelectedCampaign(prev => ({ ...prev, templeTargets: updatedTargets }));
      await fetchPaginatedCampaigns(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Error updating quota', 'danger');
    }
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Module 3.0 • Master Campaigns
            </span>
            <span className="text-xs text-slate-500 font-medium">National Quota & Milestone Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Global Target & Campaign Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Setup Annual / Marathon campaigns (e.g. Gita Marathon, Bhadra Purnima) and allocate master targets across temples.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Launch New Campaign</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-amber-200 shadow-xs">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search campaign title, theme, year..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['All', 'Active', 'Upcoming', 'Completed'].map(st => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 cursor-pointer ${
                selectedStatus === st
                  ? 'bg-saffron-600 text-white shadow-xs'
                  : 'bg-amber-50/70 text-slate-600 hover:bg-amber-100/70'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns Grid */}
      {displayCampaigns.length === 0 ? (
        <div className="p-12 text-center text-slate-400 rounded-3xl bg-white border border-amber-200 shadow-sm">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-4">
              <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
              <span>Loading campaigns from server...</span>
            </div>
          ) : (
            'No campaigns found matching search criteria. Click "+ Launch New Campaign" to create one.'
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {displayCampaigns.map(camp => {
            const isSelected = selectedCampaign?.id === camp.id;
            const percent = camp.targetTotalQty > 0 ? ((camp.achievedQty / camp.targetTotalQty) * 100).toFixed(1) : 0;
            return (
              <div
                key={camp.id || camp._id}
                className={`luxury-card p-6 rounded-3xl bg-white border transition-all relative flex flex-col justify-between ${
                  camp.status === 'Active'
                    ? 'border-saffron-400 ring-2 ring-saffron-300/40 shadow-lg'
                    : 'border-amber-200 shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                        camp.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : camp.status === 'Completed'
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {camp.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{camp.id || camp._id}</span>
                    </div>

                    {/* Actions: Edit & Delete */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(camp);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-saffron-700 hover:bg-amber-100 transition-colors cursor-pointer"
                        title="Edit Campaign"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCampaign(camp);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-cinzel leading-snug">
                    {camp.title}
                  </h3>

                  <p className="text-xs text-slate-600 italic font-serif">
                    "{camp.theme}"
                  </p>

                  <div className="flex items-center gap-2 text-xs text-slate-500 pt-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-saffron-600" />
                    <span>{camp.startDate} to {camp.endDate}</span>
                  </div>

                  {/* Progress */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Achieved: <strong className="text-saffron-700 font-mono">{(camp.achievedQty || 0).toLocaleString()}</strong></span>
                      <span className="text-slate-500 font-medium">Target: <strong className="text-slate-800 font-mono">{(camp.targetTotalQty || 0).toLocaleString()}</strong></span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                      <div style={{ width: `${Math.min(100, percent)}%` }} className="h-full bg-gradient-to-r from-amber-500 to-saffron-600 rounded-full"></div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono font-bold text-emerald-700">{percent}% Completed</span>
                    </div>
                  </div>

                  {/* Configured Literature Quotas */}
                  {camp.bookDetails && camp.bookDetails.length > 0 ? (
                    <div className="pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-saffron-800 font-mono mb-1.5">
                        <span>Literature Quota ({camp.bookDetails.length} Titles):</span>
                        <span className="text-slate-500">Target</span>
                      </div>
                      <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                        {camp.bookDetails.map((bd, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px] bg-amber-50/60 hover:bg-amber-100/60 px-2 py-0.5 rounded border border-amber-200/60 font-mono">
                            <span className="font-semibold text-slate-800 truncate mr-2" title={`${bd.title} (${bd.code})`}>
                              {bd.code} <span className="text-[10px] text-slate-500 font-sans font-normal">({bd.language})</span>
                            </span>
                            <span className="font-bold text-saffron-900 shrink-0">
                              {(bd.qty || 0).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">{camp.participatingTemples || 0} Temples Enrolled</span>
                  <div className="flex items-center gap-1.5">
                    <Link
                      to="/targets"
                      className="px-3 py-1.5 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-xs font-bold text-saffron-900 transition-all flex items-center gap-1"
                      title="Open Book-Wise Target Matrix"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-saffron-700" />
                      <span>Book-Wise Targets</span>
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedCampaign(camp);
                        setQuotaModalOpen(true);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-saffron-800 transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Quotas</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Server-Side Pagination Bar */}
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={10}
        onPageChange={(p) => {
          setCurrentPage(p);
          fetchPaginatedCampaigns(p);
        }}
        isLoading={isLoading}
      />

      {/* ================= ALLOCATE TEMPLE QUOTAS SECTION / TABLE ================= */}
      {selectedCampaign && (
        <div className="luxury-card p-6 sm:p-8 rounded-3xl bg-white border border-amber-200 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 bg-saffron-100 px-2.5 py-0.5 rounded-full border border-saffron-300">
                Active Campaign Quota Allocations
              </span>
              <h3 className="text-xl font-bold text-slate-900 font-cinzel mt-1">
                {selectedCampaign.title}
              </h3>
              <p className="text-xs text-slate-500">Assign specific book quotas (Qty & Amount) to each enrolled ISKCON temple.</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                Master Target: {selectedCampaign.targetTotalQty.toLocaleString()} Books
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                  <th className="py-3 px-4 font-bold">Temple Name & Code</th>
                  <th className="py-3 px-4 font-bold">Territory</th>
                  <th className="py-3 px-4 font-bold">Temple President</th>
                  <th className="py-3 px-4 font-bold text-right">Allocated Books (Qty)</th>
                  <th className="py-3 px-4 font-bold text-right">Laxmi Target (₹)</th>
                  <th className="py-3 px-4 font-bold text-right pr-4">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-mono">
                {temples.map(t => {
                  const quota = selectedCampaign.templeTargets?.[t.id] || { qty: t.targetQty, laxmi: t.targetLaxmi };
                  return (
                    <tr key={t.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-4 font-sans">
                        <div className="font-bold text-slate-900 font-cinzel text-xs">{t.name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{t.shortCode}</span>
                      </td>
                      <td className="py-3 px-4 font-sans text-slate-600">{t.locationName}</td>
                      <td className="py-3 px-4 font-sans text-slate-800 font-semibold">{t.presidentName}</td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        {quota.qty.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-600">
                        ₹{quota.laxmi.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right pr-4 font-sans">
                        <button
                          onClick={() => {
                            const newQty = prompt(`Enter new book target for ${t.name}:`, quota.qty);
                            if (newQty !== null) handleUpdateTempleQuota(t.id, newQty);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold"
                        >
                          Change Target
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= LAUNCH / EDIT CAMPAIGN MODAL ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl bg-white rounded-3xl p-6 sm:p-8 border border-amber-300 shadow-2xl space-y-6 my-auto max-h-[94vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    {editingCampaign ? 'Edit Campaign & Literature Quotas' : 'Launch New National Campaign'}
                  </h3>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Basic Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block">Campaign Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. Srila Prabhupada Gita Marathon 2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block">Theme / Transcendental Motto</label>
                    <input
                      type="text"
                      value={formData.theme}
                      onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                      placeholder="e.g. Educate People About Gita • A Bhagavad Gita In Every Household"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Start Date *</label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">End Date *</label>
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block">Campaign Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                {/* Quota KPI Summary Banner */}
                <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-saffron-50/40 border border-amber-200">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-saffron-900 font-mono block">
                      Campaign Master Target Books
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
                      {(formData.targetTotalQty || 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-1">Total Books</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 font-mono block">
                      Estimated Campaign Laxmi Target
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-amber-900 font-mono">
                      ₹{(formData.targetTotalLaxmi || 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-1">Laxmi (₹)</span>
                  </div>
                </div>

                {/* BBT Literature Allocation Matrix */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 font-cinzel">
                        Campaign BBT Literature Target Breakdown
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Specify target quantities for BBT books. These quotas and book names will automatically populate down through Temples, Categories, Centers, and Devotees.
                      </p>
                    </div>

                    {/* Quick batch fill buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleBatchFillBooks(1000)}
                        className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                      >
                        +1,000 Each
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBatchFillBooks(5000)}
                        className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                      >
                        +5,000 Each
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBatchFillBooks(10000)}
                        className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold"
                      >
                        +10,000 Each
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBatchFillBooks(0)}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                      >
                        Reset All (0)
                      </button>
                    </div>
                  </div>

                  {/* Search box for books */}
                  <div className="relative w-full">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bookSearchQuery}
                      onChange={(e) => setBookSearchQuery(e.target.value)}
                      placeholder="Filter literature by book title, code (e.g. BGBG-BN), language..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  {/* Books Quota Table */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 z-10 text-[10px] uppercase font-mono text-slate-600">
                        <tr>
                          <th className="py-2.5 px-3">Literature Title & Code</th>
                          <th className="py-2.5 px-3">Language</th>
                          <th className="py-2.5 px-3 text-right">Laxmi Price</th>
                          <th className="py-2.5 px-3 text-right">Points</th>
                          <th className="py-2.5 px-3 text-right w-36">Target Books (Qty)</th>
                          <th className="py-2.5 px-3 text-right w-32">Total Laxmi (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                        {filteredModalBooks.map((b) => {
                          const qty = formData.books[b.code] || 0;
                          const bookPrice = b.laxmiPrice || b.mrp || 250;
                          const totalLaxmi = qty * bookPrice;
                          return (
                            <tr key={b.code} className={`hover:bg-amber-50/50 transition-colors ${qty > 0 ? 'bg-amber-50/25' : ''}`}>
                              <td className="py-2 px-3 font-sans">
                                <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                                  <span>{b.title}</span>
                                </div>
                                <span className="text-[10px] text-saffron-800 font-mono font-bold">{b.code}</span>
                                <span className="text-[10px] text-slate-400 font-sans ml-1">({b.type || 'Book'})</span>
                              </td>
                              <td className="py-2 px-3">
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-semibold text-slate-700">
                                  {b.language || 'English'}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-right text-slate-700">
                                ₹{bookPrice.toLocaleString()}
                              </td>
                              <td className="py-2 px-3 text-right text-slate-500 text-[11px]">
                                {b.points || 1.0}
                              </td>
                              <td className="py-2 px-3 text-right">
                                <input
                                  type="number"
                                  min="0"
                                  value={qty}
                                  onChange={(e) => handleBookQtyChange(b.code, e.target.value)}
                                  className="w-28 text-right px-2 py-1 rounded-lg border border-slate-300 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-saffron-500 focus:ring-1 focus:ring-saffron-400"
                                />
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-amber-900">
                                ₹{totalLaxmi.toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md shadow-saffron-600/30 hover:scale-105 transition-all"
                  >
                    {editingCampaign ? 'Save Campaign & Literature Quotas' : 'Save & Launch Campaign'}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
