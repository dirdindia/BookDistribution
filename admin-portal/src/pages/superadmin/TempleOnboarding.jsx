import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Plus, 
  Search, 
  MapPin, 
  KeyRound, 
  Copy, 
  Check, 
  X, 
  Edit3, 
  Trash2,
  ExternalLink, 
  Phone, 
  Mail, 
  Users, 
  Layers,
  Sparkles,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchableSelect from '../../components/SearchableSelect.jsx';
import api from '../../api.js';

export default function TempleOnboarding() {
  const [locations, setLocations] = useState([]);
  const { showAlert, showConfirm } = useDialog();

  useEffect(() => {
    api.get('/locations?limit=all', { skipLoader: true })
      .then(res => {
        if (res?.data?.data?.locations) setLocations(res.data.data.locations);
      })
      .catch(() => {});
  }, []);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocFilter, setSelectedLocFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTemple, setEditingTemple] = useState(null);
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverTemples, setServerTemples] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Zone options with live backend API search
  const [zoneOptions, setZoneOptions] = useState([]);
  const [isSearchingZones, setIsSearchingZones] = useState(false);

  // Sync initial zone options from locations
  useEffect(() => {
    setZoneOptions(
      locations.map(loc => ({
        value: loc.id || loc._id,
        label: loc.name,
        subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
      }))
    );
  }, [locations]);

  // Live Backend API search for Zones
  const handleZoneSearch = useCallback(async (query) => {
    if (!query || !query.trim()) {
      setZoneOptions(
        locations.map(loc => ({
          value: loc.id || loc._id,
          label: loc.name,
          subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
        }))
      );
      return;
    }
    setIsSearchingZones(true);
    try {
      const res = await api.get('/locations', { params: { search: query.trim(), limit: 20 }, skipLoader: true });
      if (res?.data?.data?.locations) {
        setZoneOptions(
          res.data.data.locations.map(loc => ({
            value: loc.id || loc._id,
            label: loc.name,
            subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
          }))
        );
      }
    } catch (err) {
      console.error('Zone search API error', err);
    } finally {
      setIsSearchingZones(false);
    }
  }, [locations]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    shortCode: '',
    locationId: locations[0]?.id || locations[0]?._id || '',
    address: '',
    presidentName: '',
    spiritualName: '',
    presidentEmail: '',
    presidentPhone: '',
    adminUsername: '',
    adminPassword: 'temple@108'
  });

  // Fetch paginated temples from server
  const fetchPaginatedTemples = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm.trim() || undefined,
        locationId: selectedLocFilter !== 'All' ? selectedLocFilter : undefined
      };
      const res = await api.get('/temples', { params, skipLoader: true });
      if (res?.data?.data?.temples) {
        setServerTemples(res.data.data.temples);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated temples', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedLocFilter]);

  useEffect(() => {
    fetchPaginatedTemples(1);
  }, [fetchPaginatedTemples]);

  const displayTemples = useMemo(() => {
    return serverTemples;
  }, [serverTemples]);

  const handleOpenAdd = () => {
    setEditingTemple(null);
    setFormData({
      name: '',
      shortCode: '',
      locationId: locations[0]?.id || locations[0]?._id || '',
      address: '',
      presidentName: '',
      spiritualName: '',
      presidentEmail: '',
      presidentPhone: '',
      adminUsername: '',
      adminPassword: 'temple@108'
    });
    setSubmitError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (temple) => {
    setEditingTemple(temple);
    const targetLocId = temple.locationId?._id || temple.locationId || locations[0]?.id || locations[0]?._id || '';
    const finalUser = temple.adminUsername || temple.adminCredentials?.username || `temple.${temple.shortCode?.toLowerCase() || ''}`;
    setFormData({
      name: temple.name || '',
      shortCode: temple.shortCode || '',
      locationId: targetLocId,
      address: temple.address || '',
      presidentName: temple.presidentName || '',
      spiritualName: temple.spiritualName || temple.presidentName || '',
      presidentEmail: temple.presidentEmail || '',
      presidentPhone: temple.presidentPhone || '',
      adminUsername: finalUser,
      adminPassword: ''
    });
    setSubmitError('');
    setModalOpen(true);
  };

  const handleNameChange = (val) => {
    if (editingTemple) {
      setFormData(prev => ({ ...prev, name: val }));
      return;
    }
    // Auto-generate code and username from temple name for new additions
    const code = val.replace(/[^a-zA-Z]/g, '').slice(0, 6).toUpperCase();
    const user = 'temple.' + val.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10);
    setFormData(prev => ({
      ...prev,
      name: val,
      shortCode: prev.shortCode || code,
      adminUsername: prev.adminUsername || user
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const activeLocId = formData.locationId || locations[0]?.id || locations[0]?._id;

      if (editingTemple) {
        const updatePayload = {
          name: formData.name.trim(),
          shortCode: formData.shortCode.trim().toUpperCase(),
          locationId: activeLocId,
          address: formData.address.trim(),
          presidentName: formData.presidentName.trim(),
          spiritualName: formData.spiritualName?.trim() || formData.presidentName.trim(),
          presidentEmail: formData.presidentEmail.trim(),
          presidentPhone: formData.presidentPhone.trim(),
          adminPassword: formData.adminPassword.trim() || undefined
        };

        await api.put(`/temples/${editingTemple.id || editingTemple._id}`, updatePayload);
        setModalOpen(false);
        showAlert({
          title: 'Temple Updated',
          message: `"${formData.name}" has been updated successfully.`,
          type: 'success'
        });
        await fetchPaginatedTemples(currentPage);
      } else {
        const res = await api.post('/temples', {
          name: formData.name.trim(),
          shortCode: formData.shortCode.trim().toUpperCase(),
          locationId: activeLocId,
          address: formData.address.trim(),
          presidentName: formData.presidentName.trim(),
          spiritualName: formData.spiritualName?.trim() || formData.presidentName.trim(),
          presidentEmail: formData.presidentEmail.trim(),
          presidentPhone: formData.presidentPhone.trim(),
          adminUsername: formData.adminUsername.trim(),
          adminPassword: formData.adminPassword.trim() || 'temple@108',
          targetQty: 0,
          targetLaxmi: 0
        });

        await fetchPaginatedTemples(currentPage);
        setModalOpen(false);

        const newTemple = res?.data?.data?.temple;
        if (newTemple) {
          const creds = newTemple.adminCredentials || {};
          const finalUser = creds.username || newTemple.adminUsername || formData.adminUsername;
          const finalPass = creds.password || formData.adminPassword || 'temple@108';

          setCredentialsModal({
            ...newTemple,
            adminUsername: finalUser,
            presidentEmail: creds.email || newTemple.presidentEmail || formData.presidentEmail,
            generatedPassword: finalPass,
            inviteUrl: `${window.location.origin}/login?username=${finalUser}`
          });
        }
      }
    } catch (err) {
      setSubmitError(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to save temple. Please check inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (temple) => {
    const isDeactivating = temple.status === 'Active';
    const confirmed = await showConfirm({
      title: isDeactivating ? 'Deactivate Temple?' : 'Activate Temple?',
      message: isDeactivating 
        ? `Are you sure you want to deactivate "${temple.name}"? Temple master admin access will be paused.`
        : `Activate "${temple.name}" to resume active Sankirtan book distribution tracking?`,
      confirmText: isDeactivating ? 'Yes, Deactivate' : 'Yes, Activate',
      type: isDeactivating ? 'danger' : 'success'
    });

    if (confirmed) {
      try {
        await api.put(`/temples/${temple.id || temple._id}`, {
          status: isDeactivating ? 'Inactive' : 'Active'
        });
        showAlert({
          title: 'Status Updated',
          message: `"${temple.name}" has been ${isDeactivating ? 'deactivated' : 'activated'} successfully.`,
          type: 'success'
        });
        await fetchPaginatedTemples(currentPage);
      } catch (err) {
        showAlert(err.extractedMessage || err.message || 'Failed to update status', 'error');
      }
    }
  };

  const handleDeleteTemple = async (temple) => {
    const confirmed = await showConfirm({
      title: 'Delete Temple & Master Account?',
      message: `Are you sure you want to permanently delete "${temple.name}" (${temple.shortCode})? This will also remove the Level 1 Temple Master Admin login account.`,
      confirmText: 'Yes, Delete Temple',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/temples/${temple.id || temple._id}`);
        showAlert(`Temple "${temple.name}" has been deleted successfully.`, 'success');
        await fetchPaginatedTemples(currentPage);
      } catch (err) {
        showAlert(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to delete temple.', 'error');
      }
    }
  };

  const copyInviteToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const copySingleValue = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-8 text-left">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Module 2.0 • Temple Governance
            </span>
            <span className="text-xs text-slate-500 font-medium">Level 1 Onboarding Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Temple Onboarding & Super Master Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Create actual ISKCON Temples under locations, generate Temple Super Master credentials, and share auto-onboarding invites.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard New Temple</span>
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
            placeholder="Search temple name, president, or code..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>

        {/* Location Dropdown Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">Filter Location:</span>
          <select
            value={selectedLocFilter}
            onChange={(e) => setSelectedLocFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
          >
            <option value="All">All Locations ({locations.length})</option>
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>{loc.name}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Temples Data Table */}
      <div className="luxury-card rounded-3xl bg-white border border-amber-200 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3.5 px-4 font-bold">Temple Details</th>
                <th className="py-3.5 px-4 font-bold">Territory / Location</th>
                <th className="py-3.5 px-4 font-bold">Temple President</th>
                <th className="py-3.5 px-4 font-bold text-center">Hierarchy (Cat • Ctr • Dev)</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold text-right pr-4">Actions & Credentials</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {displayTemples.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2 py-4">
                        <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
                        <span>Loading temples from server...</span>
                      </div>
                    ) : (
                      'No ISKCON temples found. Click "+ Onboard New Temple" to add one.'
                    )}
                  </td>
                </tr>
              ) : (
                displayTemples.map(temple => {
                  const isActive = temple.status === 'Active';
                  return (
                    <tr key={temple.id || temple._id} className="hover:bg-amber-50/40 transition-colors">
                      
                      {/* Temple Name & Code */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-saffron-800 flex items-center justify-center font-bold flex-shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{temple.name}</div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                              <span className="px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-bold">{temple.shortCode}</span>
                              <span>• ID: {temple.id || temple._id}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-saffron-600" />
                          {temple.locationName || temple.locationId?.name || 'Zone'}
                        </span>
                      </td>

                      {/* President */}
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block">
                          {temple.spiritualName ? `${temple.spiritualName} (${temple.presidentName})` : temple.presidentName}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                          <span>{temple.presidentPhone}</span>
                          {temple.presidentEmail && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[150px]">{temple.presidentEmail}</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Categories, Centers & Devotees */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900 whitespace-nowrap">
                          <span>{temple.categoriesCount ?? 0} Categories</span>
                          <span>•</span>
                          <span>{temple.centersCount ?? 0} Centers</span>
                          <span>•</span>
                          <span>{temple.devoteesCount ?? 0} Devotees</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(temple)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Deactivated'}
                        </button>
                      </td>

                      {/* Credentials / Actions */}
                      <td className="py-3.5 px-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(temple)}
                            className="p-1.5 rounded-xl text-saffron-700 hover:text-saffron-900 hover:bg-amber-100 border border-amber-300 transition-colors cursor-pointer"
                            title="Edit Temple Details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const creds = temple.adminCredentials || {};
                              const finalUser = creds.username || temple.adminUsername || temple.presidentEmail;
                              const finalPass = creds.password || 'temple@108';
                              setCredentialsModal({
                                ...temple,
                                adminUsername: finalUser,
                                presidentEmail: creds.email || temple.presidentEmail,
                                generatedPassword: finalPass,
                                inviteUrl: `${window.location.origin}/login?username=${finalUser}`
                              });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-saffron-800 transition-all flex items-center gap-1.5 cursor-pointer"
                            title="View Login Credentials"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Credentials</span>
                          </button>
                          <button
                            onClick={() => handleDeleteTemple(temple)}
                            className="p-1.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Temple"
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
          onPageChange={(p) => {
            setCurrentPage(p);
            fetchPaginatedTemples(p);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* ================= ONBOARD NEW TEMPLE MODAL ================= */}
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
                    <Building2 className="w-5 h-5 text-saffron-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                      {editingTemple ? 'Edit ISKCON Temple' : 'Onboard New ISKCON Temple'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {editingTemple ? 'Update Temple profile and target parameters' : 'Assign Location & Register Temple Master Admin in Database'}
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

              {/* Form with internal smooth scroll */}
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 sm:p-7 space-y-4 overflow-y-auto flex-1 custom-modal-scroll">
                  
                  {/* Dynamic Error Banner */}
                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">{editingTemple ? 'Failed to Update Temple' : 'Failed to Create Temple'}</strong>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  {/* Temple Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Temple Official Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. ISKCON Pune (Sri Sri Radha Kunjabihari)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Short Code */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Temple Short Code *</label>
                      <input
                        type="text"
                        required
                        value={formData.shortCode}
                        onChange={(e) => setFormData({ ...formData, shortCode: e.target.value.toUpperCase() })}
                        placeholder="e.g. PUN-JMR"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                      />
                    </div>

                    {/* Geographical Location with Live API search */}
                    <SearchableSelect
                      label="Geographical Territory"
                      required
                      value={formData.locationId}
                      onChange={(val) => setFormData({ ...formData, locationId: val })}
                      searchPlaceholder="Search zone name or state (Live API)..."
                      placeholder="Select a Territory"
                      options={zoneOptions}
                      onSearch={handleZoneSearch}
                      isLoading={isSearchingZones}
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Physical Temple Address *</label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="e.g. 4 Tarapore Road, Camp, Pune, Maharashtra 411001"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                  {/* President Material & Spiritual Names */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Temple President Legal/Material Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.presidentName}
                        onChange={(e) => setFormData({ ...formData, presidentName: e.target.value })}
                        placeholder="e.g. Ramesh Kulkarni"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Spiritual Name (Optional)</label>
                      <input
                        type="text"
                        value={formData.spiritualName}
                        onChange={(e) => setFormData({ ...formData, spiritualName: e.target.value })}
                        placeholder="e.g. HG Radheshyam Das"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                      />
                    </div>
                  </div>

                  {/* President Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Official Email * (Used for Login)</label>
                      <input
                        type="email"
                        required
                        value={formData.presidentEmail}
                        onChange={(e) => setFormData({ ...formData, presidentEmail: e.target.value })}
                        placeholder="president.pune@iskcon.org"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">WhatsApp / Mobile Phone *</label>
                      <input
                        type="tel"
                        required
                        value={formData.presidentPhone}
                        onChange={(e) => setFormData({ ...formData, presidentPhone: e.target.value })}
                        placeholder="+91 98220 12345"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Super Master Admin Login Setup */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-saffron-900 font-bold">
                        <KeyRound className="w-4 h-4 text-saffron-700" />
                        <span>{editingTemple ? 'Level 1 Master Admin Password & Credentials' : 'Level 1 Master Admin Account Credentials'}</span>
                      </div>
                      <span className="text-[10px] font-mono text-saffron-800 bg-amber-100 px-2 py-0.5 rounded font-bold">
                        Default: temple@108
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">Admin Username</label>
                        <input
                          type="text"
                          required
                          disabled={Boolean(editingTemple)}
                          value={formData.adminUsername}
                          onChange={(e) => setFormData({ ...formData, adminUsername: e.target.value })}
                          className={`w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono ${editingTemple ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : 'bg-white'}`}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">
                          {editingTemple ? 'Reset Password (Leave blank to keep current)' : 'Master Admin Password *'}
                        </label>
                        <input
                          type="text"
                          required={!editingTemple}
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          placeholder={editingTemple ? 'Enter new password to reset' : 'e.g. temple@108'}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 font-mono bg-white"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {editingTemple 
                        ? 'Temple Master Admin can log in using their email or username. Enter a new password above to reset access.'
                        : 'Default password is temple@108. Temple President can log in using either this username or official email.'}
                    </p>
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
                        <span>{editingTemple ? 'Saving Changes...' : 'Registering in Database...'}</span>
                      </>
                    ) : editingTemple ? (
                      <>
                        <Edit3 className="w-4 h-4" />
                        <span>Save Temple Changes</span>
                      </>
                    ) : (
                      <>
                        <Building2 className="w-4 h-4" />
                        <span>Create Temple & Generate Credentials</span>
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
              {/* Fixed Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    Temple Master Admin Credentials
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

              {/* Body */}
              <div className="p-6 sm:p-7 space-y-5 overflow-y-auto flex-1 custom-modal-scroll text-left">
                
                {/* Live Database Status Banner */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
                  <div>
                    <strong className="block font-bold">Temple & Level 1 Admin Created in Database</strong>
                    <span className="text-[11px] text-emerald-800">Temple President can log in directly at the Sankirtan Portal.</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3.5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono block">Temple Name & Code:</span>
                    <strong className="text-sm font-cinzel text-slate-900 block">{credentialsModal.name}</strong>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono text-[10px] font-bold inline-block mt-0.5">
                      Code: {credentialsModal.shortCode}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-amber-200/60">
                    <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Username:</span>
                        <button
                          type="button"
                          onClick={() => copySingleValue(credentialsModal.adminUsername || credentialsModal.presidentEmail, 'username')}
                          className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          {copiedField === 'username' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedField === 'username' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <strong className="font-mono text-slate-900 block truncate">
                        {credentialsModal.adminUsername || credentialsModal.presidentEmail}
                      </strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Password:</span>
                        <button
                          type="button"
                          onClick={() => copySingleValue(credentialsModal.generatedPassword || 'temple@108', 'password')}
                          className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                          {copiedField === 'password' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedField === 'password' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <strong className="font-mono text-saffron-800 block truncate">
                        {credentialsModal.generatedPassword || 'temple@108'}
                      </strong>
                    </div>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-amber-200/70 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 uppercase font-mono">President Email:</span>
                      <button
                        type="button"
                        onClick={() => copySingleValue(credentialsModal.presidentEmail, 'email')}
                        className="text-[10px] text-saffron-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        {copiedField === 'email' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <span className="font-mono text-slate-800 text-[11px] block truncate">
                      {credentialsModal.presidentEmail}
                    </span>
                  </div>
                </div>

                {/* Auto-Onboarding Invite Link */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 block">Direct Login & Invite Link</span>
                    <a
                      href={credentialsModal.inviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-saffron-700 hover:text-saffron-800 font-bold text-[11px] flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Test In New Tab</span>
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={credentialsModal.inviteUrl}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => copyInviteToClipboard(credentialsModal.inviteUrl)}
                      className="px-3.5 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white font-bold flex items-center gap-1.5 transition-all flex-shrink-0 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 block">
                    Share this URL with HG Temple President over WhatsApp / Email. They can sign in immediately.
                  </span>
                </div>
              </div>

              {/* Fixed Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setCredentialsModal(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Done & Close
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
