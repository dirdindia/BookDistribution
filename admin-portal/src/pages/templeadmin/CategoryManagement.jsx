import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Layers,
  Plus,
  Search,
  Building2,
  Users,
  KeyRound,
  Copy,
  Check,
  Edit3,
  Trash2,
  X,
  Sparkles,
  Phone,
  Mail,
  BookOpen,
  AlertCircle,
  Loader2,
  RefreshCw,
  ExternalLink,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function CategoryManagement() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  // State
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Temple options for Super Admin creation
  const [templeOptions, setTempleOptions] = useState([]);
  const [isSearchingTemples, setIsSearchingTemples] = useState(false);

  const handleTempleSearch = useCallback(async (query = '') => {
    if (currentUser?.level === 1) return;
    setIsSearchingTemples(true);
    try {
      const res = await api.get('/temples', {
        params: { limit: 50, search: query.trim() || undefined },
        skipLoader: true
      });
      const list = res.data?.data?.temples || [];
      setTempleOptions(
        list.map((t) => ({
          value: t._id || t.id,
          label: t.name,
          subtext: `${t.locationName || t.locationId?.name || 'Zone'} • ${t.presidentName || 'Admin'}`,
          badge: t.shortCode
        }))
      );
    } catch (e) {
      console.error('Temple search error:', e);
    } finally {
      setIsSearchingTemples(false);
    }
  }, [currentUser?.level]);

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    coordinatorName: '',
    coordinatorSpiritualName: '',
    coordinatorPhone: '',
    coordinatorEmail: '',
    adminUsername: '',
    adminPassword: '',
    status: 'Active'
  });

  // Fetch paginated categories from Backend API
  const fetchPaginatedCategories = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/categories', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          templeId: currentUser?.templeId || undefined
        }
      });

      const data = res.data?.data || {};
      const items = data.categories || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setCategories(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchPaginatedCategories(currentPage, searchTerm);
  }, [currentPage]);

  // Debounced Search Trigger
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    setCurrentPage(1);
    fetchPaginatedCategories(1, val);
  };

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    const myTempleId = currentUser?.templeId?._id || currentUser?.templeId || '';
    setFormData({
      templeId: myTempleId,
      name: '',
      code: '',
      coordinatorName: '',
      coordinatorSpiritualName: '',
      coordinatorPhone: '',
      coordinatorEmail: '',
      adminUsername: '',
      adminPassword: 'category@108',
      status: 'Active'
    });
    setSubmitError('');
    setModalOpen(true);
    if (currentUser?.level === 0) {
      handleTempleSearch('');
    }
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    const code = cat.code || '';
    const defUser = cat.adminUsername || cat.adminCredentials?.username || `cat.${code.toLowerCase()}`;
    setFormData({
      name: cat.name || '',
      code: cat.code || '',
      coordinatorName: cat.coordinatorName || '',
      coordinatorSpiritualName: cat.coordinatorSpiritualName || '',
      coordinatorPhone: cat.coordinatorPhone || '',
      coordinatorEmail: cat.coordinatorEmail || '',
      adminUsername: defUser,
      adminPassword: '',
      status: cat.status || 'Active'
    });
    setSubmitError('');
    setModalOpen(true);
  };

  const handleNameChange = (val) => {
    if (editingCategory) {
      setFormData(prev => ({ ...prev, name: val }));
      return;
    }
    const code = val.replace(/[^a-zA-Z]/g, '').slice(0, 5).toUpperCase();
    const user = 'cat.' + val.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
    setFormData(prev => ({
      ...prev,
      name: val,
      code: prev.code || code,
      adminUsername: prev.adminUsername || user
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.coordinatorName) return;

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const tId = currentUser?.level === 1
        ? (currentUser?.templeId?._id || currentUser?.templeId)
        : (formData.templeId || currentUser?.templeId?._id || currentUser?.templeId);

      if (!tId) {
        setSubmitError('Please select a parent temple for this category.');
        setIsSubmitting(false);
        return;
      }

      if (editingCategory) {
        const payload = {
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          coordinatorName: formData.coordinatorName.trim(),
          coordinatorSpiritualName: formData.coordinatorSpiritualName?.trim() || '',
          coordinatorPhone: formData.coordinatorPhone.trim(),
          coordinatorEmail: formData.coordinatorEmail.trim(),
          status: formData.status
        };

        if (formData.adminPassword && formData.adminPassword.trim()) {
          payload.adminPassword = formData.adminPassword.trim();
        }

        await api.put(`/categories/${editingCategory._id || editingCategory.id}`, payload);
        setModalOpen(false);
        showAlert({
          title: 'Category Updated',
          message: `Category "${formData.name}" has been updated in database successfully.`,
          type: 'success'
        });
      } else {
        const payload = {
          templeId: tId,
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          coordinatorName: formData.coordinatorName.trim(),
          coordinatorSpiritualName: formData.coordinatorSpiritualName?.trim() || '',
          coordinatorPhone: formData.coordinatorPhone.trim(),
          coordinatorEmail: formData.coordinatorEmail.trim(),
          adminUsername: formData.adminUsername.trim(),
          adminPassword: formData.adminPassword.trim() || 'category@108',
          status: formData.status || 'Active'
        };

        const res = await api.post('/categories', payload);
        const createdCat = res.data?.data?.category || {};
        const creds = res.data?.data?.adminCredentials || {};

        setModalOpen(false);

        // Open Credentials Modal
        setCredentialsModal({
          ...createdCat,
          adminUsername: creds.username || payload.adminUsername,
          generatedPassword: creds.password || payload.adminPassword,
          coordinatorEmail: creds.email || payload.coordinatorEmail,
          inviteUrl: `${window.location.origin}/login?username=${creds.username || payload.adminUsername}`
        });
      }

      await fetchPaginatedCategories(currentPage);
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Failed to save Category.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    const confirmed = await showConfirm({
      title: 'Delete Category?',
      message: `Are you sure you want to permanently delete "${cat.name}" (${cat.code})? This will also remove the Level 2 Category Admin login account.`,
      confirmText: 'Yes, Delete Category',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/categories/${cat._id || cat.id}`);
        showAlert(`Category "${cat.name}" has been deleted successfully.`, 'success');
        await fetchPaginatedCategories(currentPage);
      } catch (err) {
        showAlert(err.response?.data?.message || err.message || 'Failed to delete category.', 'error');
      }
    }
  };

  const copySingleValue = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const copyInviteToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-8 text-left pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Module 2.1 • Categories
            </span>
            <span className="text-xs text-slate-500 font-medium">Level 2 Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Category Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Configure preaching categories, generate Level 2 Category Master accounts, and supervise center quotas.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-2.5 text-xs font-semibold text-stone-700">
            <span className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
              <MapPin className="w-3.5 h-3.5 text-saffron-600" />
              Zone: <strong className="text-stone-900">{currentUser?.zoneName || currentUser?.location || 'Zone'}</strong>
            </span>
            <span className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
              <Building2 className="w-3.5 h-3.5 text-amber-700" />
              Temple: <strong className="text-stone-900">{currentUser?.templeName || currentUser?.temple || 'Temple'}</strong>
            </span>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Category</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search category name, code, or coordinator..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 w-full sm:w-auto justify-between sm:justify-end">
          <button
            onClick={() => fetchPaginatedCategories(currentPage)}
            className="p-2 rounded-xl border border-amber-200 text-slate-600 hover:bg-amber-50 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Refresh list from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="font-medium">Refresh</span>
          </button>
          <span>
            Total Categories: <strong className="text-saffron-900 font-mono">{totalItems}</strong>
          </span>
        </div>
      </div>

      {/* Main List Table */}
      <div className="bg-white rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-amber-50/80 to-amber-100/50 border-b border-amber-200 text-saffron-950 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 font-cinzel">Category / Code</th>
                <th className="py-3.5 px-4">Coordinator Details</th>
                <th className="py-3.5 px-4 text-center">Centers & Devotees</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {loading && categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                    <span>Loading Categories from database...</span>
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Layers className="w-10 h-10 mx-auto mb-2 text-amber-300" />
                    <p className="font-medium">No Categories found matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const isActive = cat.status === 'Active';

                  return (
                    <tr key={cat._id || cat.id} className="hover:bg-amber-50/50 transition-colors">
                      {/* Name & Code */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 font-cinzel text-sm">
                          {cat.name}
                        </div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-saffron-100 text-saffron-900 font-mono text-[10px] font-bold border border-saffron-200">
                          {cat.code}
                        </span>
                      </td>

                      {/* Coordinator */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {cat.coordinatorSpiritualName ? `${cat.coordinatorSpiritualName} (${cat.coordinatorName})` : cat.coordinatorName}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{cat.coordinatorPhone}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 font-mono">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{cat.coordinatorEmail}</span>
                        </div>
                      </td>

                      {/* Centers & Devotees */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-slate-800">{cat.centerCount ?? 0} Centers</span>
                        <span className="text-[10px] text-slate-500 block font-mono">
                          {cat.devoteeCount ?? 0} Devotees
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit Action */}
                          <button
                            onClick={() => handleOpenEditModal(cat)}
                            className="p-1.5 rounded-xl text-saffron-700 hover:text-saffron-900 hover:bg-amber-100 border border-amber-300 transition-colors cursor-pointer"
                            title="Edit Category Details & Quota"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {/* Credentials Action */}
                          <button
                            onClick={() => {
                              const code = cat.code || '';
                              const finalUser = cat.adminUsername || cat.adminCredentials?.username || `cat.${code.toLowerCase()}`;
                              const finalPass = cat.adminCredentials?.password || 'category@108';
                              setCredentialsModal({
                                ...cat,
                                adminUsername: finalUser,
                                coordinatorEmail: cat.coordinatorEmail,
                                generatedPassword: finalPass,
                                inviteUrl: `${window.location.origin}/login?username=${finalUser}`
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-saffron-800 transition-all flex items-center gap-1 cursor-pointer"
                            title="View Category Admin Credentials"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-saffron-700" />
                            <span>Credentials</span>
                          </button>

                          {/* Delete Action */}
                          <button
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Category"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Side Pagination Bar */}
        <Pagination
          page={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={10}
          onPageChange={(newPage) => setCurrentPage(newPage)}
          isLoading={loading}
        />
      </div>

      {/* ================= ADD / EDIT MODAL ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Fixed Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-saffron-500/10 rounded-xl text-saffron-600 border border-saffron-500/20">
                    <Layers className="w-5 h-5 text-saffron-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                      {editingCategory ? 'Edit Category' : 'Onboard New Category'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Level 2 Category Setup in Central MongoDB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 sm:p-7 space-y-4 overflow-y-auto flex-1 custom-modal-scroll">
                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Operation Failed</strong>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  {/* Parent Temple (Auto-Locked for Level 1, Searchable for Level 0) */}
                  {currentUser?.level === 1 ? (
                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Parent Temple (Auto-Locked)
                      </label>
                      <div className="flex items-center justify-between text-xs font-bold text-saffron-900">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-saffron-600" />
                          <span>{currentUser?.temple || currentUser?.templeName || 'Your Assigned Temple'}</span>
                        </div>
                        <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2.5 py-0.5 rounded-full font-mono font-bold">
                          Level 1 Locked
                        </span>
                      </div>
                    </div>
                  ) : (
                    <SearchableSelect
                      label="Parent Temple"
                      required
                      value={formData.templeId}
                      onChange={(val) => setFormData(prev => ({ ...prev, templeId: val }))}
                      options={templeOptions}
                      onSearch={handleTempleSearch}
                      isLoading={isSearchingTemples}
                      placeholder="Select ISKCON Temple"
                      searchPlaceholder="Search temple name or short code..."
                    />
                  )}

                  {/* Name & Short Code */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Category Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="e.g. BACE (Youth & Student Hostels)"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Short Code *</label>
                      <input
                        type="text"
                        required
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                        placeholder="e.g. BACE"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono uppercase bg-white"
                      />
                    </div>
                  </div>

                  {/* Coordinator Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Coordinator Legal / Material Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.coordinatorName}
                        onChange={(e) => setFormData({ ...formData, coordinatorName: e.target.value })}
                        placeholder="e.g. Ramesh Kulkarni"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Coordinator Spiritual Name (Optional)</label>
                      <input
                        type="text"
                        value={formData.coordinatorSpiritualName}
                        onChange={(e) => setFormData({ ...formData, coordinatorSpiritualName: e.target.value })}
                        placeholder="e.g. HG Sundar Gopal Das"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-medium bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Coordinator Phone *</label>
                      <input
                        type="tel"
                        required
                        value={formData.coordinatorPhone}
                        onChange={(e) => setFormData({ ...formData, coordinatorPhone: e.target.value })}
                        placeholder="+91 98102 33445"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono bg-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Coordinator Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.coordinatorEmail}
                        onChange={(e) => setFormData({ ...formData, coordinatorEmail: e.target.value })}
                        placeholder="bace.delhi@iskcon.org"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono bg-white"
                      />
                    </div>
                  </div>

                  {/* Level 2 Category Master Admin Credentials */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-saffron-900 font-bold">
                        <KeyRound className="w-4 h-4 text-saffron-700" />
                        <span>
                          {editingCategory ? 'Level 2 Admin Password & Access' : 'Level 2 Category Master Admin Account'}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-saffron-800 bg-amber-100 px-2 py-0.5 rounded font-bold">
                        Default: category@108
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">Admin Username</label>
                        <input
                          type="text"
                          required
                          disabled={Boolean(editingCategory)}
                          value={formData.adminUsername}
                          onChange={(e) => setFormData({ ...formData, adminUsername: e.target.value })}
                          className={`w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono ${
                            editingCategory ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">
                          {editingCategory ? 'Reset Password (Leave blank to keep current)' : 'Master Admin Password *'}
                        </label>
                        <input
                          type="text"
                          required={!editingCategory}
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          placeholder={editingCategory ? 'Enter new password to reset' : 'e.g. category@108'}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fixed Footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md shadow-saffron-600/30 hover:from-saffron-700 hover:to-amber-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Wing...</span>
                      </>
                    ) : editingCategory ? (
                      <>
                        <Edit3 className="w-4 h-4" />
                        <span>Save Wing Changes</span>
                      </>
                    ) : (
                      <>
                        <Layers className="w-4 h-4" />
                        <span>Create Wing & Generate Credentials</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= VIEW CREDENTIALS & INVITE MODAL ================= */}
      <AnimatePresence>
        {credentialsModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    Category Master Admin Credentials
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCredentialsModal(null)}
                  className="p-1.5 rounded-xl hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-7 space-y-4 overflow-y-auto flex-1 custom-modal-scroll text-left">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <div>
                    <strong className="block font-bold">Category & Level 2 Master Admin Created</strong>
                    <span className="text-[11px] text-emerald-800">Coordinator can log in directly at the Sankirtan Portal.</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Preaching Wing:</span>
                    <strong className="text-sm font-cinzel text-slate-900 block">{credentialsModal.name}</strong>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono text-[10px] font-bold inline-block mt-0.5">
                      Code: {credentialsModal.code}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-amber-200/60">
                    <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Username:</span>
                        <button
                          type="button"
                          onClick={() => copySingleValue(credentialsModal.adminUsername, 'username')}
                          className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          {copiedField === 'username' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedField === 'username' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <strong className="font-mono text-slate-900 block truncate">
                        {credentialsModal.adminUsername}
                      </strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Password:</span>
                        <button
                          type="button"
                          onClick={() => copySingleValue(credentialsModal.generatedPassword || 'category@108', 'password')}
                          className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          {copiedField === 'password' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedField === 'password' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <strong className="font-mono text-saffron-800 block truncate">
                        {credentialsModal.generatedPassword || 'category@108'}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">Coordinator Email:</span>
                      <button
                        type="button"
                        onClick={() => copySingleValue(credentialsModal.coordinatorEmail, 'email')}
                        className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        {copiedField === 'email' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <span className="font-mono text-slate-800 text-[11px] block truncate">
                      {credentialsModal.coordinatorEmail}
                    </span>
                  </div>
                </div>

                {/* Direct Login Link */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-slate-500 font-mono block">
                    Direct Login / Invite URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={credentialsModal.inviteUrl || `${window.location.origin}/login`}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => copyInviteToClipboard(credentialsModal.inviteUrl || `${window.location.origin}/login`)}
                      className="px-4 py-2 bg-saffron-600 text-white rounded-xl text-xs font-bold hover:bg-saffron-700 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setCredentialsModal(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
