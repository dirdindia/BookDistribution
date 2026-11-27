import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Building2,
  Layers,
  Plus,
  Search,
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
  MapPin,
  AlertCircle,
  Loader2,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function CenterManagement() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  // State
  const [centers, setCenters] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [copiedField, setCopiedField] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    shortCode: '',
    categoryId: '',
    address: '',
    inchargeName: '',
    inchargeSpiritualName: '',
    inchargePhone: '',
    inchargeEmail: '',
    mentorName: 'HG Sundar Gopal Das',
    adminUsername: '',
    adminPassword: '',
    status: 'Active'
  });

  // Fetch available categories for dropdown
  const [isSearchingCategories, setIsSearchingCategories] = useState(false);

  const handleCategorySearch = useCallback(async (query = '') => {
    if (currentUser?.level === 2) return;
    setIsSearchingCategories(true);
    try {
      const res = await api.get('/categories', {
        params: {
          limit: 50,
          search: query.trim() || undefined,
          templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
        },
        skipLoader: true
      });
      const list = res.data?.data?.categories || [];
      setCategories(list);
    } catch (e) {
      console.error('Failed to search categories:', e);
    } finally {
      setIsSearchingCategories(false);
    }
  }, [currentUser?.level, currentUser?.templeId]);

  const categoryOptions = useMemo(() => {
    return categories.map((cat) => ({
      value: cat._id || cat.id,
      label: cat.name,
      subtext: `Coordinator: ${cat.coordinatorName || 'Admin'}`,
      badge: cat.code
    }));
  }, [categories]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories?limit=all', { skipLoader: true });
        const list = res.data?.data?.categories || [];
        setCategories(list);
        if (list.length > 0 && !formData.categoryId) {
          setFormData((prev) => ({ ...prev, categoryId: list[0]._id || list[0].id }));
        }
      } catch (err) {
        console.error('Failed to load categories for centers:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch paginated centers from Backend API
  const fetchPaginatedCenters = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/centers', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          categoryId: currentUser?.categoryId || undefined,
          templeId: currentUser?.templeId || undefined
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
      console.error('Failed to load centers:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchPaginatedCenters(currentPage, searchTerm);
  }, [currentPage, searchTerm, fetchPaginatedCenters]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchPaginatedCenters(1, searchTerm);
  };

  const handleOpenAddModal = () => {
    setEditingCenter(null);
    setSubmitError('');
    const defaultCatId = currentUser?.categoryId?._id || currentUser?.categoryId || categories[0]?._id || categories[0]?.id || '';
    setFormData({
      name: '',
      shortCode: '',
      categoryId: defaultCatId,
      address: '',
      inchargeName: '',
      inchargeSpiritualName: '',
      inchargePhone: '',
      inchargeEmail: '',
      mentorName: 'HG Sundar Gopal Das',
      adminUsername: '',
      adminPassword: '',
      status: 'Active'
    });
    setModalOpen(true);
    if (currentUser?.level < 2) {
      handleCategorySearch('');
    }
  };

  const handleOpenEditModal = (ctr) => {
    setEditingCenter(ctr);
    setSubmitError('');
    setFormData({
      name: ctr.name || '',
      shortCode: ctr.shortCode || '',
      categoryId: ctr.categoryId?._id || ctr.categoryId || (categories[0]?._id || ''),
      address: ctr.address || '',
      inchargeName: ctr.inchargeName || '',
      inchargeSpiritualName: ctr.inchargeSpiritualName || '',
      inchargePhone: ctr.inchargePhone || '',
      inchargeEmail: ctr.inchargeEmail || '',
      mentorName: ctr.mentorName || 'HG Sundar Gopal Das',
      adminUsername: ctr.adminUsername || '',
      adminPassword: '',
      status: ctr.status || 'Active'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!formData.name?.trim()) {
      setSubmitError('Center Name is required.');
      return;
    }
    if (!formData.shortCode?.trim()) {
      setSubmitError('Short Code is required (e.g. BACE-IIT).');
      return;
    }
    if (!formData.inchargeName?.trim()) {
      setSubmitError('Incharge Name is required.');
      return;
    }
    if (!formData.inchargeEmail?.trim()) {
      setSubmitError('Incharge Email is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        shortCode: formData.shortCode.trim().toUpperCase(),
        categoryId: currentUser?.level === 2
          ? (currentUser?.categoryId?._id || currentUser?.categoryId)
          : (formData.categoryId || currentUser?.categoryId?._id || currentUser?.categoryId || categories[0]?._id),
        templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined,
        address: formData.address.trim(),
        inchargeName: formData.inchargeName.trim(),
        inchargeSpiritualName: formData.inchargeSpiritualName?.trim() || undefined,
        inchargePhone: formData.inchargePhone.trim(),
        inchargeEmail: formData.inchargeEmail.trim().toLowerCase(),
        mentorName: formData.mentorName?.trim() || 'HG Sundar Gopal Das',
        adminUsername: formData.adminUsername?.trim() || undefined,
        adminPassword: formData.adminPassword?.trim() || undefined,
        status: formData.status
      };

      if (editingCenter) {
        await api.put(`/centers/${editingCenter._id || editingCenter.id}`, payload);
        showAlert('Success', 'Distribution center details updated successfully!');
        setModalOpen(false);
        fetchPaginatedCenters(currentPage, searchTerm);
      } else {
        const res = await api.post('/centers', payload);
        const creds = res.data?.data?.credentials;

        setModalOpen(false);
        fetchPaginatedCenters(1, '');
        setCurrentPage(1);
        setSearchTerm('');

        if (creds) {
          setCredentialsModal(creds);
        } else {
          showAlert('Success', 'Distribution center and Level 3 incharge account created successfully!');
        }
      }
    } catch (err) {
      console.error('Error saving center:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to save distribution center.';
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (ctr) => {
    const confirmed = await showConfirm({
      title: 'Delete Distribution Center',
      message: `Are you sure you want to delete "${ctr.name}" (${ctr.shortCode})? This action will remove the center and revoke incharge portal access.`,
      confirmText: 'Yes, Delete Center',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/centers/${ctr._id || ctr.id}`);
        showAlert({ title: 'Center Deleted', message: `"${ctr.name}" has been permanently removed.`, type: 'success' });
        fetchPaginatedCenters(currentPage, searchTerm);
      } catch (err) {
        console.error('Delete center failed:', err);
        showAlert({ title: 'Delete Failed', message: err.response?.data?.message || 'Could not delete center.', type: 'error' });
      }
    }
  };

  const handleCopy = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12 font-sans">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-saffron-500/20 border border-saffron-500/40 text-saffron-300 text-xs font-bold uppercase tracking-wider font-mono">
                Level 2: Category Operations
              </span>
              <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-full text-xs text-amber-200 border border-white/10 font-medium">
                <MapPin className="w-3 h-3 text-saffron-400" />
                Zone: <strong className="text-white">{currentUser?.zoneName || currentUser?.location || 'Zone'}</strong>
              </span>
              <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-full text-xs text-amber-200 border border-white/10 font-medium">
                <Building2 className="w-3 h-3 text-amber-300" />
                Temple: <strong className="text-white">{currentUser?.templeName || currentUser?.temple || 'Temple'}</strong>
              </span>
              <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-full text-xs text-amber-200 border border-white/10 font-medium">
                <Layers className="w-3 h-3 text-purple-300" />
                Category: <strong className="text-white">{currentUser?.categoryName || 'Category'}</strong>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Distribution Centers & Incharge Management
            </h1>
            <p className="text-amber-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Create and manage local distribution centers, assign dedicated incharge devotees, allocate book quotas, and auto-provision Level 3 login credentials.
            </p>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs shadow-lg shadow-saffron-950/40 border border-amber-400/40 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            + Add New Center
          </button>
        </div>
      </div>

      {/* Search and Table Container */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md overflow-hidden">
        {/* Search Bar & Header */}
        <div className="p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-saffron-700" />
              Registered Distribution Centers ({totalItems})
            </h2>
            <p className="text-xs text-stone-500">
              Live database records with 10 centers per page, search, and instant credentials management.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search center, short code, incharge..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-all cursor-pointer"
            >
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                  fetchPaginatedCenters(1, '');
                }}
                className="p-2 text-stone-500 hover:text-stone-700 rounded-xl hover:bg-stone-100"
                title="Clear Search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-5">Center Details</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Incharge & Mentorship</th>
                <th className="py-3.5 px-4 text-center">Devotees</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    Fetching distribution centers from live database...
                  </td>
                </tr>
              ) : centers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Building2 className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    No centers found matching your query.
                  </td>
                </tr>
              ) : (
                centers.map((ctr) => {
                  return (
                    <tr key={ctr._id || ctr.id} className="hover:bg-amber-50/40 transition-colors">
                      {/* Center Info */}
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-stone-900 text-sm">{ctr.name}</div>
                        <div className="flex items-center gap-2 mt-0.5 text-stone-500 font-mono text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-stone-100 font-bold text-stone-700">
                            {ctr.shortCode}
                          </span>
                          <span className="truncate max-w-[180px]">{ctr.address}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-saffron-100 text-saffron-800 border border-saffron-200">
                          {ctr.categoryId?.name || ctr.categoryName || 'Category'}
                        </span>
                      </td>

                      {/* Incharge */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          {ctr.inchargeSpiritualName ? `${ctr.inchargeSpiritualName} (${ctr.inchargeName})` : ctr.inchargeName}
                        </div>
                        <div className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                          <span>{ctr.inchargePhone}</span>
                          <span>•</span>
                          <span className="truncate max-w-[140px]">{ctr.inchargeEmail}</span>
                        </div>
                      </td>

                      {/* Devotees */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold bg-amber-100/70 text-amber-900 text-xs">
                          {ctr.devoteeCount ?? 0} Devotees
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            ctr.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-stone-100 text-stone-700 border border-stone-300'
                          }`}
                        >
                          {ctr.status || 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(ctr)}
                            className="p-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                            title="Edit Center"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const creds = ctr.inchargeCredentials || {};
                              const finalUser = creds.username || ctr.adminUsername || `ctr.${(ctr.shortCode || 'incharge').toLowerCase()}`;
                              const finalPass = creds.password || 'center@108';
                              setCredentialsModal({
                                centerName: ctr.name,
                                username: finalUser,
                                email: creds.email || ctr.inchargeEmail,
                                password: finalPass,
                                roleTitle: 'Level 3 Center Incharge'
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-saffron-800 transition-all flex items-center gap-1 cursor-pointer"
                            title="View Center Incharge Credentials"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-saffron-700" />
                            <span>Credentials</span>
                          </button>
                          <button
                            onClick={() => handleDelete(ctr)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                            title="Delete Center"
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

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-900 border border-amber-200">
                    <Building2 className="w-5 h-5 text-saffron-700" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-stone-900">
                      {editingCenter ? 'Edit Distribution Center' : 'Add New Distribution Center'}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Auto-provisions Level 3 login credentials and links to the category.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 sm:p-7 space-y-4 overflow-y-auto flex-1 custom-modal-scroll">
                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Center Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. IIT Delhi BACE"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Short Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BACE-IIT"
                      value={formData.shortCode}
                      onChange={(e) => setFormData({ ...formData, shortCode: e.target.value.toUpperCase() })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono uppercase focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentUser?.level === 2 ? (
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Category (Auto-Locked)
                      </label>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs font-bold text-saffron-900">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-saffron-600" />
                          <span>{currentUser?.categoryName || 'Your Category'}</span>
                        </div>
                        <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-mono font-bold">
                          Level 2 Locked
                        </span>
                      </div>
                    </div>
                  ) : (
                    <SearchableSelect
                      label="Category"
                      required
                      value={formData.categoryId}
                      onChange={(val) => setFormData((prev) => ({ ...prev, categoryId: val }))}
                      options={categoryOptions}
                      onSearch={handleCategorySearch}
                      isLoading={isSearchingCategories}
                      placeholder="Select Category"
                      searchPlaceholder="Search category name or code..."
                    />
                  )}

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Center Physical Address
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Hostel 4, IIT Campus, Hauz Khas, New Delhi"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                  />
                </div>

                {/* Incharge Details */}
                <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-saffron-700" />
                    Level 3 Center Incharge & Login Credentials
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Incharge Legal / Material Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Govind Sharma"
                        value={formData.inchargeName}
                        onChange={(e) => setFormData({ ...formData, inchargeName: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Incharge Spiritual Name (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. HG Govinda Das"
                        value={formData.inchargeSpiritualName}
                        onChange={(e) => setFormData({ ...formData, inchargeSpiritualName: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Incharge Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98101 00000"
                        value={formData.inchargePhone}
                        onChange={(e) => setFormData({ ...formData, inchargePhone: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                        Incharge Email (Login ID) *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. bace.iit@iskcon.org"
                        value={formData.inchargeEmail}
                        onChange={(e) => setFormData({ ...formData, inchargeEmail: e.target.value })}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                      Guiding Mentor
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HG Sundar Gopal Das"
                      value={formData.mentorName}
                      onChange={(e) => setFormData({ ...formData, mentorName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                    />
                  </div>

                  {!editingCenter && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Custom Username (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Default: center.<shortcode>"
                          value={formData.adminUsername}
                          onChange={(e) => setFormData({ ...formData, adminUsername: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Initial Password (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Default: center@108"
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>
                  )}
                </div>

                </div>

                <div className="flex items-center justify-end gap-3 px-6 py-4 bg-stone-50 border-t border-stone-200 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingCenter ? 'Update Center' : 'Create Center & Incharge'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Generated Credentials Modal */}
      <AnimatePresence>
        {credentialsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-emerald-500"
            >
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="font-serif font-bold text-xl text-stone-900">
                  Center Incharge Created!
                </h3>
                <p className="text-xs text-stone-500">
                  Distribution center and Level 3 credentials provisioned. Share these with the center incharge devotee.
                </p>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-amber-200/60">
                  <span className="text-stone-500 font-sans">Center:</span>
                  <span className="font-bold text-stone-900">{credentialsModal.centerName}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-sans">Username:</span>
                  <div className="flex items-center gap-2 font-bold text-stone-900">
                    <span>{credentialsModal.username}</span>
                    <button
                      onClick={() => handleCopy(credentialsModal.username, 'username')}
                      className="p-1 rounded hover:bg-amber-200 text-amber-800"
                      title="Copy"
                    >
                      {copiedField === 'username' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-sans">Email ID:</span>
                  <div className="flex items-center gap-2 font-bold text-stone-900">
                    <span className="truncate max-w-[170px]">{credentialsModal.email}</span>
                    <button
                      onClick={() => handleCopy(credentialsModal.email, 'email')}
                      className="p-1 rounded hover:bg-amber-200 text-amber-800"
                      title="Copy"
                    >
                      {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-sans">Password:</span>
                  <div className="flex items-center gap-2 font-bold text-emerald-800">
                    <span>{credentialsModal.password}</span>
                    <button
                      onClick={() => handleCopy(credentialsModal.password, 'password')}
                      className="p-1 rounded hover:bg-amber-200 text-amber-800"
                      title="Copy"
                    >
                      {copiedField === 'password' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-amber-200/60">
                  <span className="text-stone-500 font-sans">Role Level:</span>
                  <span className="font-bold text-saffron-800 font-sans">{credentialsModal.roleTitle || 'Level 3 Center Incharge'}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    const text = `Hare Krishna!\nYour ISKCON Book Distribution Portal credentials (Level 3 Center Incharge):\nCenter: ${credentialsModal.centerName}\nLogin URL: ${window.location.origin}/login\nUsername: ${credentialsModal.username}\nEmail: ${credentialsModal.email}\nPassword: ${credentialsModal.password}`;
                    handleCopy(text, 'all');
                  }}
                  className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  {copiedField === 'all' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copiedField === 'all' ? 'All Credentials Copied!' : 'Copy Complete Credentials'}
                </button>
                <button
                  onClick={() => setCredentialsModal(null)}
                  className="w-full py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs cursor-pointer"
                >
                  Done / Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
