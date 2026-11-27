import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Layers,
  Save,
  CheckCircle2,
  BookOpen,
  TrendingUp,
  Building2,
  MapPin,
  Sparkles,
  Search,
  Edit3,
  Loader2,
  RefreshCw,
  X,
  Flame,
  Plus,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import Pagination from '../../components/Pagination';
import SearchableSelect from '../../components/SearchableSelect';
import api from '../../api';

export default function CenterTargetAllocation() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [centers, setCenters] = useState([]);
  const [serverTargets, setServerTargets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  // Searchable centers for target allocation modal
  const [modalCenters, setModalCenters] = useState([]);
  const [isSearchingCenters, setIsSearchingCenters] = useState(false);

  const handleCenterSearch = useCallback(async (query = '') => {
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
      setModalCenters(list);
    } catch (e) {
      console.error('Failed to search centers:', e);
    } finally {
      setIsSearchingCenters(false);
    }
  }, [currentUser?.categoryId, currentUser?.templeId]);

  const centerOptions = useMemo(() => {
    const list = modalCenters.length > 0 ? modalCenters : centers;
    return list.map((c) => ({
      value: c._id || c.id,
      label: c.name,
      subtext: `Incharge: ${c.inchargeName || 'Admin'}`,
      badge: c.shortCode
    }));
  }, [modalCenters, centers]);

  // Editing single center target modal
  const [editingTargetModal, setEditingTargetModal] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Campaigns & Active Selection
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
  const [categoryTargetBooks, setCategoryTargetBooks] = useState({});
  const [allCenterTargets, setAllCenterTargets] = useState([]);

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

  // Category Master Target received from Temple Admin
  const [categoryTargetQty, setCategoryTargetQty] = useState(0);
  const [categoryTargetLaxmi, setCategoryTargetLaxmi] = useState(0);
  const [categoryAchievedQty, setCategoryAchievedQty] = useState(0);
  const [categoryAchievedLaxmi, setCategoryAchievedLaxmi] = useState(0);

  // Allocations mapping for table inputs
  const [allocations, setAllocations] = useState({});
  const [savingCtrId, setSavingCtrId] = useState(null);

  // Handle Delete Target Allocation
  const handleDeleteTarget = async (target) => {
    const ctrName = target.centerName || target.centerId?.name || 'this center';
    const qty = target.totalQty || 0;

    const confirmed = await showConfirm({
      title: 'Delete Target Allocation?',
      message: `Are you sure you want to remove the book target quota (${qty.toLocaleString()} books) for "${ctrName}"? This will delete the target allocation from the list and leave the center safely onboarded.`,
      confirmText: 'Yes, Delete Target',
      cancelText: 'Cancel',
      type: 'danger'
    });

    if (!confirmed) return;

    try {
      await api.delete(`/targets/${target._id || target.id}`);

      const ctrId = target.centerId?._id || target.centerId?.id || target.centerId;
      if (ctrId) {
        await api.put(`/centers/${ctrId}`, {
          targetQty: 0,
          targetLaxmi: 0,
          bookTargets: {}
        });
      }

      showAlert({
        title: 'Target Allocation Deleted',
        message: `Target allocation for "${ctrName}" has been removed from the list.`,
        type: 'success'
      });
      await fetchCenters(currentPage, searchTerm);
    } catch (err) {
      showAlert({
        title: 'Error',
        message: err.response?.data?.message || err.message || 'Failed to delete target allocation.',
        type: 'error'
      });
    }
  };

  const fetchCenters = useCallback(async (page = 1, search = searchTerm) => {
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

      // 2. Fetch Category Master Target from /targets strictly for this Category and Campaign
      try {
        const catId = typeof currentUser?.categoryId === 'object' ? (currentUser.categoryId?._id || currentUser.categoryId?.id) : currentUser?.categoryId;
        if (catId) {
          const tParams = {
            targetLevel: 'CATEGORY',
            categoryId: catId,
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
            const catBooks = {};
            targets.forEach(t => {
              tQty += (t.totalQty || 0);
              tLaxmi += (t.totalLaxmi || 0);
              aQty += (t.achievedQty || 0);
              aLaxmi += (t.achievedLaxmi || 0);
              if (t.books) {
                Object.entries(t.books).forEach(([code, qty]) => {
                  catBooks[code] = (catBooks[code] || 0) + (Number(qty) || 0);
                });
              }
            });
            setCategoryTargetQty(tQty);
            setCategoryTargetLaxmi(tLaxmi);
            setCategoryAchievedQty(aQty);
            setCategoryAchievedLaxmi(aLaxmi);
            setCategoryTargetBooks(catBooks);
          } else {
            setCategoryTargetQty(0);
            setCategoryTargetLaxmi(0);
            setCategoryAchievedQty(0);
            setCategoryAchievedLaxmi(0);
            setCategoryTargetBooks({});
          }
        } else {
          setCategoryTargetQty(0);
          setCategoryTargetLaxmi(0);
          setCategoryAchievedQty(0);
          setCategoryAchievedLaxmi(0);
          setCategoryTargetBooks({});
        }
      } catch (e) {
        setCategoryTargetQty(0);
        setCategoryTargetLaxmi(0);
        setCategoryAchievedQty(0);
        setCategoryAchievedLaxmi(0);
        setCategoryTargetBooks({});
      }

      // 2b. Fetch all CENTER level targets for rollup allocation calculations
      try {
        const centerTargetsRes = await api.get('/targets', {
          params: {
            limit: 'all',
            targetLevel: 'CENTER',
            categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
            templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined,
            campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined
          },
          skipLoader: true
        });
        setAllCenterTargets(centerTargetsRes.data?.data?.targets || []);
      } catch (e) {
        setAllCenterTargets([]);
      }

      // 3. Fetch all centers for modal selector
      try {
        const cRes = await api.get('/centers', {
          params: {
            limit: 100,
            categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
            templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
          },
          skipLoader: true
        });
        const items = cRes.data?.data?.centers || [];
        setCenters(items);

        const map = {};
        items.forEach((c) => {
          const id = c._id || c.id;
          map[id] = {
            targetQty: c.targetQty || 0,
            targetLaxmi: c.targetLaxmi || 0,
            bgHindi: c.bookTargets?.bgHindi || 0,
            bgEnglish: c.bookTargets?.bgEnglish || 0,
            krishnaBook: c.bookTargets?.krishnaBook || 0,
            others: c.bookTargets?.others || 0
          };
        });
        setAllocations(map);
      } catch (e) {}

      // 4. Fetch actual target allocations strictly for CENTER level
      const tParams = {
        page,
        limit: 10,
        targetLevel: 'CENTER',
        search: search.trim() || undefined,
        categoryId: currentUser?.categoryId?._id || currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId?._id || currentUser?.templeId || undefined
      };
      if (selectedCampaignId && selectedCampaignId !== 'All') {
        tParams.campaignId = selectedCampaignId;
      }
      const res = await api.get('/targets', { params: tParams, skipLoader: true });
      if (res?.data?.data?.targets) {
        setServerTargets(res.data.data.targets);
        if (res.data.data.pagination) {
          setTotalPages(res.data.data.pagination.totalPages || 1);
          setTotalItems(res.data.data.pagination.total || 0);
          setCurrentPage(res.data.data.pagination.page || 1);
        }
      }
    } catch (err) {
      console.error('Failed to fetch centers for target allocation:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedCampaignId, currentUser]);

  useEffect(() => {
    fetchCenters(currentPage, searchTerm);
  }, [currentPage, searchTerm, selectedCampaignId, fetchCenters]);

  const handleBookQtyChange = (centerId, bookKey, val) => {
    const bookQty = Math.max(0, Number(val) || 0);
    const current = allocations[centerId] || {
      targetQty: 0,
      targetLaxmi: 0,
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

    setAllocations((prev) => ({
      ...prev,
      [centerId]: {
        ...updated,
        targetQty: newTotal,
        targetLaxmi: estLaxmi
      }
    }));
  };

  // Save single center target
  const handleSaveCenter = async (centerId) => {
    const item = allocations[centerId];
    if (!item) return;

    try {
      setSavingCtrId(centerId);
      await api.put(`/centers/${centerId}`, {
        targetQty: item.targetQty,
        targetLaxmi: item.targetLaxmi,
        bookTargets: {
          bgHindi: item.bgHindi,
          bgEnglish: item.bgEnglish,
          krishnaBook: item.krishnaBook,
          others: item.others
        }
      });

      await api.post('/targets', {
        campaignId: campaign?._id || campaign?.id,
        campaignTitle: campaign?.title || 'General Campaign',
        templeId: currentUser?.templeId,
        categoryId: currentUser?.categoryId,
        centerId,
        targetLevel: 'CENTER',
        totalQty: item.targetQty,
        totalLaxmi: item.targetLaxmi,
        books: {
          'BG-HI': item.bgHindi,
          'BG-EN': item.bgEnglish,
          'KB-HI': item.krishnaBook,
          'SM-BBD': item.others
        }
      });

      showAlert({
        title: 'Center Quota Allocated',
        message: 'Center book quota and cascading target updated successfully!',
        type: 'success'
      });
      await fetchCenters(currentPage, searchTerm);
    } catch (err) {
      showAlert({
        title: 'Error',
        message: err.response?.data?.message || err.message || 'Failed to save center target.',
        type: 'error'
      });
    } finally {
      setSavingCtrId(null);
    }
  };

  const handleSaveAll = async () => {
    try {
      setIsSaving(true);
      for (const centerId of Object.keys(allocations)) {
        const item = allocations[centerId];
        await api.put(`/centers/${centerId}`, {
          targetQty: item.targetQty,
          targetLaxmi: item.targetLaxmi,
          bookTargets: {
            bgHindi: item.bgHindi,
            bgEnglish: item.bgEnglish,
            krishnaBook: item.krishnaBook,
            others: item.others
          }
        });

        await api.post('/targets', {
          campaignId: campaign?._id || campaign?.id,
          campaignTitle: campaign?.title || 'General Campaign',
          templeId: currentUser?.templeId,
          categoryId: currentUser?.categoryId,
          centerId,
          targetLevel: 'CENTER',
          totalQty: item.targetQty,
          totalLaxmi: item.targetLaxmi,
          books: {
            'BG-HI': item.bgHindi,
            'BG-EN': item.bgEnglish,
            'KB-HI': item.krishnaBook,
            'SM-BBD': item.others
          }
        });
      }

      setSavedSuccess(true);
      showAlert({
        title: 'All Targets Allocated',
        message: 'Center book targets saved and synchronized with cascading targets.',
        type: 'success'
      });
      setTimeout(() => setSavedSuccess(false), 3000);
      fetchCenters(currentPage, searchTerm);
    } catch (err) {
      console.error('Failed to save targets:', err);
      showAlert({
        title: 'Error',
        message: 'Failed to update center targets.',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Center Target Allocation Modal State & Handlers
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [modalFormData, setModalFormData] = useState({
    campaignId: '',
    centerId: '',
    books: {},
    remarks: ''
  });

  // Center allocation sums per book across all centers
  const centerBookAllocations = useMemo(() => {
    const allocated = {};
    allCenterTargets.forEach(t => {
      if (t.books) {
        Object.entries(t.books).forEach(([code, qty]) => {
          allocated[code] = (allocated[code] || 0) + (Number(qty) || 0);
        });
      }
    });
    return allocated;
  }, [allCenterTargets]);

  // Category remaining unallocated balance per book
  const categoryRemainingBooks = useMemo(() => {
    const remaining = {};
    activeBooks.forEach(b => {
      const catQuota = categoryTargetBooks[b.code] !== undefined 
        ? categoryTargetBooks[b.code] 
        : (campaign?.books?.[b.code] || 0);
      const allocated = centerBookAllocations[b.code] || 0;
      remaining[b.code] = Math.max(0, catQuota - allocated);
    });
    return remaining;
  }, [activeBooks, categoryTargetBooks, centerBookAllocations, campaign]);

  const handleOpenAddModal = () => {
    setEditingTargetModal(null);
    const activeCampId = selectedCampaignId !== 'All' ? selectedCampaignId : (campaign?._id || campaign?.id || campaigns[0]?._id || campaigns[0]?.id || '');
    
    // Auto-fill each book with the remaining unallocated quota from Category master quota!
    const defaultBooks = {};
    activeBooks.forEach(b => {
      defaultBooks[b.code] = categoryRemainingBooks[b.code] || 0;
    });

    setModalFormData({
      campaignId: activeCampId,
      centerId: '',
      books: defaultBooks,
      remarks: ''
    });
    setModalOpen(true);
    handleCenterSearch('');
  };

  const handleAutoFillRemaining = () => {
    setModalFormData(prev => ({
      ...prev,
      books: { ...categoryRemainingBooks }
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
    const base = categoryTargetQty > 0 ? Math.round(categoryTargetQty / Math.max(1, centers.length)) : 2500;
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
    setEditingTargetModal(target);
    const targetBooks = target.books || {};
    const ctrId = target.centerId?._id || target.centerId?.id || target.centerId || '';
    const campId = target.campaignId?._id || target.campaignId?.id || target.campaignId || campaign?._id || campaign?.id || '';
    const bookMap = {};
    activeBooks.forEach(b => {
      bookMap[b.code] = (targetBooks[b.code] !== undefined)
        ? targetBooks[b.code]
        : (b.code === 'BG-HI' ? (targetBooks.bgHindi || 0) : b.code === 'BG-EN' ? (targetBooks.bgEnglish || 0) : b.code === 'KB-HI' ? (targetBooks.krishnaBook || 0) : b.code === 'SM-BBD' ? (targetBooks.others || 0) : 0);
    });
    setModalFormData({
      campaignId: campId,
      centerId: ctrId,
      books: bookMap,
      remarks: target.remarks || ''
    });
    setModalOpen(true);
    handleCenterSearch('');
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

  const handleModalCenterSelect = (ctrId) => {
    setModalFormData((prev) => ({
      ...prev,
      centerId: ctrId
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

  // Dynamic filter: only show books that have target for this Category (or currently in form)
  const modalBooksList = useMemo(() => {
    const targetBooks = activeBooks.filter(b => {
      const quota = categoryTargetBooks[b.code] !== undefined 
        ? categoryTargetBooks[b.code] 
        : (campaign?.books?.[b.code] || 0);
      const inForm = Number(modalFormData.books?.[b.code]) > 0;
      return quota > 0 || inForm;
    });
    return targetBooks.length > 0 ? targetBooks : activeBooks;
  }, [activeBooks, categoryTargetBooks, campaign, modalFormData.books]);

  const modalTotalQty = modalCalculations.totalQty;
  const modalTotalLaxmi = modalCalculations.totalLaxmi;

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modalFormData.centerId) {
      showAlert({ title: 'Error', message: 'Please select a distribution center', type: 'error' });
      return;
    }
    if (modalTotalQty <= 0) {
      showAlert({ title: 'Validation Warning', message: 'Please allocate a target quantity of at least 1 book.', type: 'warning' });
      return;
    }
    try {
      setIsSubmittingModal(true);
      const centerId = modalFormData.centerId;
      const totalQty = modalTotalQty;
      const totalLaxmi = modalTotalLaxmi;
      const selectedCtr = (centers.length > 0 ? centers : modalCenters).find(c => (c._id || c.id) === centerId);
      const chosenCamp = campaigns.find(c => (c._id || c.id) === modalFormData.campaignId) || campaign;

      // Sanitize books object
      const sanitizedBooks = {};
      activeBooks.forEach(b => {
        const val = Number(modalFormData.books?.[b.code]) || 0;
        if (val > 0) sanitizedBooks[b.code] = val;
      });

      const payload = {
        campaignId: chosenCamp?._id || chosenCamp?.id || modalFormData.campaignId || campaign?._id || campaign?.id,
        campaignTitle: chosenCamp?.title || campaign?.title || 'General Campaign',
        templeId: currentUser?.templeId?._id || currentUser?.templeId,
        categoryId: currentUser?.categoryId?._id || currentUser?.categoryId,
        centerId,
        centerName: selectedCtr?.name || modalFormData.centerName,
        targetLevel: 'CENTER',
        totalQty,
        totalLaxmi,
        totalPoints: modalCalculations.totalPoints,
        books: sanitizedBooks,
        remarks: modalFormData.remarks || undefined
      };

      if (editingTargetModal) {
        await api.put(`/targets/${editingTargetModal._id || editingTargetModal.id}`, payload);
      } else {
        await api.post('/targets', payload);
      }

      await api.put(`/centers/${centerId}`, {
        targetQty: totalQty,
        targetLaxmi: totalLaxmi,
        bookTargets: sanitizedBooks
      });

      showAlert({
        title: editingTargetModal ? 'Target Allocation Updated' : 'Center Quota Allocated',
        message: `Center target (${totalQty.toLocaleString()} books) saved successfully!`,
        type: 'success'
      });
      setModalOpen(false);
      setEditingTargetModal(null);
      await fetchCenters(currentPage, searchTerm);
    } catch (err) {
      showAlert({
        title: 'Allocation Error',
        message: err.response?.data?.message || err.message || 'Failed to save center target.',
        type: 'error'
      });
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const displayTargets = useMemo(() => {
    return serverTargets.filter(t => (t.totalQty || 0) > 0);
  }, [serverTargets]);

  const totalAllocatedQty = useMemo(() => {
    return displayTargets.reduce((acc, t) => acc + (t.totalQty || 0), 0);
  }, [displayTargets]);

  const totalAllocatedLaxmi = useMemo(() => {
    return displayTargets.reduce((acc, t) => acc + (t.totalLaxmi || 0), 0);
  }, [displayTargets]);
  const remainingQty = categoryTargetQty - totalAllocatedQty;

  return (
    <div className="space-y-6 pb-12 font-sans text-left">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-6 border-b border-amber-200">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider font-mono">
              <Layers className="w-3.5 h-3.5 text-saffron-600" />
              Level 2 Target Allocation
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-300 text-stone-700 text-xs font-semibold font-mono">
              <Building2 className="w-3.5 h-3.5 text-amber-700" />
              Temple: <strong className="text-stone-900 font-bold">{currentUser?.templeName || currentUser?.temple || 'Temple Admin'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-stone-700 text-xs font-semibold font-mono">
              <MapPin className="w-3.5 h-3.5 text-saffron-600" />
              Zone: <strong className="text-stone-900 font-bold">{currentUser?.zoneName || currentUser?.locationName || currentUser?.location || 'Zone'}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold font-mono">
              <Layers className="w-3.5 h-3.5 text-purple-700" />
              Wing: <strong className="text-purple-900 font-bold">{currentUser?.categoryName || 'Preaching Wing'}</strong>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Distribute Category Targets to Centers
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Divide the preaching wing quota among registered distribution centers book-wise and Laxmi ₹ with real-time database persistence.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => fetchCenters(currentPage, searchTerm)}
            className="p-2.5 rounded-xl border border-amber-200 bg-white text-slate-600 hover:bg-amber-50 transition-colors cursor-pointer shrink-0"
            title="Refresh from MongoDB"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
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

      {/* Cascading Target Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Card 1: Category Master Target */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block font-mono">
            Category Master Quota
          </span>
          <div className="text-2xl font-bold font-serif text-stone-900">
            {categoryTargetQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 font-mono">
            ₹{(categoryTargetLaxmi / 100000).toFixed(2)} Lakh Laxmi
          </span>
        </div>

        {/* Card 2: Distributed to Centers */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block font-mono">
            Distributed to Centers
          </span>
          <div className="text-2xl font-bold font-serif text-saffron-700">
            {totalAllocatedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <span className="text-xs text-stone-500 font-mono">
            ₹{(totalAllocatedLaxmi / 100000).toFixed(2)} Lakh allocated
          </span>
        </div>

        {/* Card 3: Remaining to Allocate */}
        <div
          className={`rounded-2xl p-4 sm:p-5 border shadow-xs space-y-1 ${
            remainingQty === 0
              ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
              : remainingQty > 0
              ? 'bg-amber-50/70 border-amber-300 text-amber-950'
              : 'bg-blue-50/70 border-blue-300 text-blue-950'
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-wider block font-mono opacity-80">
            Remaining to Allocate
          </span>
          <div className="text-2xl font-bold font-serif">
            {remainingQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal">books</span>
          </div>
          <span className="text-xs font-medium block">
            {remainingQty === 0
              ? '✓ 100% Category Quota Distributed'
              : remainingQty > 0
              ? 'Remaining unassigned quota'
              : 'Stretch Goal Exceeded'}
          </span>
        </div>

        {/* Card 4: Category Total Achieved */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs space-y-1">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block font-mono">
            Category Total Achieved
          </span>
          <div className="text-2xl font-bold font-serif text-emerald-800">
            {categoryAchievedQty.toLocaleString('en-IN')}{' '}
            <span className="text-xs font-sans font-normal text-stone-500">books</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-stone-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (categoryAchievedQty / (categoryTargetQty || 1)) * 100)}%`
                }}
              />
            </div>
            <span className="text-[10px] font-bold text-emerald-700 font-mono">
              {((categoryAchievedQty / (categoryTargetQty || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Category Literature Quota Breakdown Matrix */}
      {selectedCampaignId !== 'All' && campaign && (
        <div className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-900 font-mono font-bold text-[10px] uppercase border border-saffron-300">
                  Category Literature Matrix
                </span>
                <span className="text-xs font-semibold text-slate-700">{campaign.title}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Literature targets assigned to this category and remaining balances to allocate to distribution centers.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-slate-700 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                Category Goal: {categoryTargetQty.toLocaleString()} Books
              </span>
            </div>
          </div>

          {/* Books Quota Grid */}
          {activeBooks.filter(b => (categoryTargetBooks[b.code] || 0) > 0 || (campaign?.books?.[b.code] || 0) > 0).length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeBooks
                .filter(b => (categoryTargetBooks[b.code] || 0) > 0 || (campaign?.books?.[b.code] || 0) > 0)
                .map((b, idx) => {
                  const quota = categoryTargetBooks[b.code] || (campaign?.books?.[b.code] || 0);
                  const allocated = centerBookAllocations[b.code] || 0;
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
              Category Master Quota has an overall target of {categoryTargetQty.toLocaleString()} books.
            </div>
          )}
        </div>
      )}

      {/* Center Target Table */}
      <div className="bg-white rounded-3xl border border-amber-200 shadow-md">
        {/* Table Header with Allocate Button */}
        <div className="p-4 sm:p-5 border-b border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/20">
          <div>
            <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-saffron-700" />
              Center Target Allocations ({totalItems})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Supervise quota allocations per Distribution Center, book-wise breakdown, and fulfillment tracking.
            </p>
          </div>

          {/* Allocate Center Target Button */}
          <button
            onClick={handleOpenAddModal}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Allocate Center Target</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-stone-100 bg-stone-50/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search center target..."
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
                <th className="py-3.5 px-4 font-bold">Center & Details</th>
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
              {loading && displayTargets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-saffron-600 mb-2" />
                    <span>Loading center target allocations...</span>
                  </td>
                </tr>
              ) : displayTargets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Building2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-medium text-slate-600">No Center target allocations recorded yet for this view.</p>
                    <p className="text-xs text-slate-400 mt-1">Click "Allocate Center Target" to set quotas.</p>
                  </td>
                </tr>
              ) : (
                displayTargets.map((target) => {
                  const targetId = target._id || target.id;
                  const books = target.books || {};
                  const totalQty = target.totalQty || Object.values(books).reduce((sum, q) => sum + (Number(q) || 0), 0);
                  const totalLaxmi = target.totalLaxmi || 0;
                  const achievedQty = target.centerId?.achievedQty || target.achievedQty || 0;
                  const pct = totalQty > 0 ? Math.min(100, Math.round((achievedQty / totalQty) * 100)) : 0;

                  const ctrName = target.centerName || target.centerId?.name || 'Center';
                  const ctrCode = target.centerId?.shortCode || '';
                  const inchargeName = target.centerId?.inchargeName || 'Incharge';

                  return (
                    <tr key={targetId} className="hover:bg-amber-50/40 transition-colors">
                      {/* Center Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-amber-700 shrink-0" />
                          <div>
                            <div className="font-bold text-slate-900 font-cinzel text-xs">{ctrName}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              {ctrCode && (
                                <span className="font-bold text-amber-900 bg-amber-100/70 px-1.5 py-0.5 rounded border border-amber-300 mr-1.5">
                                  {ctrCode}
                                </span>
                              )}
                              <span>Incharge: {inchargeName}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Campaign */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 block text-xs font-serif">
                          {target.campaignTitle || campaign?.title || 'General Campaign'}
                        </span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono font-bold border border-emerald-200">
                          Active Campaign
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

      {/* Center Target Allocation Modal (Super Admin Style) */}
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
                      Allocate Distribution Center Target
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

                  {/* Select Center (Step 1) */}
                  <div className="space-y-1.5 p-3 rounded-2xl bg-amber-50/50 border border-amber-200">
                    <SearchableSelect
                      label="Step 1: Select Distribution Center"
                      required
                      value={modalFormData.centerId}
                      onChange={handleModalCenterSelect}
                      options={centerOptions}
                      onSearch={handleCenterSearch}
                      isLoading={isSearchingCenters}
                      placeholder="Select Distribution Center"
                      searchPlaceholder="Search center name or short code..."
                    />

                    {/* Selected Confirmation Badge */}
                    {centers.find(c => (c._id || c.id) === modalFormData.centerId) && (
                      <div className="p-2.5 rounded-xl bg-saffron-100/60 border border-saffron-300 flex items-center justify-between text-xs mt-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="truncate">
                            <span className="font-bold text-slate-900 font-cinzel">
                              {centers.find(c => (c._id || c.id) === modalFormData.centerId)?.name}
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono ml-2">
                              Incharge: {centers.find(c => (c._id || c.id) === modalFormData.centerId)?.inchargeName}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0 font-mono">
                          {centers.find(c => (c._id || c.id) === modalFormData.centerId)?.shortCode}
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
                          title="Auto-fills all books with remaining unallocated category quota"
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
                        
                        const quota = categoryTargetBooks[book.code] || (campaign?.books?.[book.code] || 0);
                        const allocated = centerBookAllocations[book.code] || 0;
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
                                  <span className="text-slate-500">Category: <strong className="text-slate-700">{quota.toLocaleString()}</strong></span>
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
                      placeholder="e.g. Center youth outreach quota for Marathon 2026"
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
                        <span>Saving Center Quota...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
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
