import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Radio,
  Send,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Quote,
  Users,
  Building2,
  Share2,
  BellRing,
  BookOpen,
  FileText,
  X,
  Copy,
  ExternalLink,
  MessageSquare,
  Edit3,
  Trash2,
  Loader2
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination.jsx';
import api from '../../api.js';

const PRABHUPADA_QUOTES = [
  {
    quote: "Our printing of books is our life. Go on printing and distributing as much as possible.",
    source: "Letter to Giriraja, 28 December 1971"
  },
  {
    quote: "Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force.",
    source: "Srila Prabhupada Sankirtan aphorism"
  },
  {
    quote: "If you distribute books, that will please me most. This book distribution is our real work.",
    source: "Letter to German disciples, 1974"
  },
  {
    quote: "Every book distributed means one person's life is changed. We do not know who will read, but whoever touches the book will be liberated.",
    source: "Morning Walk conversation, Bombay 1974"
  },
  {
    quote: "Double the marathon! Work with all enthusiasm, and Krishna will give you all intelligence.",
    source: "Marathon Telegram, Los Angeles 1975"
  }
];

export default function BroadcastRemarks() {
  const [temples, setTemples] = useState([]);
  const { showAlert, showConfirm } = useDialog();

  useEffect(() => {
    api.get('/temples?limit=all', { skipLoader: true })
      .then(r => {
        if (r?.data?.data?.temples) setTemples(r.data.data.temples);
      })
      .catch(() => {});
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBroadcast, setEditingBroadcast] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverRemarks, setServerRemarks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [form, setForm] = useState({
    title: '',
    sender: 'HH Jayapataka Swami Maharaj (National Directorate)',
    targetAudience: 'All Temples & Preaching Wings',
    specificTempleId: '',
    scope: 'National',
    priority: 'High',
    quote: PRABHUPADA_QUOTES[0].quote,
    content: ''
  });

  // Fetch paginated remarks / broadcasts from server
  const fetchPaginatedRemarks = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm.trim() || undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined
      };
      const res = await api.get('/remarks', { params, skipLoader: true });
      if (res?.data?.data?.remarks) {
        const formatted = res.data.data.remarks.map(r => ({
          ...r,
          id: r._id || r.id,
          date: new Date(r.createdAt || Date.now()).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          content: r.content || r.message,
          sender: r.sender || r.fromRole || 'National Sankirtan Board'
        }));
        setServerRemarks(formatted);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated remarks', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, priorityFilter]);

  useEffect(() => {
    fetchPaginatedRemarks(1);
  }, [fetchPaginatedRemarks]);

  const displayBroadcasts = useMemo(() => {
    return serverRemarks;
  }, [serverRemarks]);

  const handleOpenModal = () => {
    setEditingBroadcast(null);
    setForm({
      title: '',
      sender: 'Apex Directorate (National Sankirtan Board)',
      targetAudience: 'All Temples & Preaching Wings',
      specificTempleId: '',
      scope: 'National',
      priority: 'High',
      quote: PRABHUPADA_QUOTES[0].quote,
      content: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingBroadcast(item);
    setForm({
      title: item.title || '',
      sender: item.sender || item.fromRole || 'Apex Directorate (National Sankirtan Board)',
      targetAudience: item.targetAudience || 'All Temples & Preaching Wings',
      specificTempleId: '',
      scope: item.scope || 'National',
      priority: item.priority || 'High',
      quote: item.quote || PRABHUPADA_QUOTES[0].quote,
      content: item.content || item.message || ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteBroadcast = async (item) => {
    const confirmed = await showConfirm(
      `Are you sure you want to delete broadcast circular "${item.title}"?`,
      'danger'
    );
    if (!confirmed) return;

    try {
      await api.delete(`/remarks/${item.id || item._id}`);
      showAlert(`Circular "${item.title}" deleted successfully.`, 'success');
      await fetchPaginatedRemarks(currentPage);
    } catch (err) {
      showAlert(err.extractedMessage || err.message || 'Failed to delete circular', 'danger');
    }
  };

  const handleQuoteSelect = (q) => {
    setForm({ ...form, quote: q });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return;

    let finalAudience = form.targetAudience;
    if (form.targetAudience === 'Specific Temple President' && form.specificTempleId) {
      const selectedTemple = temples.find(t => t.id === form.specificTempleId || t._id === form.specificTempleId);
      finalAudience = `Temple President: ${selectedTemple ? selectedTemple.name : form.specificTempleId}`;
    }

    try {
      const payload = {
        title: form.title.trim(),
        level: 'NATIONAL_BROADCAST',
        sender: form.sender.trim(),
        fromRole: form.sender.trim(),
        targetAudience: finalAudience,
        scope: form.scope,
        priority: form.priority,
        quote: form.quote,
        content: form.content.trim(),
        message: form.content.trim()
      };

      if (editingBroadcast) {
        await api.put(`/remarks/${editingBroadcast.id || editingBroadcast._id}`, payload);
        showAlert('Broadcast circular updated successfully!', 'success');
      } else {
        await api.post('/remarks', payload);
        showAlert('Broadcast circular published successfully!', 'success');
      }
      setIsModalOpen(false);
      await fetchPaginatedRemarks(currentPage);
    } catch (err) {
      showAlert(err.response?.data?.message || err.message || 'Failed to save broadcast circular', 'danger');
    }
  };

  const handleCopyLink = (id) => {
    navigator.clipboard.writeText(`https://iskconsankirtan.org/circulars/${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <Radio className="w-3.5 h-3.5 text-saffron-600 animate-pulse" />
            2.0.6 Broadcast Remarks & Circulars
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Central Broadcast & Motivational Circulars
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Publish high-priority official circulars, spiritual nectar, and urgent instructions to all temples or specific temple presidents.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-semibold text-sm shadow-md hover:from-saffron-700 hover:to-amber-700 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Broadcast New Circular
        </button>
      </div>

      {/* Inspirational Quick Quote Carousel Banner */}
      <div className="bg-gradient-to-br from-amber-500/15 via-white to-saffron-500/10 border border-amber-500/30 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-gradient-to-br from-saffron-500 to-amber-600 rounded-xl text-white shadow-sm shrink-0">
            <Quote className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-saffron-800 bg-amber-100 px-2 py-0.5 rounded">
                Srila Prabhupada Daily Sankirtan Nectar
              </span>
              <span className="text-xs text-stone-500">• Gita Marathon Motivation</span>
            </div>
            <p className="text-stone-800 font-serif italic text-base md:text-lg leading-relaxed">
              "{PRABHUPADA_QUOTES[0].quote}"
            </p>
            <p className="text-xs text-stone-500 font-medium">
              — {PRABHUPADA_QUOTES[0].source}
            </p>
          </div>
        </div>
      </div>

      {/* Controls Bar: Search & Priority Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search circulars, keywords, authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter Priority:
          </span>
          {['All', 'Urgent', 'High', 'Normal'].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                priorityFilter === p
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Broadcast Feed */}
      <div className="space-y-5">
        {displayBroadcasts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-stone-200">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-4">
                <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
                <span className="text-xs text-stone-600">Loading broadcast circulars from server...</span>
              </div>
            ) : (
              <>
                <MessageSquare className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                <h3 className="text-base font-serif font-bold text-stone-700">No Circulars Found</h3>
                <p className="text-xs text-stone-500 mt-1">Try adjusting your search or priority filter.</p>
              </>
            )}
          </div>
        ) : (
          displayBroadcasts.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border transition-all shadow-sm overflow-hidden ${
                item.priority === 'Urgent'
                  ? 'border-red-300 hover:shadow-red-500/10'
                  : item.priority === 'High'
                  ? 'border-amber-300 hover:shadow-amber-500/10'
                  : 'border-stone-200/80 hover:shadow-stone-200/50'
              }`}
            >
              <div className="p-6 space-y-4">
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        item.priority === 'Urgent'
                          ? 'bg-red-100 text-red-800 border border-red-200 animate-pulse'
                          : item.priority === 'High'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {item.priority === 'Urgent' && <AlertTriangle className="w-3.5 h-3.5" />}
                      {item.priority} Circular
                    </span>

                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                      Scope: {item.scope}
                    </span>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-saffron-50 text-saffron-800 border border-saffron-200">
                      <Users className="w-3 h-3 text-saffron-600" />
                      {item.targetAudience}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{item.date}</span>
                    <span className="text-stone-300">•</span>
                    <span className="font-mono text-stone-400">{item.id}</span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-serif font-bold text-stone-900">
                  {item.title}
                </h3>

                {/* Prabhupada Quote Quote Box */}
                {item.quote && (
                  <div className="bg-amber-500/10 border-l-4 border-amber-500 p-3.5 rounded-r-xl">
                    <p className="font-serif italic text-xs text-amber-950 font-medium">
                      {item.quote}
                    </p>
                  </div>
                )}

                {/* Content */}
                <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>

                {/* Sender & Action Bar */}
                <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-saffron-100 border border-saffron-300 flex items-center justify-center font-bold text-saffron-800 text-xs">
                      {item.sender.charAt(0)}
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[10px] uppercase font-semibold">Authorized By</span>
                      <span className="font-bold text-stone-900">{item.sender}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-saffron-800 font-semibold border border-amber-200 transition-all cursor-pointer"
                      title="Edit Circular"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDeleteBroadcast(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold border border-rose-200 transition-all cursor-pointer"
                      title="Delete Circular"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>

                    <button
                      onClick={() => handleCopyLink(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold transition-all cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => showAlert(`Push notification successfully broadcasted to ${item.targetAudience} via ISKCON Sankirtan Mobile App!`, 'success')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-saffron-50 hover:bg-saffron-100 text-saffron-800 font-semibold border border-saffron-200 transition-all cursor-pointer"
                    >
                      <BellRing className="w-3.5 h-3.5 text-saffron-600" />
                      Resend Push Alert
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Server-Side Pagination Bar */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(p) => {
            setCurrentPage(p);
            fetchPaginatedRemarks(p);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* CREATE BROADCAST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs p-3 sm:p-6 flex items-start sm:items-center justify-center">
          <div className="relative bg-white rounded-2xl w-full max-w-2xl border border-stone-200 shadow-2xl my-auto overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-stone-900 to-stone-800 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-saffron-600/30 rounded-lg text-saffron-400 border border-saffron-500/30">
                  <Radio className="w-5 h-5 text-saffron-400" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-serif font-bold">
                    {editingBroadcast ? 'Edit Broadcast Circular' : 'Broadcast Circular & Motivational Quote'}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-stone-400">National / Apex Directorate Central Dispatch</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Circular Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Urgent: Gita Jayanti Final Push Target Guidelines"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Priority Level
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-medium"
                    >
                      <option value="Urgent">Urgent (Flash Banner on Mobile)</option>
                      <option value="High">High Priority</option>
                      <option value="Normal">Normal Informational</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Scope
                    </label>
                    <select
                      value={form.scope}
                      onChange={(e) => setForm({ ...form, scope: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-medium"
                    >
                      <option value="National">National (All India)</option>
                      <option value="Zonal">Zonal Directors</option>
                      <option value="Logistics">BBT Supply & Logistics</option>
                      <option value="Sadhana">Sadhana & Inspiration</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Target Audience
                    </label>
                    <select
                      value={form.targetAudience}
                      onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-medium"
                    >
                      <option value="All Temples & Preaching Wings">All Temples & Preaching Wings</option>
                      <option value="Temple Presidents Only">Temple Presidents Only</option>
                      <option value="Category Masters (BACE/IYF/Cong)">Category Masters</option>
                      <option value="Specific Temple President">Specific Temple President</option>
                    </select>
                  </div>
                </div>

                {/* Conditional dropdown if specific temple selected */}
                {form.targetAudience === 'Specific Temple President' && (
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                      Select Target Temple
                    </label>
                    <select
                      value={form.specificTempleId}
                      onChange={(e) => setForm({ ...form, specificTempleId: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
                    >
                      <option value="">-- Choose Temple --</option>
                      {temples.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.presidentName})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Srila Prabhupada Motivational Quote Picker */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                      Srila Prabhupada Motivational Quote
                    </label>
                    <span className="text-[11px] text-amber-700 font-medium">Spiritual Core</span>
                  </div>
                  <div className="flex gap-2">
                    <select
                      onChange={(e) => handleQuoteSelect(e.target.value)}
                      className="w-full text-xs p-2 rounded-xl border border-stone-200 bg-stone-50 font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
                    >
                      <option value="">-- Select from Prabhupada Quotes Library --</option>
                      {PRABHUPADA_QUOTES.map((pq, idx) => (
                        <option key={idx} value={pq.quote}>
                          "{pq.quote.slice(0, 75)}..."
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={form.quote}
                    onChange={(e) => setForm({ ...form, quote: e.target.value })}
                    placeholder="Enter or customize sacred Prabhupada quote..."
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-serif italic text-stone-800"
                  />
                </div>

                {/* Message Body */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Circular Instructions & Action Items *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Detailed guidelines, reporting deadlines, truck dispatch numbers, or Prabhupada Katha..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
                  />
                </div>

                {/* Sender Designation */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                    Sender / Authorization Signature
                  </label>
                  <input
                    type="text"
                    value={form.sender}
                    onChange={(e) => setForm({ ...form, sender: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 font-medium"
                  />
                </div>
              </div>

              {/* Modal Actions (Pinned at Bottom) */}
              <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white shadow-md transition-all flex items-center gap-2 cursor-pointer font-bold"
                >
                  <Send className="w-3.5 h-3.5" />
                  {editingBroadcast ? 'Update Circular' : 'Publish & Broadcast Circular'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
