import React, { useState, useEffect, useCallback } from 'react';
import {
  Send,
  Plus,
  Clock,
  Sparkles,
  Quote,
  Users,
  CheckCircle2,
  X,
  Search,
  Edit3,
  Trash2,
  Loader2,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import api from '../../api';

export default function CenterRemarks() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [remarks, setRemarks] = useState([]);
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
    content: '',
    priority: 'Normal',
    sutraQuote: '"Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force."'
  });

  const fetchRemarks = useCallback(async (page = 1, search = searchTerm) => {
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
      const items = data.remarks || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setRemarks(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load center remarks:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchRemarks(currentPage, searchTerm);
  }, [currentPage, searchTerm, fetchRemarks]);

  const handleOpenAddModal = () => {
    setEditingRemark(null);
    setSubmitError('');
    setFormData({
      title: '',
      content: '',
      priority: 'Normal',
      sutraQuote: '"Books are the basis, Preaching is the essence, Utility is the principle, Purity is the force."'
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (rem) => {
    setEditingRemark(rem);
    setSubmitError('');
    setFormData({
      title: rem.title || '',
      content: rem.content || rem.message || '',
      priority: rem.priority || 'Normal',
      sutraQuote: rem.sutraQuote || rem.quote || ''
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!formData.title?.trim()) {
      setSubmitError('Title is required.');
      return;
    }
    if (!formData.content?.trim()) {
      setSubmitError('Guidance message is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      const senderTitle =
        currentUser?.spiritualName || currentUser?.materialName || 'Center Incharge';

      const payload = {
        title: formData.title.trim(),
        content: formData.content.trim(),
        message: formData.content.trim(),
        priority: formData.priority,
        level: 'CENTER_TO_DEVOTEES',
        targetAudience: 'Frontline Devotees',
        templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined,
        categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
        centerId: currentUser?.centerId?._id || currentUser?.centerId || undefined,
        senderRole: 'Center Incharge',
        senderName: senderTitle,
        sender: senderTitle,
        sutraQuote: formData.sutraQuote.trim(),
        quote: formData.sutraQuote.trim()
      };

      if (editingRemark) {
        await api.put(`/remarks/${editingRemark._id || editingRemark.id}`, payload);
        showAlert('Guidance sutra updated successfully!', 'success');
      } else {
        await api.post('/remarks', payload);
        showAlert('Daily Sankirtan Sutra broadcasted to devotees successfully!', 'success');
      }

      setModalOpen(false);
      fetchRemarks(currentPage, searchTerm);
    } catch (err) {
      console.error('Failed to save remark:', err);
      setSubmitError(err.response?.data?.message || 'Could not post remark.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (rem) => {
    const isConfirmed = await showConfirm({
      title: 'Delete Guidance Remark?',
      message: `Are you sure you want to delete "${rem.title}"?`,
      type: 'danger',
      confirmText: 'Yes, Delete'
    });
    if (!isConfirmed) return;

    try {
      await api.delete(`/remarks/${rem._id || rem.id}`);
      showAlert('Remark removed successfully.', 'success');
      fetchRemarks(currentPage, searchTerm);
    } catch (err) {
      console.error('Delete failed:', err);
      showAlert(err.response?.data?.message || 'Could not delete remark.', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <Send className="w-3.5 h-3.5 text-saffron-600" />
            2.3.5 Daily Inspiration & Devotee Encouragement
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Daily Sankirtan Sutras & Guidance
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Inspire frontline devotees with Prabhupada quotes, distribute day-wise spot allocations, and address field challenges.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs shadow-md hover:from-saffron-700 hover:to-amber-700 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          + Post Daily Sutra
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-saffron-700" />
            Sutras & Center Guidance ({totalItems})
          </h2>
          <p className="text-xs text-stone-500">
            Real-time guidance broadcasted to frontline devotees with 10 remarks per page.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search sutras..."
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

      {/* Remarks Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-stone-500 border border-amber-200/80">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
            Loading sutras from live database...
          </div>
        ) : remarks.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-stone-500 border border-amber-200/80">
            <MessageSquare className="w-8 h-8 text-stone-300 mx-auto mb-2" />
            No sutras or remarks found.
          </div>
        ) : (
          remarks.map((item) => (
            <div
              key={item._id || item.id}
              className="bg-white rounded-2xl p-6 border border-amber-200/80 shadow-xs space-y-3 hover:border-amber-300 transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 uppercase font-mono">
                    {item.level === 'CENTER_TO_DEVOTEES' ? 'To Devotee Squad' : `Level: ${item.level}`}
                  </span>
                  {item.priority === 'High' && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800">
                      High Priority
                    </span>
                  )}
                  <span className="text-[11px] text-stone-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAt || Date.now()).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEditModal(item)}
                    className="p-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                    title="Edit Sutra"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                    title="Delete Sutra"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-serif font-bold text-base text-stone-900">{item.title}</h3>
                <p className="text-xs text-stone-700 mt-1 leading-relaxed whitespace-pre-wrap">
                  {item.content || item.message}
                </p>
              </div>

              {(item.sutraQuote || item.quote) && (
                <div className="p-3 rounded-xl bg-amber-50/60 border-l-4 border-saffron-500 text-xs italic text-amber-950 font-serif">
                  {item.sutraQuote || item.quote}
                </div>
              )}

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                <span>By: {item.senderName || item.senderRole || 'Center Incharge'}</span>
                <span className="font-mono text-[10px] text-stone-400">{item.level || 'CENTER_TO_DEVOTEES'}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      <div className="bg-white rounded-2xl border border-amber-200/80 overflow-hidden shadow-xs">
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          isLoading={loading}
          onPageChange={(p) => setCurrentPage(p)}
        />
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-amber-300"
            >
              <div className="flex items-center justify-between pb-4 border-b border-amber-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-900 border border-amber-200">
                    <Send className="w-5 h-5 text-saffron-700" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-stone-900">
                      {editingRemark ? 'Edit Daily Sutra' : 'Post Daily Sankirtan Sutra'}
                    </h3>
                    <p className="text-xs text-stone-500">Delivered directly to devotee dashboards.</p>
                  </div>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitError && (
                <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Sutra Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Conquer Weakness of Heart — Chapter 2 Focus"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High (Urgent Field Announcement)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Guidance Message *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter instructions, sankirtan guidance, or spot advice..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Inspirational Sutra Quote
                  </label>
                  <input
                    type="text"
                    value={formData.sutraQuote}
                    onChange={(e) => setFormData({ ...formData, sutraQuote: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs italic font-serif focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingRemark ? 'Update Sutra' : 'Broadcast to Devotees'}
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
