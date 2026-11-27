import React, { useState, useEffect, useCallback } from 'react';
import {
  Send,
  Plus,
  Radio,
  Quote,
  Clock,
  CheckCircle2,
  Users,
  Layers,
  X,
  Sparkles,
  Edit3,
  Trash2,
  Search,
  RefreshCw,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import api from '../../api';

export default function TempleRemarks() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [remarks, setRemarks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRemark, setEditingRemark] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    targetAudience: 'All Categories & Centers',
    priority: 'Normal',
    message: '',
    quote: '"Our printing of books is our life. Go on printing and distributing as much as possible." — Srila Prabhupada'
  });

  // Fetch Preaching Wings for dropdown
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await api.get('/categories', { params: { limit: 'all' } });
        setCategories(res.data?.data?.categories || []);
      } catch (e) {}
    };
    loadCategories();
  }, []);

  // Fetch paginated remarks
  const fetchPaginatedRemarks = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/remarks', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined
        }
      });

      const data = res.data?.data || {};
      const allItems = data.remarks || [];
      const pagination = data.pagination || {};

      setRemarks(allItems);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? allItems.length);
    } catch (err) {
      console.error('Failed to load guidance remarks:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchPaginatedRemarks(currentPage, searchTerm);
  }, [currentPage]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    setCurrentPage(1);
    fetchPaginatedRemarks(1, val);
  };

  const handleOpenAdd = () => {
    setEditingRemark(null);
    setFormData({
      title: '',
      targetAudience: 'All Categories & Centers',
      priority: 'Normal',
      message: '',
      quote: '"Our printing of books is our life. Go on printing and distributing as much as possible." — Srila Prabhupada'
    });
    setSubmitError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingRemark(item);
    setFormData({
      title: item.title || '',
      targetAudience: item.targetAudience || 'All Preaching Wings & Centers',
      priority: item.priority || 'Normal',
      message: item.message || item.content || '',
      quote: item.quote || ''
    });
    setSubmitError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const sender = currentUser?.spiritualName || currentUser?.materialName || 'Temple Super Master Admin';
      const tId = currentUser?.templeId?._id || currentUser?.templeId;
      const matchedCat = categories.find((c) => c.name === formData.targetAudience);

      const payload = {
        level: 'TEMPLE_TO_CATEGORY',
        fromRole: `Temple Super Master Admin (${sender})`,
        sender: sender,
        senderName: sender,
        templeId: tId,
        categoryId: matchedCat ? (matchedCat._id || matchedCat.id) : undefined,
        targetAudience: formData.targetAudience,
        priority: formData.priority,
        title: formData.title.trim(),
        message: formData.message.trim(),
        content: formData.message.trim(),
        quote: formData.quote?.trim(),
        sutraQuote: formData.quote?.trim()
      };

      if (editingRemark) {
        await api.put(`/remarks/${editingRemark._id || editingRemark.id}`, payload);
        showAlert('Guidance instruction updated successfully.', 'success');
      } else {
        await api.post('/remarks', payload);
        showAlert('Guidance instruction published to preaching wings successfully.', 'success');
      }

      setModalOpen(false);
      await fetchPaginatedRemarks(currentPage);
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Failed to publish guidance remark.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRemark = async (item) => {
    const confirmed = await showConfirm({
      title: 'Delete Instruction?',
      message: `Are you sure you want to delete instruction "${item.title}"?`,
      confirmText: 'Yes, Delete',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/remarks/${item._id || item.id}`);
        showAlert('Instruction deleted successfully.', 'success');
        await fetchPaginatedRemarks(currentPage);
      } catch (err) {
        showAlert(err.response?.data?.message || err.message || 'Failed to delete instruction.', 'error');
      }
    }
  };

  return (
    <div className="space-y-8 pb-12 text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Send className="w-3.5 h-3.5 text-saffron-600" />
            2.1.4 Guidance & Instruction System
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Temple Guidance & Remark Feed
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Broadcast spiritual encouragement, stock reminders, or operational instructions to specific categories (BACE, IYF) or temple-wide.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs shadow-md hover:from-saffron-700 hover:to-amber-700 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Instruction</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search guidance remarks..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => fetchPaginatedRemarks(currentPage)}
            className="p-2 rounded-xl border border-amber-200 text-slate-600 hover:bg-amber-50 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <span>
            Total Entries: <strong className="text-saffron-900 font-mono">{totalItems}</strong>
          </span>
        </div>
      </div>

      {/* Remarks Feed List */}
      <div className="space-y-4">
        {loading && remarks.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-stone-200">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
            <span>Loading instructions from database...</span>
          </div>
        ) : remarks.length === 0 ? (
          <div className="py-12 text-center text-slate-400 bg-white rounded-2xl border border-stone-200">
            <Send className="w-10 h-10 mx-auto mb-2 text-stone-300" />
            <p>No guidance remarks found in database.</p>
          </div>
        ) : (
          remarks.map((item) => (
            <div
              key={item._id || item.id}
              className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs space-y-3 hover:border-amber-300 transition-all text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 uppercase font-mono">
                    To: {item.targetAudience || 'All Preaching Wings'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                      item.priority === 'Urgent'
                        ? 'bg-rose-100 text-rose-800'
                        : item.priority === 'Important'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.priority || 'Normal'}
                  </span>
                  <span className="text-xs text-stone-400">•</span>
                  <span className="text-xs text-stone-500 font-medium">{item.fromRole || item.sender}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-400 font-mono flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />{' '}
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Active'}
                  </span>
                  {/* Action Buttons */}
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="p-1 rounded-lg text-saffron-700 hover:bg-amber-50 border border-amber-200 cursor-pointer"
                    title="Edit Instruction"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteRemark(item)}
                    className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 border border-rose-200 cursor-pointer"
                    title="Delete Instruction"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-cinzel font-bold text-stone-900">
                {item.title}
              </h3>

              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                {item.message || item.content}
              </p>

              {item.quote && (
                <div className="flex items-start gap-2 bg-amber-50/70 p-3 rounded-xl border border-amber-200/60">
                  <Quote className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-xs font-serif italic text-amber-950">
                    {item.quote}
                  </p>
                </div>
              )}
            </div>
          ))
        )}

        {/* Server-Side Pagination Bar */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(p) => setCurrentPage(p)}
          isLoading={loading}
        />
      </div>

      {/* ================= PUBLISH / EDIT MODAL ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden text-left"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2">
                  <Send className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    {editingRemark ? 'Edit Guidance Circular' : 'Publish Temple Guidance Circular'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 space-y-4 overflow-y-auto flex-1 custom-modal-scroll">
                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Failed to publish</strong>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  {/* Title */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Circular / Instruction Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. Marathon Stock Distribution & Final Push"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 font-medium"
                    />
                  </div>

                  {/* Target Audience & Priority */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Target Category</label>
                      <select
                        value={formData.targetAudience}
                        onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white"
                      >
                        <option value="All Categories & Centers">All Categories & Centers</option>
                        {categories.map((c) => (
                          <option key={c._id || c.id} value={c.name}>
                            {c.name} ({c.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Urgency / Priority</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Important">Important</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {/* Message Content */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Instruction Message / Text *</label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Enter detailed instructions, operational guidelines, or words of spiritual praise..."
                      className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-900 font-medium leading-relaxed"
                    />
                  </div>

                  {/* Srila Prabhupada Quote */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Sacred Srila Prabhupada Quote</label>
                    <textarea
                      rows={2}
                      value={formData.quote}
                      onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-serif italic"
                    />
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md hover:from-saffron-700 hover:to-amber-700 flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Publishing...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{editingRemark ? 'Save Changes' : 'Publish Circular'}</span>
                      </>
                    )}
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
