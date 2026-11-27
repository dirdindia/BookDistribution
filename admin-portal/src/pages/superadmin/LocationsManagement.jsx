import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  X, 
  Building2, 
  TrendingUp, 
  Layers, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext.jsx';
import Pagination from '../../components/Pagination.jsx';
import api from '../../api.js';

export default function LocationsManagement() {
  const { showAlert, showConfirm } = useDialog();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZone, setSelectedZone] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverLocations, setServerLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    zone: 'North India',
    state: ''
  });

  const zones = ['All', 'North India', 'West India', 'East India', 'South India', 'Central India'];

  // Fetch paginated locations from server
  const fetchPaginatedLocations = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        search: searchTerm.trim() || undefined,
        zone: selectedZone !== 'All' ? selectedZone : undefined
      };
      const res = await api.get('/locations', { params, skipLoader: true });
      if (res?.data?.data?.locations) {
        setServerLocations(res.data.data.locations);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated locations', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedZone]);

  useEffect(() => {
    fetchPaginatedLocations(1);
  }, [fetchPaginatedLocations]);

  const displayLocations = useMemo(() => {
    return serverLocations;
  }, [serverLocations]);

  const handleOpenAdd = () => {
    setEditingLoc(null);
    setSubmitError('');
    setFormData({
      name: '',
      zone: 'North India',
      state: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (loc) => {
    setEditingLoc(loc);
    setSubmitError('');
    setFormData({
      name: loc.name,
      zone: loc.zone,
      state: loc.state
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      if (editingLoc) {
        await api.put(`/locations/${editingLoc.id || editingLoc._id}`, {
          name: formData.name.trim(),
          zone: formData.zone,
          state: formData.state.trim()
        });
        showAlert('Territory updated successfully!', 'success');
      } else {
        await api.post('/locations', {
          name: formData.name.trim(),
          zone: formData.zone,
          state: formData.state.trim()
        });
        showAlert('New geographical territory added successfully!', 'success');
      }
      setModalOpen(false);
      await fetchPaginatedLocations(currentPage);
    } catch (err) {
      setSubmitError(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to save location.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (loc) => {
    const isDeactivating = loc.status === 'Active';
    const confirmed = await showConfirm({
      title: isDeactivating ? 'Deactivate Territory?' : 'Activate Territory?',
      message: isDeactivating 
        ? `Are you sure you want to deactivate "${loc.name}"? New temples will not be able to assign this location.`
        : `Activate "${loc.name}" territory for Temple Onboarding?`,
      confirmText: isDeactivating ? 'Yes, Deactivate' : 'Yes, Activate',
      type: isDeactivating ? 'danger' : 'success'
    });

    if (confirmed) {
      try {
        await api.put(`/locations/${loc.id || loc._id}`, {
          status: isDeactivating ? 'Inactive' : 'Active'
        });
        showAlert(`"${loc.name}" status updated successfully.`, 'success');
        await fetchPaginatedLocations(currentPage);
      } catch (err) {
        showAlert(err.extractedMessage || err.message || 'Failed to update status', 'error');
      }
    }
  };

  const handleDeleteLocation = async (loc) => {
    const confirmed = await showConfirm({
      title: 'Delete Location / Territory?',
      message: `Are you sure you want to permanently delete "${loc.name}" (${loc.state})? This action cannot be undone.`,
      confirmText: 'Yes, Delete',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await api.delete(`/locations/${loc.id || loc._id}`);
        showAlert(`Location "${loc.name}" deleted successfully.`, 'success');
        await fetchPaginatedLocations(currentPage);
      } catch (err) {
        showAlert(err.extractedMessage || err.response?.data?.message || err.message || 'Failed to delete location.', 'error');
      }
    }
  };

  const totalTemples = serverLocations.reduce((a, b) => a + (b.templeCount || 0), 0);
  const totalCategories = serverLocations.reduce((a, b) => a + (b.categoryCount || 0), 0);
  const totalCenters = serverLocations.reduce((a, b) => a + (b.centerCount || 0), 0);
  const totalDevotees = serverLocations.reduce((a, b) => a + (b.devoteeCount || 0), 0);

  return (
    <div className="space-y-8 text-left">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Module 1.0 • Geographical Governance
            </span>
            <span className="text-xs text-slate-500 font-medium">Pan-India Territorial Setup</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            Geographical Location Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Add, configure, and monitor regional territories (Zones, States, Metro clusters) where temples are stationed.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Location / Zone</span>
        </button>
      </div>

      {/* 5 Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="luxury-card p-4 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-semibold uppercase">Territories</span>
          <div className="text-xl font-black text-slate-900 font-cinzel">{totalItems || displayLocations.length} Zones</div>
          <span className="text-[10px] text-emerald-700 font-bold block">Pan-India Coverage</span>
        </div>

        <div className="luxury-card p-4 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-semibold uppercase">Temples</span>
          <div className="text-xl font-black text-slate-900 font-mono">{totalTemples} Temples</div>
          <span className="text-[10px] text-slate-500 block">Enrolled Stations</span>
        </div>

        <div className="luxury-card p-4 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-semibold uppercase">Categories</span>
          <div className="text-xl font-black text-amber-900 font-mono">{totalCategories} Wings</div>
          <span className="text-[10px] text-amber-700 block">Preaching Depts</span>
        </div>

        <div className="luxury-card p-4 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-semibold uppercase">Centers</span>
          <div className="text-xl font-black text-slate-800 font-mono">{totalCenters} Centers</div>
          <span className="text-[10px] text-slate-500 block">BACEs & Outreach</span>
        </div>

        <div className="luxury-card p-4 rounded-2xl bg-white border border-amber-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-semibold uppercase">Devotees</span>
          <div className="text-xl font-black text-saffron-700 font-mono">{totalDevotees} Warriors</div>
          <span className="text-[10px] text-emerald-700 font-bold block">Frontline Warriors</span>
        </div>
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
            placeholder="Search city, state or territory..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
          />
        </div>

        {/* Zone Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {zones.map(z => (
            <button
              key={z}
              onClick={() => setSelectedZone(z)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
                selectedZone === z
                  ? 'bg-saffron-600 text-white shadow-xs'
                  : 'bg-amber-50/70 text-slate-600 hover:bg-amber-100/70'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

      </div>

      {/* Locations Data Table */}
      <div className="luxury-card rounded-3xl bg-white border border-amber-200 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3.5 px-4 font-bold">Location / Zone</th>
                <th className="py-3.5 px-4 font-bold">State / Region</th>
                <th className="py-3.5 px-4 font-bold text-center">Temples</th>
                <th className="py-3.5 px-4 font-bold text-center">Categories</th>
                <th className="py-3.5 px-4 font-bold text-center">Centers</th>
                <th className="py-3.5 px-4 font-bold text-center">Devotees</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold text-right pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {displayLocations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2 py-4">
                        <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
                        <span>Loading territories from server...</span>
                      </div>
                    ) : (
                      'No regional territories found. Click "+ Add New Location / Zone" to configure one.'
                    )}
                  </td>
                </tr>
              ) : (
                displayLocations.map(loc => {
                  const isActive = loc.status === 'Active';
                  return (
                    <tr key={loc.id || loc._id} className="hover:bg-amber-50/40 transition-colors">
                      
                      {/* Name & Zone */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-saffron-600 flex-shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{loc.name}</div>
                            <span className="text-[10px] text-slate-400 font-mono">{loc.id || loc._id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Zone & State */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block">{loc.state}</span>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-900 font-mono">
                          {loc.zone}
                        </span>
                      </td>

                      {/* Temples */}
                      <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                        {loc.templeCount || 0}
                      </td>

                      {/* Categories */}
                      <td className="py-3.5 px-4 text-center font-bold text-amber-900">
                        {loc.categoryCount || 0}
                      </td>

                      {/* Centers */}
                      <td className="py-3.5 px-4 text-center text-slate-700 font-semibold">
                        {loc.centerCount || 0}
                      </td>

                      {/* Devotees */}
                      <td className="py-3.5 px-4 text-center font-bold text-saffron-700">
                        {loc.devoteeCount || 0}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(loc)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(loc)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-saffron-700 hover:bg-amber-100 transition-colors cursor-pointer"
                            title="Edit Location"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteLocation(loc)}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Location"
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
            fetchPaginatedLocations(p);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* ================= ADD / EDIT LOCATION MODAL ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto p-4 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-amber-300 shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-saffron-600" />
                  <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                    {editingLoc ? 'Edit Geographical Territory' : 'Add New Location / Zone'}
                  </h3>
                </div>
                <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {submitError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Failed to Save</strong>
                      <span>{submitError}</span>
                    </div>
                  </div>
                )}

                {/* Location / City Name */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Territory / City Cluster Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Pune & Western Maharashtra"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                  />
                </div>

                {/* Zone & State */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Zone Category *</label>
                    <select
                      value={formData.zone}
                      onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
                    >
                      <option value="North India">North India</option>
                      <option value="West India">West India</option>
                      <option value="East India">East India</option>
                      <option value="South India">South India</option>
                      <option value="Central India">Central India</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">State / Region *</label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="e.g. Maharashtra"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md shadow-saffron-600/30 hover:scale-105 transition-all cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingLoc ? 'Update Territory' : 'Save Territory'}</span>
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
