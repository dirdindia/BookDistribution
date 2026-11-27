import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, 
  Plus,
  Save, 
  BookOpen, 
  TrendingUp, 
  Building2, 
  MapPin, 
  Sparkles, 
  Check, 
  RotateCcw, 
  Search, 
  Filter, 
  IndianRupee, 
  Award,
  ChevronRight,
  Flame,
  CheckCircle2,
  AlertCircle,
  Edit3,
  Trash2,
  X,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { useDialog } from '../../context/DialogContext.jsx';
import Pagination from '../../components/Pagination.jsx';
import SearchableSelect from '../../components/SearchableSelect.jsx';
import api from '../../api.js';

export default function NationalTargetAllocation() {
  const [locations, setLocations] = useState([]);
  const [temples, setTemples] = useState([]);
  const [masterBooks, setMasterBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/locations?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/temples?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/books?limit=all', { skipLoader: true }).catch(() => null),
      api.get('/campaigns?limit=all', { skipLoader: true }).catch(() => null)
    ]).then(([locRes, templeRes, bookRes, campRes]) => {
      if (locRes?.data?.data?.locations) setLocations(locRes.data.data.locations);
      if (templeRes?.data?.data?.temples) setTemples(templeRes.data.data.temples);
      if (bookRes?.data?.data?.books) setMasterBooks(bookRes.data.data.books);
      if (campRes?.data?.data?.campaigns) setCampaigns(campRes.data.data.campaigns);
    });
  }, []);

  const activeCampaign = useMemo(() => {
    return campaigns.find(c => c.status === 'Active') || campaigns[0] || null;
  }, [campaigns]);

  // Campaign Options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns (Consolidated Pan-India)',
        badge: `${campaigns.length} Total`
      },
      ...campaigns.map((c) => ({
        value: c._id || c.id,
        label: c.title,
        subtext: c.theme || undefined,
        badge: c.status || 'Active'
      }))
    ];
  }, [campaigns]);

  const { showAlert, showConfirm } = useDialog();

  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [selectedLocationId, setSelectedLocationId] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Server-side pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [serverTargets, setServerTargets] = useState([]);
  const [allTargetsForRollup, setAllTargetsForRollup] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal Zone-first & Temple Search states
  const [modalSelectedZone, setModalSelectedZone] = useState('All');
  const [modalTempleSearch, setModalTempleSearch] = useState('');

  // Zone options with live backend API search
  const [zoneOptions, setZoneOptions] = useState([]);
  const [isSearchingZones, setIsSearchingZones] = useState(false);

  // Sync initial zone options from locations
  useEffect(() => {
    setZoneOptions([
      { value: 'All', label: `All Territories (${locations.length} Zones)`, subtext: 'Pan-India Overview' },
      ...locations.map(loc => ({
        value: loc.id || loc._id,
        label: loc.name,
        subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
      }))
    ]);
  }, [locations]);

  // Live Backend API search for Zones
  const handleZoneSearch = useCallback(async (query) => {
    if (!query || !query.trim()) {
      setZoneOptions([
        { value: 'All', label: `All Territories (${locations.length} Zones)`, subtext: 'Pan-India Overview' },
        ...locations.map(loc => ({
          value: loc.id || loc._id,
          label: loc.name,
          subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
        }))
      ]);
      return;
    }
    setIsSearchingZones(true);
    try {
      const res = await api.get('/locations', { params: { search: query.trim(), limit: 20 }, skipLoader: true });
      if (res?.data?.data?.locations) {
        setZoneOptions(res.data.data.locations.map(loc => ({
          value: loc.id || loc._id,
          label: loc.name,
          subtext: `${loc.zone || 'Zone'} • ${loc.state || ''}`
        })));
      }
    } catch (err) {
      console.error('Zone search API error', err);
    } finally {
      setIsSearchingZones(false);
    }
  }, [locations]);

  // Temple options with live backend API search (Step 2)
  const [templeOptions, setTempleOptions] = useState([]);
  const [isSearchingTemples, setIsSearchingTemples] = useState(false);

  const formatTempleOption = useCallback((t) => ({
    value: String(t.id || t._id),
    label: t.name,
    subtext: `${t.locationName || t.locationId?.name || 'Territory'} • President: ${t.presidentName || 'Temple Admin'}`,
    badge: t.shortCode
  }), []);

  // Sync initial temple options whenever temples list or modalSelectedZone changes
  useEffect(() => {
    const filtered = temples.filter(t => {
      if (!modalSelectedZone || modalSelectedZone === 'All') return true;
      const locId = String(t.locationId?._id || t.locationId || '');
      return locId === String(modalSelectedZone);
    });
    setTempleOptions(filtered.map(formatTempleOption));
  }, [temples, modalSelectedZone, formatTempleOption]);

  // Live Backend API search for Temples (Step 2)
  const handleTempleSearch = useCallback(async (query = '') => {
    if (!query || !query.trim()) {
      const filtered = temples.filter(t => {
        if (!modalSelectedZone || modalSelectedZone === 'All') return true;
        const locId = String(t.locationId?._id || t.locationId || '');
        return locId === String(modalSelectedZone);
      });
      setTempleOptions(filtered.map(formatTempleOption));
      return;
    }
    setIsSearchingTemples(true);
    try {
      const params = {
        search: query.trim(),
        limit: 50
      };
      if (modalSelectedZone && modalSelectedZone !== 'All') {
        params.locationId = modalSelectedZone;
      }
      const res = await api.get('/temples', { params, skipLoader: true });
      if (res?.data?.data?.temples) {
        setTempleOptions(res.data.data.temples.map(formatTempleOption));
      }
    } catch (err) {
      console.error('Temple search API error', err);
    } finally {
      setIsSearchingTemples(false);
    }
  }, [temples, modalSelectedZone, formatTempleOption]);

  // Active BBT Books for allocation
  const activeBooks = useMemo(() => {
    const list = masterBooks.filter(b => b.status === 'Active');
    return list.length > 0 ? list : masterBooks;
  }, [masterBooks]);

  // Selected Campaign
  const currentCampaign = useMemo(() => {
    return campaigns.find(c => c.id === selectedCampaignId || c._id === selectedCampaignId) || activeCampaign || campaigns[0];
  }, [campaigns, selectedCampaignId, activeCampaign]);

  // Allocated quantity per book across all targets strictly for TEMPLE level for selected campaign
  const campaignBookAllocations = useMemo(() => {
    const allocatedByBook = {};
    allTargetsForRollup.forEach(t => {
      if (t.books) {
        Object.entries(t.books).forEach(([code, qty]) => {
          allocatedByBook[code] = (allocatedByBook[code] || 0) + (Number(qty) || 0);
        });
      }
    });
    return allocatedByBook;
  }, [allTargetsForRollup]);

  // Modal Form State
  const [formData, setFormData] = useState({
    campaignId: selectedCampaignId || 'CMP-2026-MAR',
    campaignTitle: currentCampaign?.title || 'Srila Prabhupada Gita Marathon 2026',
    templeId: temples[0]?.id || temples[0]?._id || '',
    templeName: temples[0]?.name || '',
    locationId: temples[0]?.locationId?._id || temples[0]?.locationId || '',
    locationName: temples[0]?.locationName || '',
    books: {},
    remarks: '',
    status: 'Active'
  });

  // Live Active Campaign directly from MongoDB
  const [activeCampData, setActiveCampData] = useState(null);

  // Fetch paginated targets from server strictly for TEMPLE level
  const fetchPaginatedTargets = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      // 1. Fetch live active campaign
      try {
        const campRes = await api.get('/campaigns', { params: { limit: 1 }, skipLoader: true });
        const cList = campRes.data?.data?.campaigns || [];
        if (cList.length > 0) setActiveCampData(cList[0]);
      } catch (e) {}

      // 2. Fetch targets strictly for TEMPLE level
      const params = {
        page,
        limit: 10,
        targetLevel: 'TEMPLE',
        search: searchTerm.trim() || undefined,
        campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined,
        locationId: selectedLocationId !== 'All' ? selectedLocationId : undefined
      };
      const res = await api.get('/targets', { params, skipLoader: true });
      if (res?.data?.data?.targets) {
        setServerTargets(res.data.data.targets);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch paginated targets', err);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedCampaignId, selectedLocationId]);

  // Fetch all targets strictly for TEMPLE level for true Rollup metrics
  const fetchAllTargetsRollup = useCallback(async () => {
    try {
      const params = {
        limit: 'all',
        targetLevel: 'TEMPLE'
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
      if (selectedLocationId && selectedLocationId !== 'All') {
        params.locationId = selectedLocationId;
      }
      const res = await api.get('/targets', { params, skipLoader: true });
      const list = res.data?.data?.targets || [];
      setAllTargetsForRollup(list);
    } catch (e) {
      console.error('Failed to fetch all targets rollup:', e);
    }
  }, [selectedCampaignId, selectedLocationId]);

  useEffect(() => {
    fetchPaginatedTargets(1);
    fetchAllTargetsRollup();
  }, [fetchPaginatedTargets, fetchAllTargetsRollup]);

  const handleSelectModalTemple = (temple) => {
    setFormData(prev => ({
      ...prev,
      templeId: temple.id || temple._id,
      templeName: temple.name,
      locationId: temple.locationId?._id || temple.locationId || '',
      locationName: temple.locationName || temple.locationId?.name || ''
    }));
  };

  const handleModalTempleChange = (templeId) => {
    const t = temples.find(item => String(item.id || item._id) === String(templeId));
    if (t) {
      handleSelectModalTemple(t);
    } else {
      setFormData(prev => ({ ...prev, templeId }));
    }
  };

  const handleModalZoneChange = (zoneId) => {
    setModalSelectedZone(zoneId);
    // Reset temple selection when changing zone so user can select from Step 2
    setFormData(prev => ({
      ...prev,
      templeId: '',
      templeName: '',
      locationId: zoneId !== 'All' ? zoneId : '',
      locationName: ''
    }));
  };

  // Calculate live totals for the Modal form
  const modalCalculations = useMemo(() => {
    let qty = 0;
    let laxmi = 0;
    let pts = 0;

    activeBooks.forEach(b => {
      const count = Number(formData.books[b.code]) || 0;
      qty += count;
      laxmi += count * (b.laxmiPrice || b.mrp || 250);
      pts += count * (b.points || 1.0);
    });

    return { totalQty: qty, totalLaxmi: laxmi, totalPoints: pts };
  }, [formData.books, activeBooks]);

  // Dynamic filter: only show books that have target in this campaign (or currently in formData)
  const modalBooksList = useMemo(() => {
    const modalCamp = campaigns.find(c => (c.id || c._id) === formData.campaignId) || activeCampData || currentCampaign;
    const campBooks = modalCamp?.books || {};
    const hasCampBooks = Object.values(campBooks).some(v => Number(v) > 0);
    if (!hasCampBooks) return activeBooks;

    const filtered = activeBooks.filter(b => (Number(campBooks[b.code]) > 0) || (Number(formData.books?.[b.code]) > 0));
    return filtered.length > 0 ? filtered : activeBooks;
  }, [activeBooks, formData.campaignId, formData.books, campaigns, activeCampData, currentCampaign]);

  // Selected Campaign Object (null if 'All')
  const selectedCampObj = useMemo(() => {
    if (selectedCampaignId && selectedCampaignId !== 'All') {
      return campaigns.find(c => (c.id || c._id) === selectedCampaignId) || null;
    }
    return null;
  }, [campaigns, selectedCampaignId]);

  // Books to show in Literature Matrix
  const campaignMatrixBooks = useMemo(() => {
    if (!selectedCampObj) return [];
    if (selectedCampObj.bookDetails && selectedCampObj.bookDetails.length > 0) {
      return selectedCampObj.bookDetails.filter(b => (b.qty || 0) > 0);
    }
    if (selectedCampObj.books) {
      return activeBooks
        .filter(b => (selectedCampObj.books[b.code] || 0) > 0)
        .map(b => ({
          ...b,
          qty: selectedCampObj.books[b.code]
        }));
    }
    return [];
  }, [selectedCampObj, activeBooks]);

  // Handle open modal for creating a new target allocation
  const handleOpenAdd = () => {
    setEditingTarget(null);
    setSubmitError('');
    setModalTempleSearch('');

    setModalSelectedZone('All');

    const activeCampId = (selectedCampaignId && selectedCampaignId !== 'All') 
      ? selectedCampaignId 
      : (activeCampData?._id || activeCampData?.id || currentCampaign?._id || currentCampaign?.id || '');
    
    const targetCamp = campaigns.find(c => (c.id || c._id) === activeCampId) || activeCampData || currentCampaign;

    // Auto-fill each book with the remaining unallocated quota from the campaign!
    const defaultBooks = {};
    activeBooks.forEach(b => {
      const campQuota = targetCamp?.books?.[b.code] || 0;
      const allocated = campaignBookAllocations[b.code] || 0;
      const remaining = Math.max(0, campQuota - allocated);
      defaultBooks[b.code] = remaining;
    });

    setFormData({
      campaignId: activeCampId,
      campaignTitle: targetCamp?.title || 'Srila Prabhupada Gita Marathon 2026',
      templeId: '',
      templeName: '',
      locationId: '',
      locationName: '',
      books: defaultBooks,
      remarks: 'National Marathon 2026 Target Allocation',
      status: 'Active'
    });

    setModalOpen(true);
  };

  // Helper: Auto-fill all remaining unallocated quotas from the active campaign
  const handleAutoFillAllRemaining = () => {
    const targetCamp = campaigns.find(c => (c.id || c._id) === formData.campaignId) || activeCampData || currentCampaign;
    const filled = {};
    activeBooks.forEach(b => {
      const campQuota = targetCamp?.books?.[b.code] || 0;
      const allocated = campaignBookAllocations[b.code] || 0;
      const remaining = Math.max(0, campQuota - allocated);
      filled[b.code] = remaining;
    });
    setFormData(prev => ({
      ...prev,
      books: filled
    }));
  };

  // Helper: Clear all books to 0 so user can set only 1 book easily
  const handleClearAllBooks = () => {
    const cleared = {};
    activeBooks.forEach(b => {
      cleared[b.code] = 0;
    });
    setFormData(prev => ({
      ...prev,
      books: cleared
    }));
  };

  // Helper: Auto-Distribute suggestion across titles based on a base target
  const handleAutoDistribute = () => {
    const base = liveCamp?.targetTotalQty || 1000;
    const distributed = {};
    activeBooks.forEach(b => {
      if (b.code === 'BG-HI') distributed[b.code] = Math.round(base * 0.50);
      else if (b.code === 'BG-EN') distributed[b.code] = Math.round(base * 0.25);
      else if (b.code === 'KB-HI') distributed[b.code] = Math.round(base * 0.15);
      else distributed[b.code] = Math.round(base * 0.10);
    });
    setFormData(prev => ({
      ...prev,
      books: distributed
    }));
  };

  // Handle open modal for editing an existing target allocation
  const handleOpenEdit = (target) => {
    setEditingTarget(target);
    setSubmitError('');
    setModalTempleSearch('');

    const targetLocId = target.locationId?._id || target.locationId || target.templeId?.locationId?._id || target.templeId?.locationId || 'All';
    setModalSelectedZone(targetLocId);

    // Pre-fill active books from target, defaulting absent ones to 0
    const bookMap = {};
    activeBooks.forEach(b => {
      bookMap[b.code] = (target.books && target.books[b.code] !== undefined) ? target.books[b.code] : 0;
    });

    const activeCampId = activeCampData?._id || activeCampData?.id || currentCampaign?._id || currentCampaign?.id || '';
    const tgtCampId = target.campaignId?._id || target.campaignId?.id || (typeof target.campaignId === 'string' ? target.campaignId : activeCampId);

    setFormData({
      campaignId: tgtCampId,
      campaignTitle: (typeof target.campaignId === 'object' && target.campaignId?.title) || target.campaignTitle || currentCampaign?.title || 'Srila Prabhupada Gita Marathon 2026',
      templeId: target.templeId?._id || target.templeId || '',
      templeName: target.templeName || target.templeId?.name || '',
      locationId: targetLocId,
      locationName: target.locationName || target.templeId?.locationName || '',
      books: bookMap,
      remarks: target.remarks || '',
      status: target.status || 'Active'
    });

    setModalOpen(true);
  };

  // Change individual book quantity in modal form (allows empty string while typing)
  const handleFormBookQtyChange = (bookCode, val) => {
    const cleanVal = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
    setFormData(prev => ({
      ...prev,
      books: {
        ...prev.books,
        [bookCode]: cleanVal
      }
    }));
  };

  // Handle Form Submit (Add or Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      // 1. Sanitize all book values to valid numbers (empty strings -> 0)
      const sanitizedBooks = {};
      activeBooks.forEach(b => {
        sanitizedBooks[b.code] = Number(formData.books[b.code]) || 0;
      });

      // 2. Validate at least 1 book has quota > 0
      const totalQty = Object.values(sanitizedBooks).reduce((sum, n) => sum + (Number(n) || 0), 0);
      if (totalQty <= 0) {
        setSubmitError('Please set a target quantity of at least 1 book for at least one literature title.');
        setIsSubmitting(false);
        return;
      }

      const selectedTemple = temples.find(t => t.id === formData.templeId || t._id === formData.templeId);
      const selectedCamp = campaigns.find(c => c.id === formData.campaignId || c._id === formData.campaignId);

      const activeCampId = activeCampData?._id || activeCampData?.id || currentCampaign?._id || currentCampaign?.id || '';
      const finalCampId = selectedCamp?._id || selectedCamp?.id || formData.campaignId || activeCampId;
      const finalTempleId = selectedTemple?._id || selectedTemple?.id || formData.templeId;
      const rawLocId = selectedTemple?.locationId?._id || selectedTemple?.locationId || formData.locationId;
      const finalLocId = (rawLocId && rawLocId !== 'All') ? rawLocId : undefined;

      const payload = {
        campaignId: finalCampId,
        campaignTitle: selectedCamp ? selectedCamp.title : formData.campaignTitle,
        templeId: finalTempleId,
        templeName: selectedTemple ? selectedTemple.name : formData.templeName,
        locationId: finalLocId,
        locationName: selectedTemple ? selectedTemple.locationName : formData.locationName,
        targetLevel: 'TEMPLE',
        books: sanitizedBooks,
        totalQty: modalCalculations.totalQty,
        totalLaxmi: modalCalculations.totalLaxmi,
        totalPoints: modalCalculations.totalPoints,
        remarks: formData.remarks || '',
        status: formData.status || 'Active'
      };

      if (editingTarget) {
        await api.put(`/targets/${editingTarget.id || editingTarget._id}`, payload);
        showAlert({
          title: 'Target Allocation Updated',
          message: `Book targets for "${payload.templeName}" (${payload.totalQty.toLocaleString()} books) updated successfully.`,
          type: 'success'
        });
      } else {
        await api.post('/targets', payload);
        showAlert({
          title: 'Target Allocated Successfully',
          message: `Book targets for "${payload.templeName}" (${payload.totalQty.toLocaleString()} books) have been allocated.`,
          type: 'success'
        });
      }

      await fetchPaginatedTargets(currentPage);
      setModalOpen(false);
    } catch (err) {
      console.error('Failed to submit target allocation:', err);
      setSubmitError(err.extractedMessage || err.message || 'Failed to save target allocation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Target Allocation
  const handleDeleteTarget = async (target) => {
    const tName = target.templeName || target.templeId?.name || 'this temple';
    const confirmed = await showConfirm({
      title: 'Delete Target Allocation?',
      message: `Are you sure you want to remove the book target quota (${(target.totalQty || 0).toLocaleString()} books) for "${tName}"?`,
      confirmText: 'Yes, Delete Target',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await api.delete(`/targets/${target.id || target._id}`);
      showAlert({
        title: 'Target Allocation Deleted',
        message: `Target for "${tName}" has been removed.`,
        type: 'success'
      });
      await fetchPaginatedTargets(currentPage);
    } catch (err) {
      showAlert({
        title: 'Delete Failed',
        message: err.extractedMessage || err.message || 'Failed to delete target allocation.',
        type: 'danger'
      });
    }
  };

  // Combine server-paginated targets or fallback to targets state strictly for TEMPLE level
  const displayTargets = useMemo(() => {
    return serverTargets.filter(t => t.targetLevel === 'TEMPLE' || (!t.targetLevel && !t.categoryId && !t.centerId && !t.devoteeId));
  }, [serverTargets]);

  // Grand KPI rollups (computed strictly for Temple targets across whole database)
  const grandRollup = useMemo(() => {
    let qty = 0;
    let laxmi = 0;
    let pts = 0;

    const sourceList = allTargetsForRollup.length > 0 ? allTargetsForRollup : displayTargets;
    sourceList.forEach(t => {
      qty += (Number(t.totalQty) || 0);
      laxmi += (Number(t.totalLaxmi) || 0);
      pts += (Number(t.totalPoints) || 0);
    });

    return { qty, laxmi, pts };
  }, [allTargetsForRollup, displayTargets]);

  // Master Goal (Books)
  const campaignMasterGoal = useMemo(() => {
    if (selectedCampObj) {
      return Number(selectedCampObj.targetTotalQty) || 0;
    }
    return campaigns.reduce((sum, c) => sum + (Number(c.targetTotalQty) || 0), 0);
  }, [selectedCampObj, campaigns]);

  // Master Goal (Laxmi)
  const campaignMasterLaxmi = useMemo(() => {
    if (selectedCampObj) {
      return Number(selectedCampObj.targetTotalLaxmi) || 0;
    }
    return campaigns.reduce((sum, c) => sum + (Number(c.targetTotalLaxmi) || 0), 0);
  }, [selectedCampObj, campaigns]);

  // National Achieved (Books)
  const campaignAchievedQty = useMemo(() => {
    if (selectedCampObj) {
      return Number(selectedCampObj.achievedQty) || 0;
    }
    return campaigns.reduce((sum, c) => sum + (Number(c.achievedQty) || 0), 0);
  }, [selectedCampObj, campaigns]);

  // National Achieved (Laxmi)
  const campaignAchievedLaxmi = useMemo(() => {
    if (selectedCampObj) {
      return Number(selectedCampObj.achievedLaxmi) || 0;
    }
    return campaigns.reduce((sum, c) => sum + (Number(c.achievedLaxmi) || 0), 0);
  }, [selectedCampObj, campaigns]);

  const grandPercent = campaignMasterGoal > 0 ? Math.round((campaignAchievedQty / campaignMasterGoal) * 100) : 0;
  const remainingQty = campaignMasterGoal - grandRollup.qty;

  const formatLaxmi = (amt) => {
    if (!amt || isNaN(amt)) return '₹0';
    if (amt >= 10000000) return `₹${(amt / 10000000).toFixed(2)} Cr`;
    if (amt >= 100000) return `₹${(amt / 100000).toFixed(2)} Lakh`;
    return `₹${amt.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-8 text-left pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-xs uppercase tracking-wider border border-saffron-300">
              Level 0 • National Quota Engine
            </span>
            <span className="text-xs text-slate-500 font-medium">National Target Distribution</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-cinzel mt-1">
            National Target Allocation & Book Quota Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Assign and manage transcendental book distribution targets by BBT literature title across all enrolled ISKCON temples.
          </p>
        </div>

        <button
          onClick={() => {
            fetchPaginatedTargets(currentPage);
            fetchAllTargetsRollup();
          }}
          className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer self-start sm:self-center shrink-0"
          title="Refresh from MongoDB"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Selected Campaign Context Strip (Shown when specific campaign is selected) */}
      {selectedCampObj && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-saffron-500/10 to-amber-500/10 border border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-saffron-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Flame className="w-4 h-4 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-saffron-900 uppercase font-mono">Selected Campaign:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  {selectedCampObj.status || 'Active'}
                </span>
                <span className="text-xs font-bold text-stone-900 font-cinzel">{selectedCampObj.title}</span>
              </div>
              {selectedCampObj.theme && (
                <p className="text-[11px] text-stone-600 mt-0.5">{selectedCampObj.theme}</p>
              )}
            </div>
          </div>
          {(selectedCampObj.startDate || selectedCampObj.endDate) && (
            <div className="text-right text-[11px] text-stone-500 font-mono">
              <span>Period: <strong>{selectedCampObj.startDate}</strong> to <strong>{selectedCampObj.endDate}</strong></span>
            </div>
          )}
        </div>
      )}

      {/* Summary KPI Cards (100% Dynamic) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: National Campaign Master Goal */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 font-mono block">
            {selectedCampObj ? 'Campaign Master Goal' : 'Total Pan-India Goal'}
          </span>
          <div className="text-2xl font-bold font-cinzel text-stone-900">
            {campaignMasterGoal.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <p className="text-xs text-stone-500 font-mono">
            Goal: <strong className="text-stone-800">{formatLaxmi(campaignMasterLaxmi)}</strong>
          </p>
        </div>

        {/* Card 2: Distributed to Temples */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 font-mono block">
            Distributed to Temples
          </span>
          <div className="text-2xl font-bold font-cinzel text-saffron-700">
            {grandRollup.qty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <p className="text-xs text-stone-500 font-mono">
            Allocated: <strong className="text-saffron-800">{formatLaxmi(grandRollup.laxmi)}</strong>
          </p>
        </div>

        {/* Card 3: Allocation Balance */}
        <div
          className={`p-5 rounded-2xl border shadow-xs space-y-1 ${
            remainingQty === 0
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
              : remainingQty > 0
              ? 'bg-amber-50/70 border-amber-300 text-amber-950'
              : 'bg-blue-50/70 border-blue-300 text-blue-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider font-mono block opacity-75">
            Allocation Balance
          </span>
          <div className="text-2xl font-bold font-cinzel">
            {remainingQty > 0 ? `${remainingQty.toLocaleString('en-IN')}` : remainingQty === 0 ? '0' : `+${Math.abs(remainingQty).toLocaleString('en-IN')}`}{' '}
            <span className="text-xs font-sans font-normal">books</span>
          </div>
          <p className="text-xs font-medium">
            {remainingQty === 0
              ? '✓ 100% Campaign Goal Allocated'
              : remainingQty > 0
              ? 'Remaining unassigned quota'
              : 'Stretch goal exceeded'}
          </p>
        </div>

        {/* Card 4: National Achieved (Live Rollup) */}
        <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 font-mono block">
            National Achieved
          </span>
          <div className="text-2xl font-bold font-cinzel text-emerald-800">
            {campaignAchievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-stone-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (campaignAchievedQty / (campaignMasterGoal || 1)) * 100)}%`
                }}
              />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 font-mono">
              {grandPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* Action, Filter and Search Toolbar */}
      <div className="bg-white rounded-2xl border border-amber-200 shadow-xs p-4 sm:p-5 space-y-4">
        {/* Row 1: Action Header with Title & "+ Allocate New Target" Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
          <div>
            <h2 className="font-cinzel font-bold text-base sm:text-lg text-stone-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-saffron-700" />
              Temple Target Allocations ({totalItems})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Supervise quota allocations per ISKCON temple, book-wise breakdown, and fulfillment tracking.
            </p>
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-500 hover:to-amber-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-saffron-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Allocate New Target</span>
          </button>
        </div>

        {/* Row 2: Search & Filter Controls (Clean responsive row, zero overlap) */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search temple name, territory..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
            />
          </div>

          {/* Searchable Campaign Dropdown */}
          <div className="w-full md:w-64 shrink-0">
            <SearchableSelect
              value={selectedCampaignId}
              onChange={(val) => {
                setSelectedCampaignId(val);
                setCurrentPage(1);
              }}
              options={campaignOptions}
              placeholder="Filter Campaign"
              searchPlaceholder="Search campaign..."
            />
          </div>

          {/* Territory Filter */}
          <div className="w-full md:w-48 shrink-0">
            <select
              value={selectedLocationId}
              onChange={(e) => {
                setSelectedLocationId(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-saffron-500 bg-white cursor-pointer truncate"
            >
              <option value="All">All Territories ({locations.length})</option>
              {locations.map((loc) => (
                <option key={loc.id || loc._id} value={loc.id || loc._id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Campaign Literature Target Breakdown Card */}
      {selectedCampObj && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-[10px] uppercase border border-saffron-300">
                  Campaign Literature Matrix
                </span>
                <span className="text-xs font-semibold text-slate-700">{selectedCampObj.title}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Literature targets and allocated quotas across enrolled temples for this campaign.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                Master Target: {Number(selectedCampObj.targetTotalQty || 0).toLocaleString()} Books
              </span>
            </div>
          </div>

          {/* Books Quota Grid */}
          {campaignMatrixBooks && campaignMatrixBooks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {campaignMatrixBooks.map((bd, idx) => {
                const allocated = campaignBookAllocations[bd.code] || 0;
                const remaining = Math.max(0, (bd.qty || 0) - allocated);
                const percent = bd.qty > 0 ? Math.min(100, Math.round((allocated / bd.qty) * 100)) : 0;
                return (
                  <div key={idx} className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 truncate font-cinzel">
                          {bd.title}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                          <span className="px-1.5 py-0.2 rounded bg-saffron-100 text-saffron-900 font-bold">{bd.code}</span>
                          <span>• {bd.language}</span>
                          <span>• ₹{bd.laxmiPrice || bd.mrp}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold shrink-0 ${
                        remaining === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {remaining === 0 ? '100% Allocated' : `${remaining.toLocaleString()} left`}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-500">Allocated: <strong className="text-saffron-800">{allocated.toLocaleString()}</strong></span>
                        <span className="text-slate-500">Target: <strong className="text-slate-800">{(bd.qty || 0).toLocaleString()}</strong></span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-saffron-600 h-full rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 text-xs text-amber-900">
              This campaign has a consolidated target of {Number(selectedCampObj.targetTotalQty || 0).toLocaleString()} books. 
              To assign specific quotas per BBT literature title (like Bhagavad Gita Bengali, Hindi, English), click <strong>Campaigns</strong> in the menu and edit this campaign.
            </div>
          )}
        </div>
      )}

      {/* Targets Data Table */}
      <div className="luxury-card rounded-3xl bg-white border border-amber-200 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3.5 px-4 font-bold">Temple & Territory</th>
                <th className="py-3.5 px-4 font-bold">Campaign</th>
                <th className="py-3.5 px-4 font-bold">Book-Wise Allocation Breakdown</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Books</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Laxmi (₹)</th>
                <th className="py-3.5 px-4 font-bold text-center">SRS Score</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold text-right pr-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-slate-700">
              {displayTargets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2 py-4">
                        <Loader2 className="w-5 h-5 animate-spin text-saffron-600" />
                        <span>Loading target allocations from server...</span>
                      </div>
                    ) : (
                      'No target allocation records found. Click "+ Allocate New Target" to assign quotas.'
                    )}
                  </td>
                </tr>
              ) : (
                displayTargets.map(target => {
                  const tName = target.templeName || target.templeId?.name || 'ISKCON Temple';
                  const locName = target.locationName || target.templeId?.locationName || 'Zone Territory';
                  const books = target.books || {};

                  return (
                    <tr key={target.id || target._id} className="hover:bg-amber-50/40 transition-colors">
                      
                      {/* Temple Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-saffron-600 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{tName}</div>
                            <span className="text-[10px] text-slate-400 font-mono">{locName}</span>
                          </div>
                        </div>
                      </td>

                      {/* Campaign */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block text-xs font-serif">
                          {(typeof target.campaignId === 'object' && target.campaignId?.title) || target.campaignTitle || 'Srila Prabhupada Gita Marathon 2026'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {typeof target.campaignId === 'object'
                            ? (target.campaignId?._id || target.campaignId?.id || '')
                            : (target.campaignId || '')}
                        </span>
                      </td>

                      {/* Book Breakdown Chips */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-md">
                          {Object.entries(books).filter(([_, bQty]) => Number(bQty) > 0).length === 0 ? (
                            <span className="text-[10px] text-slate-400 italic">No book quota specified</span>
                          ) : (
                            Object.entries(books).map(([bCode, bQty]) => {
                              if (!bQty || Number(bQty) <= 0) return null;
                              return (
                                <span
                                  key={bCode}
                                  className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-[10px] font-bold"
                                >
                                  {bCode}: <strong className="text-saffron-800">{Number(bQty).toLocaleString()}</strong>
                                </span>
                              );
                            })
                          )}
                        </div>
                      </td>

                      {/* Total Qty */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-saffron-700 text-sm">
                        {(target.totalQty || 0).toLocaleString()}
                      </td>

                      {/* Total Laxmi */}
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900">
                        ₹{(target.totalLaxmi || 0).toLocaleString()}
                      </td>

                      {/* SRS Points */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold font-mono text-xs">
                          {(target.totalPoints || 0).toLocaleString()} pt
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          target.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {target.status || 'Active'}
                        </span>
                      </td>

                      {/* Actions: Edit & Delete */}
                      <td className="py-3.5 px-4 text-right pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(target)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-saffron-700 hover:bg-amber-100 transition-colors cursor-pointer"
                            title="Edit Target Allocation"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteTarget(target)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Target Allocation"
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
            fetchPaginatedTargets(p);
          }}
          isLoading={isLoading}
        />
      </div>

      {/* ================= ALLOCATE / EDIT TARGET MODAL FORM ================= */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden p-3 sm:p-6 bg-black/60 backdrop-blur-xs flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-3xl border border-amber-300 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-amber-100 bg-amber-50/50 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-saffron-500/10 rounded-xl text-saffron-600 border border-saffron-500/20">
                    <Layers className="w-5 h-5 text-saffron-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-cinzel">
                      {editingTarget ? 'Edit Book-Wise Target Allocation' : 'Allocate New Book-Wise Target'}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Specify exact quotas for each BBT literature title and calculate Laxmi commitments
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

              {/* Form with internal scroll */}
              <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 sm:p-7 space-y-4 overflow-y-auto overflow-x-hidden flex-1 custom-modal-scroll">
                  
                  {/* Dynamic Error Banner */}
                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Failed to Save Target</strong>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  {/* Campaign Selector */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Sankirtan Campaign *</label>
                    <select
                      value={formData.campaignId}
                      onChange={(e) => setFormData({ ...formData, campaignId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
                    >
                      {campaigns.map(c => (
                        <option key={c.id || c._id} value={c.id || c._id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* Step 1 & Step 2 Side-by-Side Searchable Selects */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Zone / Territory Selector (Step 1) */}
                    <SearchableSelect
                      label="Step 1: Select Zone / Territory"
                      required
                      value={modalSelectedZone}
                      onChange={handleModalZoneChange}
                      searchPlaceholder="Search zone name, territory, state (Live API)..."
                      placeholder="Select a Zone / Territory"
                      options={zoneOptions}
                      onSearch={handleZoneSearch}
                      isLoading={isSearchingZones}
                    />

                    {/* ISKCON Temple Selector (Step 2) */}
                    <SearchableSelect
                      label="Step 2: Search & Select ISKCON Temple"
                      required
                      value={formData.templeId}
                      onChange={handleModalTempleChange}
                      searchPlaceholder="Search temple name, short code (DEL-EOK), city or president (Live API)..."
                      placeholder="Select an ISKCON Temple"
                      options={templeOptions}
                      onSearch={handleTempleSearch}
                      isLoading={isSearchingTemples}
                    />
                  </div>

                  {/* Book-Wise Allocation Inputs Section */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-amber-200">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-saffron-900 font-mono block">
                          Allocate Quota By Book Name
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">Set quota for 1 book or distribute across multiple</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={handleAutoFillAllRemaining}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-[10px] font-bold text-emerald-900 hover:bg-emerald-200 transition-colors cursor-pointer"
                          title="Auto-fills all books with the remaining unallocated campaign quota"
                        >
                          Auto-fill Remaining Quotas
                        </button>
                        <button
                          type="button"
                          onClick={handleClearAllBooks}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 text-[10px] font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          Clear All (0)
                        </button>
                        <button
                          type="button"
                          onClick={handleAutoDistribute}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-[10px] font-bold text-amber-900 hover:bg-amber-200 transition-colors cursor-pointer"
                        >
                          Auto Suggest
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                      {modalBooksList.map(book => {
                        const rawCount = formData.books[book.code];
                        const count = (rawCount !== undefined && rawCount !== null) ? rawCount : '';
                        
                        const modalCamp = campaigns.find(c => (c.id || c._id) === formData.campaignId) || activeCampData || currentCampaign;
                        const campQuota = modalCamp?.books?.[book.code] || 0;
                        const allocated = campaignBookAllocations[book.code] || 0;
                        const remaining = Math.max(0, campQuota - allocated);
                        const isInCampaign = campQuota > 0;

                        return (
                          <div 
                            key={book.code}
                            className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                              isInCampaign 
                                ? 'bg-amber-50/70 border-saffron-300 ring-1 ring-saffron-200/50' 
                                : 'bg-slate-50/60 border-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <span className="text-xs font-bold text-slate-900 block truncate font-cinzel">
                                {book.title}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                                <span className={`px-1.5 py-0.2 rounded font-bold ${isInCampaign ? 'bg-saffron-100 text-saffron-900' : 'bg-slate-200 text-slate-700'}`}>
                                  {book.code}
                                </span>
                                <span>• ₹{book.laxmiPrice || book.mrp}</span>
                                <span>• {book.points} pt</span>
                              </div>

                              {isInCampaign && (
                                <div className="flex items-center gap-2 mt-1 text-[9px] font-mono">
                                  <span className="text-slate-500">Camp: <strong className="text-slate-700">{campQuota.toLocaleString()}</strong></span>
                                  <span className="text-amber-800">Bal: <strong className="text-amber-950 font-bold">{remaining.toLocaleString()}</strong></span>
                                  {remaining > 0 && Number(count) !== remaining && (
                                    <button
                                      type="button"
                                      onClick={() => handleFormBookQtyChange(book.code, remaining)}
                                      className="text-saffron-700 hover:text-saffron-900 underline font-sans text-[9px]"
                                    >
                                      Use Bal
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            <input
                              type="number"
                              min="0"
                              value={count}
                              onChange={(e) => handleFormBookQtyChange(book.code, e.target.value)}
                              placeholder="0"
                              className="w-24 px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-mono font-bold text-right text-slate-900 focus:outline-none focus:border-saffron-500 bg-white"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Auto-Calculations Summary Box */}
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-saffron-950 font-mono">
                      <span>LIVE TARGET ROLLUP:</span>
                      <span className="text-emerald-800">{modalCalculations.totalPoints.toLocaleString()} Projected Points</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pt-1 border-t border-amber-200">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Books</span>
                        <span className="text-lg font-mono font-extrabold text-saffron-900">
                          {modalCalculations.totalQty.toLocaleString()} Books
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Laxmi (₹)</span>
                        <span className="text-lg font-mono font-extrabold text-slate-900">
                          ₹{modalCalculations.totalLaxmi.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Remarks & Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Allocation Notes / Remarks</label>
                      <input
                        type="text"
                        value={formData.remarks}
                        onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                        placeholder="e.g. Approved by National Sankirtan Board"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Target Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500 bg-white cursor-pointer"
                      >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                  </div>

                </div>

                {/* Fixed Modal Footer */}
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
                        <span>Saving Target...</span>
                      </>
                    ) : editingTarget ? (
                      <>
                        <Edit3 className="w-4 h-4" />
                        <span>Update Target Allocation</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Confirm & Allocate Target</span>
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
