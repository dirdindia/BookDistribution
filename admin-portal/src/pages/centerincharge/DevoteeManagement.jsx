import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  BookOpen,
  Phone,
  Mail,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  Sparkles,
  HeartHandshake,
  Award,
  KeyRound,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Building2,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function DevoteeManagement() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [devotees, setDevotees] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevotee, setEditingDevotee] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    materialName: '',
    spiritualName: '',
    guideName: '',
    phone: '',
    email: '',
    centerId: '',
    adminUsername: '',
    adminPassword: '',
    badge: 'Sankirtan Soldier',
    status: 'Active'
  });

  // Fetch centers list for center selector
  const [isSearchingCenters, setIsSearchingCenters] = useState(false);

  const handleCenterSearch = useCallback(async (query = '') => {
    if (currentUser?.level === 3) return;
    setIsSearchingCenters(true);
    try {
      const res = await api.get('/centers', {
        params: {
          limit: 50,
          search: query.trim() || undefined,
          categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
          templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
        },
        skipLoader: true
      });
      const list = res.data?.data?.centers || [];
      setCenters(list);
    } catch (e) {
      console.error('Failed to search centers:', e);
    } finally {
      setIsSearchingCenters(false);
    }
  }, [currentUser?.level, currentUser?.categoryId, currentUser?.templeId]);

  const centerOptions = useMemo(() => {
    return centers.map((c) => ({
      value: c._id || c.id,
      label: c.name,
      subtext: `Incharge: ${c.inchargeName || 'Admin'}`,
      badge: c.shortCode
    }));
  }, [centers]);

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const res = await api.get('/centers?limit=all', { skipLoader: true });
        const list = res.data?.data?.centers || [];
        setCenters(list);
        if (list.length > 0 && !formData.centerId) {
          const userCenter = list.find((c) => c._id === currentUser?.centerId || c.id === currentUser?.centerId) || list[0];
          setFormData((prev) => ({ ...prev, centerId: userCenter._id || userCenter.id }));
        }
      } catch (err) {
        console.error('Failed to load centers:', err);
      }
    };
    fetchCenters();
  }, [currentUser]);

  // Fetch paginated devotees from live API
  const fetchDevotees = useCallback(async (page = 1, search = searchTerm) => {
    try {
      setLoading(true);
      const res = await api.get('/devotees', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          centerId: currentUser?.centerId || undefined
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
      console.error('Failed to load devotees:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchDevotees(currentPage, searchTerm);
  }, [currentPage, searchTerm, fetchDevotees]);

  const handleOpenAdd = () => {
    setEditingDevotee(null);
    setSubmitError('');
    const defaultCenterId = currentUser?.centerId?._id || currentUser?.centerId || centers[0]?._id || centers[0]?.id || '';
    setFormData({
      materialName: '',
      spiritualName: '',
      guideName: '',
      phone: '',
      email: '',
      centerId: defaultCenterId,
      adminUsername: '',
      adminPassword: '',
      badge: 'Sankirtan Soldier',
      status: 'Active'
    });
    setModalOpen(true);
    if (currentUser?.level < 3) {
      handleCenterSearch('');
    }
  };

  const handleOpenEdit = (dev) => {
    setEditingDevotee(dev);
    setSubmitError('');
    setFormData({
      materialName: dev.materialName || '',
      spiritualName: dev.spiritualName || '',
      guideName: dev.guideName || '',
      phone: dev.phone || '',
      email: dev.email || '',
      centerId: dev.centerId?._id || dev.centerId || '',
      adminUsername: dev.userId?.username || '',
      adminPassword: '',
      badge: dev.badge || 'Sankirtan Soldier',
      status: dev.status || 'Active'
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!formData.materialName?.trim()) {
      setSubmitError('Legal Material Name is required.');
      return;
    }
    if (!formData.phone?.trim()) {
      setSubmitError('Phone Number is required.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        materialName: formData.materialName.trim(),
        spiritualName: formData.spiritualName.trim() || formData.materialName.trim(),
        guideName: formData.guideName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim().toLowerCase(),
        centerId: currentUser?.level === 3
          ? (currentUser?.centerId?._id || currentUser?.centerId)
          : (formData.centerId || currentUser?.centerId?._id || currentUser?.centerId || centers[0]?._id),
        categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined,
        badge: formData.badge,
        status: formData.status,
        adminUsername: formData.adminUsername?.trim() || undefined,
        adminPassword: formData.adminPassword?.trim() || undefined
      };

      if (!editingDevotee) {
        payload.targetQty = 0;
        payload.targetLaxmi = 0;
      }

      if (editingDevotee) {
        await api.put(`/devotees/${editingDevotee._id || editingDevotee.id}`, payload);
        showAlert('Success', 'Devotee details updated successfully!');
        setModalOpen(false);
        fetchDevotees(currentPage, searchTerm);
      } else {
        const res = await api.post('/devotees', payload);
        const creds = res.data?.data?.credentials;

        setModalOpen(false);
        fetchDevotees(1, '');
        setCurrentPage(1);
        setSearchTerm('');

        if (creds) {
          setCredentialsModal(creds);
        } else {
          showAlert('Success', 'Devotee registered and Level 4 account created successfully!');
        }
      }
    } catch (err) {
      console.error('Failed to save devotee:', err);
      setSubmitError(err.response?.data?.message || 'Could not register devotee.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (dev) => {
    const name = dev.spiritualName || dev.materialName;
    const confirmed = await showConfirm({
      title: 'Delete Devotee Record',
      message: `Are you sure you want to remove "${name}"? This will also revoke their Level 4 portal access.`,
      confirmText: 'Yes, Delete Devotee',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/devotees/${dev._id || dev.id}`);
        showAlert({ title: 'Deleted', message: `Devotee "${name}" removed successfully.`, type: 'success' });
        fetchDevotees(currentPage, searchTerm);
      } catch (err) {
        console.error('Delete devotee failed:', err);
        showAlert({ title: 'Error', message: err.response?.data?.message || 'Could not delete devotee.', type: 'error' });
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
                Level 3: Center Incharge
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
                <Users className="w-3 h-3 text-emerald-300" />
                Center: <strong className="text-white">{currentUser?.centerName || 'Distribution Center'}</strong>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
              Devotee Management & Target Assignment
            </h1>
            <p className="text-amber-100/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Register frontline sankirtan soldiers, assign individual book quotas, maintain spiritual mentorship records, and generate Level 4 portal logins.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs shadow-lg shadow-saffron-950/40 border border-amber-400/40 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            + Register New Devotee
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-md overflow-hidden">
        {/* Search Bar & Header */}
        <div className="p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-serif font-bold text-base text-stone-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-saffron-700" />
              Registered Devotees ({totalItems})
            </h2>
            <p className="text-xs text-stone-500">
              Live database records with 10 devotees per page, search, and action controls.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search spiritual/legal name, phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
              />
            </div>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                  fetchDevotees(1, '');
                }}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200 text-amber-950 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-5">Devotee Names</th>
                <th className="py-3.5 px-4">Contact & Guide</th>
                <th className="py-3.5 px-4">Center</th>
                <th className="py-3.5 px-4 text-center">Badge</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    Fetching registered devotees from live database...
                  </td>
                </tr>
              ) : devotees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-500">
                    <Users className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                    No devotees found matching search.
                  </td>
                </tr>
              ) : (
                devotees.map((dev) => {
                  return (
                    <tr key={dev._id || dev.id} className="hover:bg-amber-50/40 transition-colors">
                      {/* Name */}
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-stone-900 text-sm">
                          {dev.spiritualName || dev.materialName}
                        </div>
                        <div className="text-[11px] text-stone-500 mt-0.5">
                          Legal: {dev.materialName}
                        </div>
                      </td>

                      {/* Contact & Guide */}
                      <td className="py-3.5 px-4">
                        <div className="text-stone-800 font-medium">{dev.phone}</div>
                        <div className="text-[11px] text-stone-500 truncate max-w-[150px]">
                          {dev.guideName ? `Mentor: ${dev.guideName}` : 'No Mentor Assigned'}
                        </div>
                      </td>

                      {/* Center */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-stone-100 text-stone-700">
                          {dev.centerId?.name || dev.centerName || 'Center'}
                        </span>
                      </td>

                      {/* Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          <Award className="w-3 h-3 text-amber-700" />
                          {dev.badge || 'Sankirtan Soldier'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            dev.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-stone-100 text-stone-700 border border-stone-300'
                          }`}
                        >
                          {dev.status || 'Active'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(dev)}
                            className="p-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
                            title="Edit Devotee"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const creds = dev.userCredentials || dev.userId || {};
                              const finalUser = creds.username || dev.adminUsername || (dev.spiritualName || dev.materialName || 'devotee').toLowerCase().replace(/\s+/g, '.');
                              const finalPass = creds.password || 'devotee@108';
                              setCredentialsModal({
                                devoteeName: dev.spiritualName || dev.materialName,
                                username: finalUser,
                                email: creds.email || dev.email,
                                password: finalPass,
                                roleTitle: 'Level 4 Frontline Devotee'
                              });
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-saffron-800 transition-all flex items-center gap-1 cursor-pointer"
                            title="View Devotee Login Credentials"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-saffron-700" />
                            <span>Credentials</span>
                          </button>
                          <button
                            onClick={() => handleDelete(dev)}
                            className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors cursor-pointer"
                            title="Delete Devotee"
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
              className="w-full max-w-xl bg-white rounded-3xl border border-amber-300 shadow-2xl my-auto max-h-[90vh] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-900 border border-amber-200">
                    <Users className="w-5 h-5 text-saffron-700" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-stone-900">
                      {editingDevotee ? 'Edit Devotee Profile' : 'Register New Devotee'}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Provisions Level 4 Devotee portal account for daily log submissions.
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
                      Legal Material Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vikas Sharma"
                      value={formData.materialName}
                      onChange={(e) => setFormData({ ...formData, materialName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Spiritual Initiated Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Radhavallabh Das"
                      value={formData.spiritualName}
                      onChange={(e) => setFormData({ ...formData, spiritualName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98101 22334"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Email Address (Login ID)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. devotee@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Spiritual Guide / Mentor
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HH Gopal Krishna Goswami"
                      value={formData.guideName}
                      onChange={(e) => setFormData({ ...formData, guideName: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
                    />
                  </div>

                  {currentUser?.level === 3 ? (
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Distribution Center (Auto-Locked)
                      </label>
                      <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs font-bold text-saffron-900">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-saffron-600" />
                          <span>{currentUser?.centerName || 'Your Distribution Center'}</span>
                        </div>
                        <span className="text-[10px] bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded font-mono font-bold">
                          Level 3 Locked
                        </span>
                      </div>
                    </div>
                  ) : (
                    <SearchableSelect
                      label="Distribution Center"
                      required
                      value={formData.centerId}
                      onChange={(val) => setFormData((prev) => ({ ...prev, centerId: val }))}
                      options={centerOptions}
                      onSearch={handleCenterSearch}
                      isLoading={isSearchingCenters}
                      placeholder="Select Distribution Center"
                      searchPlaceholder="Search center name or short code..."
                    />
                  )}
                </div>

                {!editingDevotee && (
                  <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-saffron-700" />
                      Level 4 Devotee Login Auto-Provisioning
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                          Custom Username (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Default: devotee.<name>"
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
                          placeholder="Default: devotee@108"
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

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
                    {editingDevotee ? 'Update Devotee' : 'Register & Create Login'}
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
                  Devotee Registered!
                </h3>
                <p className="text-xs text-stone-500">
                  Level 4 Sankirtan Devotee portal account provisioned. Share these credentials with the devotee for daily book distribution logging.
                </p>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-amber-200/60">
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
                  <span className="font-bold text-saffron-800 font-sans">{credentialsModal.roleTitle || 'Level 4 Frontline Devotee'}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    const text = `Hare Krishna!\nYour ISKCON Book Distribution Portal credentials (Level 4 Devotee):\nLogin URL: ${window.location.origin}/login\nUsername: ${credentialsModal.username}\nEmail: ${credentialsModal.email}\nPassword: ${credentialsModal.password}`;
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
