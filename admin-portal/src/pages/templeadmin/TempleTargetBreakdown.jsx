import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Layers,
  Save,
  BookOpen,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Flame,
  ArrowRight,
  RefreshCw,
  Edit3,
  Trash2,
  Loader2,
  Check,
  Plus,
  Building2,
  MapPin,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function TempleTargetBreakdown() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [categories, setCategories] = useState([]);
  const [serverTargets, setServerTargets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingTarget, setEditingTarget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Allocations mapping & saving states
  const [allocations, setAllocations] = useState({});
  const [savingCatId, setSavingCatId] = useState(null);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Searchable categories for Modal target allocation
  const [modalCategories, setModalCategories] = useState([]);
  const [isSearchingCategories, setIsSearchingCategories] = useState(false);

  const handleCategorySearch = useCallback(async (query = '') => {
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
      setModalCategories(list);
    } catch (e) {
      console.error('Failed to search categories:', e);
    } finally {
      setIsSearchingCategories(false);
    }
  }, [currentUser?.templeId]);

  const categoryOptions = useMemo(() => {
    const list = modalCategories.length > 0 ? modalCategories : categories;
    return list.map((c) => ({
      value: c._id || c.id,
      label: c.name,
      subtext: `Coordinator: ${c.coordinatorName || 'Admin'}`,
      badge: c.code
    }));
  }, [modalCategories, categories]);

  // Master Temple Target & Campaign Filters
  const [masterTargetQty, setMasterTargetQty] = useState(0);
  const [masterTargetLaxmi, setMasterTargetLaxmi] = useState(0);
  const [templeAchievedQty, setTempleAchievedQty] = useState(0);
  const [templeAchievedLaxmi, setTempleAchievedLaxmi] = useState(0);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [campaign, setCampaign] = useState(null);

  // Campaign options for SearchableSelect
  const campaignOptions = useMemo(() => {
    return [
      {
        value: 'All',
        label: 'All Campaigns',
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

  // Master Books dynamically fetched from Backend
  const [masterBooks, setMasterBooks] = useState([]);
  const [templeTargetBooks, setTempleTargetBooks] = useState({});
  const [allCategoryTargets, setAllCategoryTargets] = useState([]);

  useEffect(() => {
    api.get('/books?limit=all', { skipLoader: true })
      .then(res => {
        if (res?.data?.data?.books) setMasterBooks(res.data.data.books);
      })
      .catch(() => {});
  }, []);

  const activeBooks = useMemo(() => {
    const list = masterBooks.filter(b => b.status === 'Active');
    return list.length > 0 ? list : masterBooks;
  }, [masterBooks]);

  // Fetch Master Target, Categories & Server Targets
  const fetchTargetBreakdown = useCallback(async (page = 1) => {
    try {
      setLoading(true);

      // 1. Fetch Campaigns list and select active/chosen campaign
      let currentCamp = null;
      try {
        const campRes = await api.get('/campaigns', { params: { limit: 50 }, skipLoader: true });
        const cList = campRes.data?.data?.campaigns || [];
        setCampaigns(cList);
        if (cList.length > 0) {
          if (selectedCampaignId === 'All') {
            currentCamp = cList.find(c => c.status === 'Active') || cList[0];
          } else {
            currentCamp = cList.find(c => (c._id || c.id) === selectedCampaignId) || cList[0];
          }
          setCampaign(currentCamp);
        }
      } catch (e) {}

      // 2. Fetch Temple Target & live achieved numbers strictly from /targets for this Temple and Campaign
      try {
        const tmpId = typeof currentUser?.templeId === 'object' ? (currentUser.templeId?._id || currentUser.templeId?.id) : currentUser?.templeId;
        if (tmpId) {
          const tParams = {
            targetLevel: 'TEMPLE',
            templeId: tmpId,
            limit: 50
          };
          if (selectedCampaignId && selectedCampaignId !== 'All') {
            tParams.campaignId = selectedCampaignId;
          }
          const tRes = await api.get('/targets', { params: tParams, skipLoader: true });
          const targets = (tRes.data?.data?.targets || []).filter(t => (t.totalQty || 0) > 0);
          if (targets.length > 0) {
            let tQty = 0;
            let tLaxmi = 0;
            let aQty = 0;
            let aLaxmi = 0;
            const tBooks = {};
            targets.forEach(t => {
              tQty += (t.totalQty || 0);
              tLaxmi += (t.totalLaxmi || 0);
              aQty += (t.achievedQty || 0);
              aLaxmi += (t.achievedLaxmi || 0);
              if (t.books) {
                Object.entries(t.books).forEach(([code, qty]) => {
                  tBooks[code] = (tBooks[code] || 0) + (Number(qty) || 0);
                });
              }
            });
            setMasterTargetQty(tQty);
            setMasterTargetLaxmi(tLaxmi);
            setTempleAchievedQty(aQty);
            setTempleAchievedLaxmi(aLaxmi);
            setTempleTargetBooks(tBooks);
          } else {
            setMasterTargetQty(0);
            setMasterTargetLaxmi(0);
            setTempleAchievedQty(0);
            setTempleAchievedLaxmi(0);
            setTempleTargetBooks({});
          }
        } else {
          setMasterTargetQty(0);
          setMasterTargetLaxmi(0);
          setTempleAchievedQty(0);
          setTempleAchievedLaxmi(0);
          setTempleTargetBooks({});
        }
      } catch (e) {
        setMasterTargetQty(0);
        setMasterTargetLaxmi(0);
        setTempleAchievedQty(0);
        setTempleAchievedLaxmi(0);
        setTempleTargetBooks({});
      }

      // 2b. Fetch all CATEGORY level targets for rollup allocation calculations
      try {
        const catTargetsRes = await api.get('/targets', {
          params: {
            limit: 'all',
            targetLevel: 'CATEGORY',
            templeId: currentUser?.templeId?._id || currentUser?.templeId,
            campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined
          },
          skipLoader: true
        });
        setAllCategoryTargets(catTargetsRes.data?.data?.targets || []);
      } catch (e) {
        setAllCategoryTargets([]);
      }

      // 3. Fetch categories for modal dropdown
      try {
        const catRes = await api.get('/categories', {
          params: {
            limit: 100,
            templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
          },
          skipLoader: true
        });
        setCategories(catRes.data?.data?.categories || []);
      } catch (e) {}

      // 4. Fetch actual target allocations strictly for CATEGORY level
      const params = {
        page,
        limit: 10,
        targetLevel: 'CATEGORY',
        search: searchTerm.trim() || undefined,
        templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        params.campaignId = selectedCampaignId;
      }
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
      console.error('Failed to load target breakdown:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser, searchTerm, selectedCampaignId]);

  useEffect(() => {
    fetchTargetBreakdown(currentPage);
  }, [currentPage, searchTerm, selectedCampaignId, fetchTargetBreakdown]);

  const handleBookQtyChange = (catId, bookKey, val) => {
    const bookQty = Math.max(0, Number(val) || 0);
    const current = allocations[catId] || {
      bgHindi: 0,
      bgEnglish: 0,
      krishnaBook: 0,
      others: 0
    };
    const updated = { ...current, [bookKey]: bookQty };
    const newTotal = updated.bgHindi + updated.bgEnglish + updated.krishnaBook + updated.others;
    const estLaxmi =
      updated.bgHindi * 250 +
      updated.bgEnglish * 250 +
      updated.krishnaBook * 400 +
      updated.others * 100;

    setAllocations({
      ...allocations,
      [catId]: {
        ...updated,
        targetQty: newTotal,
        targetLaxmi: estLaxmi
      }
    });
  };

  // Save single category allocation
  const handleSaveCategory = async (catId) => {
    const data = allocations[catId];
    if (!data) return;

    try {
      setSavingCatId(catId);
      await api.put(`/categories/${catId}`, {
        targetQty: data.targetQty,
        targetLaxmi: data.targetLaxmi,
        bookTargets: {
          bgHindi: data.bgHindi,
          bgEnglish: data.bgEnglish,
          krishnaBook: data.krishnaBook,
          others: data.others
        }
      });

      // Sync cascading target record with campaign reference
      await api.post('/targets', {
        campaignId: campaign?._id || campaign?.id,
        campaignTitle: campaign?.title || 'Srila Prabhupada Gita Marathon 2026',
        templeId: currentUser?.templeId,
        categoryId: catId,
        targetLevel: 'CATEGORY',
        totalQty: data.targetQty,
        totalLaxmi: data.targetLaxmi,
        books: {
          'BG-HI': data.bgHindi,
          'BG-EN': data.bgEnglish,
          'KB-HI': data.krishnaBook,
          'SM-BBD': data.others
        }
      });

      showAlert({
        title: 'Category Quota Allocated',
        message: 'Preaching Wing quota and cascading Target record successfully updated in database.',
        type: 'success'
      });
      await fetchTargetBreakdown(currentPage);
    } catch (err) {
      showAlert({
        title: 'Error',
        message: err.response?.data?.message || err.message || 'Failed to update category quota.',
        type: 'error'
      });
    } finally {
      setSavingCatId(null);
    }
  };

  // Save all allocations on current page
  const handleSaveAll = async () => {
    try {
      setIsSavingAll(true);
      const catIds = Object.keys(allocations);
      for (const catId of catIds) {
        const data = allocations[catId];
        await api.put(`/categories/${catId}`, {
          targetQty: data.targetQty,
          targetLaxmi: data.targetLaxmi,
          bookTargets: {
            bgHindi: data.bgHindi,
            bgEnglish: data.bgEnglish,
            krishnaBook: data.krishnaBook,
            others: data.others
          }
        });

        await api.post('/targets', {
          campaignId: campaign?._id || campaign?.id,
          campaignTitle: campaign?.title || 'Srila Prabhupada Gita Marathon 2026',
          templeId: currentUser?.templeId,
          categoryId: catId,
          targetLevel: 'CATEGORY',
          totalQty: data.targetQty,
          totalLaxmi: data.targetLaxmi,
          books: {
            'BG-HI': data.bgHindi,
            'BG-EN': data.bgEnglish,
            'KB-HI': data.krishnaBook,
            'SM-BBD': data.others
          }
        });
      }

      setSavedSuccess(true);
      showAlert({
        title: 'All Quotas Saved',
        message: 'All preaching wing quotas saved and synchronized across the cascading hierarchy.',
        type: 'success'
      });
      setTimeout(() => setSavedSuccess(false), 3000);
      await fetchTargetBreakdown(currentPage);
    } catch (err) {
      showAlert({
        title: 'Error',
        message: err.response?.data?.message || err.message || 'Failed to save all allocations.',
        type: 'error'
      });
    } finally {
      setIsSavingAll(false);
    }
  };

  // Target Allocation Modal State (Similar to Super Admin form)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState(null);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [modalFormData, setModalFormData] = useState({
    campaignId: '',
    categoryId: '',
    books: {},
    remarks: ''
  });

  // Category allocation sums per book across all categories
  const categoryBookAllocations = useMemo(() => {
    const allocated = {};
    allCategoryTargets.forEach(t => {
      if (t.books) {
        Object.entries(t.books).forEach(([code, qty]) => {
          allocated[code] = (allocated[code] || 0) + (Number(qty) || 0);
        });
      }
    });
    return allocated;
  }, [allCategoryTargets]);

  // Temple remaining unallocated balance per book
  const templeRemainingBooks = useMemo(() => {
    const remaining = {};
    activeBooks.forEach(b => {
      const templeQuota = templeTargetBooks[b.code] !== undefined 
        ? templeTargetBooks[b.code] 
        : (campaign?.books?.[b.code] || 0);
      const allocated = categoryBookAllocations[b.code] || 0;
      remaining[b.code] = Math.max(0, templeQuota - allocated);
    });
    return remaining;
  }, [activeBooks, templeTargetBooks, categoryBookAllocations, campaign]);

  const handleOpenAddModal = () => {
    setEditingTarget(null);
    const firstCat = categories[0];
    const firstId = firstCat ? (firstCat._id || firstCat.id) : '';
    const activeCampId = selectedCampaignId !== 'All' ? selectedCampaignId : (campaign?._id || campaign?.id || campaigns[0]?._id || campaigns[0]?.id || '');
    
    // Auto-fill each book with the remaining unallocated quota from Temple's master quota!
    const defaultBooks = {};
    activeBooks.forEach(b => {
      defaultBooks[b.code] = templeRemainingBooks[b.code] || 0;
    });

    setModalFormData({
      campaignId: activeCampId,
      categoryId: firstId,
      books: defaultBooks,
      remarks: ''
    });
    setModalOpen(true);
    handleCategorySearch('');
  };

  const handleAutoFillRemaining = () => {
    setModalFormData(prev => ({
      ...prev,
      books: { ...templeRemainingBooks }
    }));
  };

  const handleClearModalBooks = () => {
    const cleared = {};
    activeBooks.forEach(b => {
      cleared[b.code] = 0;
    });
    setModalFormData(prev => ({
      ...prev,
      books: cleared
    }));
  };

  const handleAutoDistribute = () => {
    const base = masterTargetQty > 0 ? Math.round(masterTargetQty / Math.max(1, categories.length)) : 1000;
    const distributed = {};
    activeBooks.forEach(b => {
      if (b.code === 'BG-HI') distributed[b.code] = Math.round(base * 0.40);
      else if (b.code === 'BG-EN') distributed[b.code] = Math.round(base * 0.20);
      else if (b.code.startsWith('BG-')) distributed[b.code] = Math.round(base * 0.05);
      else if (b.code.startsWith('KB-')) distributed[b.code] = Math.round(base * 0.10);
      else distributed[b.code] = Math.round(base * 0.05);
    });
    setModalFormData(prev => ({
      ...prev,
      books: distributed
    }));
  };

  const handleOpenEditModal = (target) => {
    setEditingTarget(target);
    const catId = target.categoryId?._id || target.categoryId?.id || target.categoryId || '';
    const campId = target.campaignId?._id || target.campaignId?.id || target.campaignId || campaign?._id || campaign?.id || '';
    const targetBooks = target.books || {};
    const bookMap = {};
    activeBooks.forEach(b => {
      bookMap[b.code] = (targetBooks[b.code] !== undefined)
        ? targetBooks[b.code]
        : (b.code === 'BG-HI' ? (targetBooks.bgHindi || 0) : b.code === 'BG-EN' ? (targetBooks.bgEnglish || 0) : b.code === 'KB-HI' ? (targetBooks.krishnaBook || 0) : b.code === 'SM-BBD' ? (targetBooks.others || 0) : 0);
    });
    setModalFormData({
      campaignId: campId,
      categoryId: catId,
      books: bookMap,
      remarks: target.remarks || ''
    });
    setModalOpen(true);
    handleCategorySearch('');
  };

  const handleFormBookQtyChange = (bookCode, val) => {
    const cleanVal = val === '' ? '' : Math.max(0, parseInt(val, 10) || 0);
    setModalFormData(prev => ({
      ...prev,
      books: {
        ...prev.books,
        [bookCode]: cleanVal
      }
    }));
  };

  const handleModalCategorySelect = (catId) => {
    setModalFormData((prev) => ({
      ...prev,
      categoryId: catId
    }));
  };

  const modalCalculations = useMemo(() => {
    let qty = 0;
    let laxmi = 0;
    let pts = 0;
    activeBooks.forEach(b => {
      const count = Number(modalFormData.books?.[b.code]) || 0;
      qty += count;
      laxmi += count * (b.laxmiPrice || b.mrp || 250);
      pts += count * (b.points || 1.0);
    });
    return { totalQty: qty, totalLaxmi: laxmi, totalPoints: pts };
  }, [modalFormData.books, activeBooks]);

  // Dynamic filter: only show books that have target for this Temple (or currently in form)
  const modalBooksList = useMemo(() => {
    const targetBooks = activeBooks.filter(b => {
      const quota = templeTargetBooks[b.code] !== undefined 
        ? templeTargetBooks[b.code] 
        : (campaign?.books?.[b.code] || 0);
      const inForm = Number(modalFormData.books?.[b.code]) > 0;
      return quota > 0 || inForm;
    });
    return targetBooks.length > 0 ? targetBooks : activeBooks;
  }, [activeBooks, templeTargetBooks, campaign, modalFormData.books]);

  const modalTotalQty = modalCalculations.totalQty;
  const modalTotalLaxmi = modalCalculations.totalLaxmi;

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modalFormData.categoryId) {
      showAlert({ title: 'Error', message: 'Please select a preaching wing', type: 'error' });
      return;
    }
    if (modalTotalQty <= 0) {
      showAlert({ title: 'Validation Warning', message: 'Please allocate a target quantity of at least 1 book.', type: 'warning' });
      return;
    }
    try {
      setIsSubmittingModal(true);
      const catId = modalFormData.categoryId;
      const totalQty = modalTotalQty;
      const totalLaxmi = modalTotalLaxmi;
      const selectedCat = (categories.length > 0 ? categories : modalCategories).find(c => (c._id || c.id) === catId);
      const chosenCamp = campaigns.find(c => (c._id || c.id) === modalFormData.campaignId) || campaign;

      // Sanitize books object
      const sanitizedBooks = {};
      activeBooks.forEach(b => {
        const val = Number(modalFormData.books?.[b.code]) || 0;
        if (val > 0) sanitizedBooks[b.code] = val;
      });

      const payload = {
        campaignId: chosenCamp?._id || chosenCamp?.id || modalFormData.campaignId || campaign?._id || campaign?.id,
        campaignTitle: chosenCamp?.title || campaign?.title || 'Srila Prabhupada Gita Marathon 2026',
        templeId: currentUser?.templeId?._id || currentUser?.templeId,
        categoryId: catId,
        categoryName: selectedCat?.name || modalFormData.categoryName,
        targetLevel: 'CATEGORY',
        totalQty,
        totalLaxmi,
        totalPoints: modalCalculations.totalPoints,
        books: sanitizedBooks,
        remarks: modalFormData.remarks || undefined
      };

      if (editingTarget) {
        await api.put(`/targets/${editingTarget._id || editingTarget.id}`, payload);
      } else {
        await api.post('/targets', payload);
      }

      await api.put(`/categories/${catId}`, {
        targetQty: totalQty,
        targetLaxmi: totalLaxmi,
        bookTargets: sanitizedBooks
      });

      showAlert({
        title: editingTarget ? 'Target Allocation Updated' : 'Quota Allocated',
        message: `Category target (${totalQty.toLocaleString()} books) saved successfully!`,
        type: 'success'
      });
      setModalOpen(false);
      setEditingTarget(null);
      await fetchTargetBreakdown(currentPage);
    } catch (err) {
      showAlert({
        title: 'Allocation Error',
        message: err.response?.data?.message || err.message || 'Failed to save target quota.',
        type: 'error'
      });
    } finally {
      setIsSubmittingModal(false);
    }
  };

  // Handle Delete Target Allocation
  const handleDeleteTarget = async (target) => {
    const catName = target.categoryName || target.categoryId?.name || 'this category';
    const qty = target.totalQty || 0;

    const confirmed = await showConfirm({
      title: 'Delete Target Allocation?',
      message: `Are you sure you want to remove the book target quota (${qty.toLocaleString()} books) for "${catName}"? This will delete the target allocation from the list and leave the category safely onboarded.`,
      confirmText: 'Yes, Delete Target',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await api.delete(`/targets/${target._id || target.id}`);

      const catId = target.categoryId?._id || target.categoryId?.id || target.categoryId;
      if (catId) {
        await api.put(`/categories/${catId}`, {
          targetQty: 0,
          targetLaxmi: 0,
          bookTargets: {}
        });
      }

      showAlert({
        title: 'Target Allocation Deleted',
        message: `Target allocation for "${catName}" has been removed from the list.`,
        type: 'success'
      });
      await fetchTargetBreakdown(currentPage);
    } catch (err) {
      showAlert({
        title: 'Error',
        message: err.response?.data?.message || err.message || 'Failed to delete target allocation.',
        type: 'error'
      });
    }
  };

  // Rollups across currently loaded server targets
  const displayTargets = useMemo(() => {
    return serverTargets.filter(t => (t.totalQty || 0) > 0);
  }, [serverTargets]);

  const totalAllocatedQty = useMemo(() => {
    return displayTargets.reduce((acc, t) => acc + (t.totalQty || 0), 0);
  }, [displayTargets]);

  const totalAllocatedLaxmi = useMemo(() => {
    return displayTargets.reduce((acc, t) => acc + (t.totalLaxmi || 0), 0);
  }, [displayTargets]);
  const qtyDiff = totalAllocatedQty - masterTargetQty;

  return (
    <div className="space-y-8 pb-12 text-left">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider font-mono">
              <Layers className="w-3.5 h-3.5 text-saffron-600" />
              Level 1 Target Breakdown Matrix
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-stone-700 text-xs font-semibold font-mono">
              <Building2 className="w-3.5 h-3.5 text-amber-700" />
              Temple: <strong className="text-stone-900 font-bold">{currentUser?.templeName || currentUser?.temple || 'Temple Admin'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-stone-700 text-xs font-semibold font-mono">
              <MapPin className="w-3.5 h-3.5 text-saffron-600" />
              Zone: <strong className="text-stone-900 font-bold">{currentUser?.zoneName || currentUser?.locationName || currentUser?.location || 'Zone'}</strong>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Category Target Allocation Matrix
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Subdivide the Temple Master Quota across youth wings (BACE, IYF), congregation, and brahmachari ashrams with book-wise breakdown.
          </p>
        </div>

        <button
          onClick={() => fetchTargetBreakdown(currentPage)}
          className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer self-start sm:self-center shrink-0"
          title="Refresh from MongoDB"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Selected Campaign Info Banner (Shown when specific campaign is selected) */}
      {selectedCampaignId !== 'All' && campaign && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-saffron-500/10 to-amber-500/15 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-saffron-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Flame className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-saffron-900 uppercase font-mono">Selected Campaign:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  {campaign.status}
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 font-serif">{campaign.title}</h2>
              <p className="text-xs text-slate-600">{campaign.theme || 'Srila Prabhupada Marathon'}</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-600 font-mono">
            <span>Period: <strong>{campaign.startDate}</strong> to <strong>{campaign.endDate}</strong></span>
          </div>
        </div>
      )}

      {/* Target Balance Comparison Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 shadow-xs space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono block">
            Temple Master Quota
          </span>
          <div className="text-2xl font-bold font-cinzel text-stone-900">
            {masterTargetQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <p className="text-xs text-stone-500 font-mono">
            Laxmi Target: <strong className="text-stone-800">₹{(masterTargetLaxmi / 10000000).toFixed(2)} Cr</strong>
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 shadow-xs space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono block">
            Total Allocated (Wings)
          </span>
          <div className="text-2xl font-bold font-cinzel text-saffron-700">
            {totalAllocatedQty.toLocaleString('en-IN')} <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <p className="text-xs text-stone-500 font-mono">
            Allocated: <strong className="text-saffron-800">₹{(totalAllocatedLaxmi / 10000000).toFixed(2)} Cr</strong>
          </p>
        </div>

        <div
          className={`rounded-2xl p-4 sm:p-5 border shadow-xs space-y-1.5 ${
            qtyDiff === 0
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
              : qtyDiff > 0
              ? 'bg-blue-50/70 border-blue-300 text-blue-950'
              : 'bg-amber-50/70 border-amber-300 text-amber-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider font-mono block opacity-75">
            Allocation Balance
          </span>
          <div className="text-2xl font-bold font-cinzel">
            {qtyDiff > 0 ? `+${qtyDiff.toLocaleString('en-IN')}` : qtyDiff.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal">books</span>
          </div>
          <p className="text-xs font-medium">
            {qtyDiff === 0
              ? '✓ Balanced with Temple Target'
              : qtyDiff > 0
              ? 'Over-allocated (+stretch goal)'
              : 'Under-allocated (unassigned)'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 font-mono block">
            Temple Total Achieved
          </span>
          <div className="text-2xl font-bold font-cinzel text-emerald-800">
            {templeAchievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-stone-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (templeAchievedQty / (masterTargetQty || 1)) * 100)}%`
                }}
              />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 font-mono">
              {((templeAchievedQty / (masterTargetQty || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Temple Literature Quota Breakdown Matrix */}
      {selectedCampaignId !== 'All' && campaign && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-[10px] uppercase border border-saffron-300">
                  Temple Literature Matrix
                </span>
                <span className="text-xs font-semibold text-slate-700">{campaign.title}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Literature targets assigned to this temple and remaining balances to allocate to preaching wings/categories.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                Temple Goal: {masterTargetQty.toLocaleString()} Books
              </span>
            </div>
          </div>

          {/* Books Quota Grid */}
          {activeBooks.filter(b => (templeTargetBooks[b.code] || 0) > 0 || (campaign?.books?.[b.code] || 0) > 0).length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeBooks
                .filter(b => (templeTargetBooks[b.code] || 0) > 0 || (campaign?.books?.[b.code] || 0) > 0)
                .map((b, idx) => {
                  const quota = templeTargetBooks[b.code] || (campaign?.books?.[b.code] || 0);
                  const allocated = categoryBookAllocations[b.code] || 0;
                  const remaining = Math.max(0, quota - allocated);
                  const percent = quota > 0 ? Math.min(100, Math.round((allocated / quota) * 100)) : 0;
                  return (
                    <div key={idx} className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-slate-900 truncate font-cinzel">
                            {b.title}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                            <span className="px-1.5 py-0.2 rounded bg-saffron-100 text-saffron-900 font-bold">{b.code}</span>
                            <span>• {b.language}</span>
                            <span>• ₹{b.laxmiPrice || b.mrp}</span>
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
                          <span className="text-slate-500">Quota: <strong className="text-slate-800">{quota.toLocaleString()}</strong></span>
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
              Temple Master Quota has an overall target of {masterTargetQty.toLocaleString()} books.
            </div>
          )}
        </div>
      )}

      {/* Target Breakdown Matrix Table */}
      {/* Target Breakdown Table matching Super Admin Layout */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-md">
        <div className="p-4 sm:p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-saffron-700" />
              Category Target Allocations ({totalItems})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Supervise quota allocations per Category, book-wise breakdown, and fulfillment tracking.
            </p>
          </div>

          {/* Allocate Category Target Button */}
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Allocate Category Target</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-stone-100 bg-stone-50/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search category target..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Campaign Searchable Dropdown */}
          <div className="w-full sm:w-64 shrink-0">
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
        </div>

        <div className="overflow-x-auto rounded-b-3xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-50/60 border-b border-amber-200/80 text-slate-600 uppercase font-mono text-[10px]">
                <th className="py-3.5 px-4 font-bold">Category & Details</th>
                <th className="py-3.5 px-4 font-bold">Campaign</th>
                <th className="py-3.5 px-4 font-bold">Book-Wise Allocation Breakdown</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Books</th>
                <th className="py-3.5 px-4 font-bold text-right">Total Laxmi (₹)</th>
                <th className="py-3.5 px-4 font-bold text-center">Achieved</th>
                <th className="py-3.5 px-4 font-bold text-center">Status</th>
                <th className="py-3.5 px-4 font-bold text-right pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading && serverTargets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    <span>Loading category target allocations...</span>
                  </td>
                </tr>
              ) : displayTargets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Layers className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-medium text-slate-600">No Category target allocations recorded yet for this view.</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Allocate Category Target" to set quotas.</p>
                  </td>
                </tr>
              ) : (
                displayTargets.map((target) => {
                  const targetId = target._id || target.id;
                  const books = target.books || {};
                  const totalQty = target.totalQty || Object.values(books).reduce((sum, q) => sum + (Number(q) || 0), 0);
                  const totalLaxmi = target.totalLaxmi || 0;
                  const achievedQty = target.categoryId?.achievedQty || target.achievedQty || 0;
                  const pct = totalQty > 0 ? Math.min(100, Math.round((achievedQty / totalQty) * 100)) : 0;

                  const catName = target.categoryName || target.categoryId?.name || 'Category';
                  const catCode = target.categoryId?.code || '';
                  const leadName = target.categoryId?.coordinatorName || 'Lead';

                  return (
                    <tr key={targetId} className="hover:bg-amber-50/40 transition-colors">
                      {/* Category Name & Coordinator */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-purple-600 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{catName}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              {catCode && (
                                <span className="font-bold text-purple-800 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 mr-1.5">
                                  {catCode}
                                </span>
                              )}
                              <span>Lead: {leadName}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Campaign */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block text-xs font-serif">
                          {target.campaignTitle || campaign?.title || 'Srila Prabhupada Gita Marathon 2026'}
                        </span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono font-bold border border-emerald-200">
                          Active Campaign
                        </span>
                      </td>

                      {/* Book-Wise Allocation Breakdown */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-md">
                          {Object.entries(books).filter(([_, bQty]) => Number(bQty) > 0).length > 0 ? (
                            Object.entries(books)
                              .filter(([_, bQty]) => Number(bQty) > 0)
                              .map(([bCode, bQty]) => (
                                <span key={bCode} className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-mono text-[10px] font-bold">
                                  {bCode}: <strong className="text-saffron-800">{Number(bQty).toLocaleString()}</strong>
                                </span>
                              ))
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">No quota allocated</span>
                          )}
                        </div>
                      </td>

                      {/* Total Qty */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-saffron-700 text-sm">
                        {totalQty.toLocaleString()}
                      </td>

                      {/* Total Laxmi */}
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900">
                        ₹{totalLaxmi.toLocaleString()}
                      </td>

                      {/* Achieved */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold font-mono text-xs text-stone-900">
                          {achievedQty.toLocaleString()} bks
                        </span>
                        <div className="text-[10px] text-emerald-700 font-mono font-bold">
                          {pct}% fulfilled
                        </div>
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
                            type="button"
                            onClick={() => handleOpenEditModal(target)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-saffron-700 hover:bg-amber-100 transition-colors cursor-pointer"
                            title="Edit Target Allocation"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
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
          onPageChange={(p) => setCurrentPage(p)}
          isLoading={loading}
        />
      </div>

      {/* Target Allocation Modal (Super Admin Style) */}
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
                      {editingCatId ? 'Edit Category Target Allocation' : 'Allocate Category Target'}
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
              <form onSubmit={handleModalSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
                <div className="p-6 sm:p-7 space-y-4 overflow-y-auto overflow-x-hidden flex-1 custom-modal-scroll">
                  
                  {/* Select Campaign */}
                  <div className="space-y-1.5 p-3 rounded-2xl bg-amber-50/50 border border-amber-200">
                    <label className="block text-xs font-bold text-stone-700">
                      Campaign *
                    </label>
                    <select
                      value={modalFormData.campaignId}
                      onChange={(e) => setModalFormData(prev => ({ ...prev, campaignId: e.target.value }))}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500 cursor-pointer"
                    >
                      {campaigns.map((c) => (
                        <option key={c._id || c.id} value={c._id || c.id}>
                          {c.title} ({c.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select Category (Step 1) */}
                  <div className="space-y-1.5 p-3 rounded-2xl bg-amber-50/50 border border-amber-200">
                    <SearchableSelect
                      label="Step 1: Select Target Category"
                      required
                      value={modalFormData.categoryId}
                      onChange={handleModalCategorySelect}
                      options={categoryOptions}
                      onSearch={handleCategorySearch}
                      isLoading={isSearchingCategories}
                      placeholder="Select Target Category"
                      searchPlaceholder="Search category name or code..."
                    />

                    {/* Selected Confirmation Badge */}
                    {categories.find(c => (c._id || c.id) === modalFormData.categoryId) && (
                      <div className="p-2.5 rounded-xl bg-saffron-100/60 border border-saffron-300 flex items-center justify-between text-xs mt-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="truncate">
                            <span className="font-bold text-slate-900 font-cinzel">
                              {categories.find(c => (c._id || c.id) === modalFormData.categoryId)?.name}
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono ml-2">
                              Coordinator: {categories.find(c => (c._id || c.id) === modalFormData.categoryId)?.coordinatorName}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0 font-mono">
                          {categories.find(c => (c._id || c.id) === modalFormData.categoryId)?.code}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Book-Wise Allocation Inputs Section (Step 2) */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-amber-200">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-saffron-900 font-mono block">
                          Step 2: Allocate Quota By Literature Title
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">Standard BBT Price Lists</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={handleAutoFillRemaining}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-[10px] font-bold text-emerald-900 hover:bg-emerald-200 transition-colors cursor-pointer"
                          title="Auto-fills all books with remaining unallocated temple quota"
                        >
                          Auto-fill Remaining Quotas
                        </button>
                        <button
                          type="button"
                          onClick={handleClearModalBooks}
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
                        const rawCount = modalFormData.books?.[book.code];
                        const count = (rawCount !== undefined && rawCount !== null) ? rawCount : '';
                        
                        const quota = templeTargetBooks[book.code] || (campaign?.books?.[book.code] || 0);
                        const allocated = categoryBookAllocations[book.code] || 0;
                        const remaining = Math.max(0, quota - allocated);
                        const isInTarget = quota > 0;

                        return (
                          <div 
                            key={book.code} 
                            className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                              isInTarget 
                                ? 'bg-amber-50/70 border-saffron-300 ring-1 ring-saffron-200/50' 
                                : 'bg-slate-50/60 border-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <span className="text-xs font-bold text-slate-900 block truncate font-cinzel">
                                {book.title}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                                <span className={`px-1.5 py-0.2 rounded font-bold ${isInTarget ? 'bg-saffron-100 text-saffron-900' : 'bg-slate-200 text-slate-700'}`}>
                                  {book.code}
                                </span>
                                <span>• ₹{book.laxmiPrice || book.mrp || 250}</span>
                                <span>• {book.points || 1.0} pt</span>
                              </div>

                              {isInTarget && (
                                <div className="flex items-center gap-2 mt-1 text-[9px] font-mono">
                                  <span className="text-slate-500">Temple: <strong className="text-slate-700">{quota.toLocaleString()}</strong></span>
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
                      <span className="text-emerald-800">
                        {modalCalculations.totalPoints.toLocaleString()} Projected Points
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 pt-1 border-t border-amber-200">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Books</span>
                        <span className="text-lg font-mono font-extrabold text-saffron-900">
                          {modalTotalQty.toLocaleString()} Books
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Laxmi (₹)</span>
                        <span className="text-lg font-mono font-extrabold text-slate-900">
                          ₹{modalTotalLaxmi.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Remarks */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block font-mono uppercase tracking-wider">
                      Allocation Notes / Sankirtan Guidance
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Youth hostel winter distribution quota"
                      value={modalFormData.remarks}
                      onChange={(e) => setModalFormData({ ...modalFormData, remarks: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-saffron-500"
                    />
                  </div>

                </div>

                {/* Fixed Modal Footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    disabled={isSubmittingModal}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingModal}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white text-xs font-bold shadow-md shadow-saffron-600/30 hover:from-saffron-700 hover:to-amber-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingModal ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Wing Quota...</span>
                      </>
                    ) : editingCatId ? (
                      <>
                        <Edit3 className="w-4 h-4" />
                        <span>Update Wing Target</span>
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
