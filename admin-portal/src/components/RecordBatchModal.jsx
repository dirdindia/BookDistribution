import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  BookOpen,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  AlertCircle,
  Loader2,
  CheckCircle2,
  CreditCard,
  User,
  Phone,
  Sparkles,
  Zap,
  Layers,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';

export default function RecordBatchModal({
  isOpen,
  onClose,
  onSuccess,
  campaign,
  selectedCampaignId,
  devoteeData,
  currentUser,
  modalTargetBooks = []
}) {
  const getDayAndFormattedDate = (dateStr) => {
    const d = dateStr ? new Date(dateStr) : new Date();
    const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
    const formattedDate = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    return `${dayName}, ${formattedDate}`;
  };

  const todayStr = new Date().toISOString().split('T')[0];

  // Entry Mode: 'single' (Quick Sale when buyer comes) | 'bulk' (Multiple buyers at once)
  const [entryMode, setEntryMode] = useState('single');

  // Shared Batch Info
  const [date, setDate] = useState(todayStr);
  const [batchName, setBatchName] = useState(() => getDayAndFormattedDate(todayStr));
  const [distributionSpot, setDistributionSpot] = useState('Street Sankirtan (Metro Station / Market)');

  // Today's existing batch state
  const [todayBatch, setTodayBatch] = useState(null);
  const [loadingTodayBatch, setLoadingTodayBatch] = useState(false);

  // --- Single Sale State (Quick 1-buyer entry) ---
  const [singleBookCode, setSingleBookCode] = useState('');
  const [singleBookType, setSingleBookType] = useState('');
  const [singleQty, setSingleQty] = useState(1);
  const [singleAmount, setSingleAmount] = useState(250);
  const [singleBuyerName, setSingleBuyerName] = useState('');
  const [singleBuyerPhone, setSingleBuyerPhone] = useState('');
  const [singleBuyerOccupation, setSingleBuyerOccupation] = useState('Student / Professional');
  const [singleRemarks, setSingleRemarks] = useState('');
  const [singlePaymentMode, setSinglePaymentMode] = useState('UPI');
  const [singlePaymentRef, setSinglePaymentRef] = useState('');

  // --- Bulk Batch Items State ---
  const [bulkItems, setBulkItems] = useState([
    {
      id: Date.now(),
      bookCode: '',
      bookType: '',
      qty: 1,
      amountCollected: 250,
      showBuyer: false,
      buyerName: '',
      buyerPhone: '',
      buyerEmail: '',
      buyerOccupation: 'Student / Professional',
      remarks: ''
    }
  ]);
  const [bulkPaymentMode, setBulkPaymentMode] = useState('UPI');
  const [bulkPaymentRef, setBulkPaymentRef] = useState('');
  const [bulkRemarks, setBulkRemarks] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Sort modal books: Bhagavad Gita (BG-*) comes first, then Big books (KB-*), Small books, and Sets at the end
  const sortedModalBooks = useMemo(() => {
    if (!modalTargetBooks || modalTargetBooks.length === 0) return [];
    return [...modalTargetBooks].sort((a, b) => {
      const getPriority = (code, type) => {
        if (code?.startsWith('BG')) return 1;
        if (type === 'Maha-Big') return 2;
        if (code?.startsWith('KB') || type === 'Big') return 3;
        if (type === 'Medium') return 4;
        if (code?.startsWith('SM') || type === 'Small') return 5;
        if (code?.startsWith('SB') || code?.startsWith('CC') || type === 'Set') return 6;
        return 7;
      };
      return getPriority(a.code, a.type) - getPriority(b.code, b.type);
    });
  }, [modalTargetBooks]);

  // Find canonical default book (Bhagavad Gita, standard rate ₹250)
  const defaultBook = useMemo(() => {
    if (sortedModalBooks.length === 0) return null;
    return (
      sortedModalBooks.find((b) => b.code?.startsWith('BG')) ||
      sortedModalBooks.find((b) => (b.laxmiPrice || b.mrp) === 250) ||
      sortedModalBooks[0]
    );
  }, [sortedModalBooks]);

  // Fetch today's batch & reset fields to Bhagavad Gita / ₹250 when modal opens
  useEffect(() => {
    if (isOpen) {
      setError('');
      setLoadingTodayBatch(true);
      api.get('/distribution-batches/today', { skipLoader: true })
        .then((res) => {
          setTodayBatch(res.data?.data?.batch || null);
        })
        .catch(() => {})
        .finally(() => setLoadingTodayBatch(false));

      const book = defaultBook || sortedModalBooks[0];
      const rate = book?.laxmiPrice || book?.mrp || 250;

      setSingleBookCode(book?.code || 'BG-HI');
      setSingleBookType(book?.title || 'Bhagavad Gita As It Is (Hindi)');
      setSingleQty(1);
      setSingleAmount(rate);
      setSingleBuyerName('');
      setSingleBuyerPhone('');
      setSingleRemarks('');
      setSinglePaymentRef('');

      setBulkItems([
        {
          id: Date.now(),
          bookCode: book?.code || 'BG-HI',
          bookType: book?.title || 'Bhagavad Gita As It Is (Hindi)',
          qty: 1,
          amountCollected: rate,
          showBuyer: false,
          buyerName: '',
          buyerPhone: '',
          buyerEmail: '',
          buyerOccupation: 'Student / Professional',
          remarks: ''
        }
      ]);
    }
  }, [isOpen, defaultBook, sortedModalBooks]);

  const handleDateChange = (newDate) => {
    setDate(newDate);
    setBatchName(getDayAndFormattedDate(newDate));
  };

  // Single book selection change
  const handleSingleBookChange = (code) => {
    const selected = sortedModalBooks.find((b) => b.code === code) || defaultBook || sortedModalBooks[0];
    const rate = selected?.laxmiPrice || selected?.mrp || 250;
    setSingleBookCode(selected ? selected.code : code);
    setSingleBookType(selected ? selected.title : code);
    setSingleAmount((Number(singleQty) || 1) * rate);
  };

  // Single qty change
  const handleSingleQtyChange = (val) => {
    const q = Math.max(1, Number(val) || 1);
    const selected = sortedModalBooks.find((b) => b.code === singleBookCode) || defaultBook || sortedModalBooks[0];
    const rate = selected?.laxmiPrice || selected?.mrp || 250;
    setSingleQty(q);
    setSingleAmount(q * rate);
  };

  // Bulk items operations
  const handleAddBulkItem = () => {
    const book = defaultBook || sortedModalBooks[0] || {};
    const rate = book?.laxmiPrice || book?.mrp || 250;
    setBulkItems((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        bookCode: book?.code || 'BG-HI',
        bookType: book?.title || 'Bhagavad Gita As It Is (Hindi)',
        qty: 1,
        amountCollected: rate,
        showBuyer: false,
        buyerName: '',
        buyerPhone: '',
        buyerEmail: '',
        buyerOccupation: 'Student / Professional',
        remarks: ''
      }
    ]);
  };

  const handleRemoveBulkItem = (id) => {
    if (bulkItems.length <= 1) return;
    setBulkItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleBulkItemChange = (id, field, value) => {
    setBulkItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, [field]: value };
        if (field === 'bookCode') {
          const selectedBook = sortedModalBooks.find((b) => b.code === value) || defaultBook || sortedModalBooks[0];
          const rate = selectedBook?.laxmiPrice || selectedBook?.mrp || 250;
          updated.bookCode = selectedBook?.code || value;
          updated.bookType = selectedBook?.title || value;
          updated.amountCollected = (Number(updated.qty) || 1) * rate;
        } else if (field === 'qty') {
          const qtyNum = Math.max(1, Number(value) || 1);
          const selectedBook = sortedModalBooks.find((b) => b.code === updated.bookCode) || defaultBook || sortedModalBooks[0];
          const rate = selectedBook?.laxmiPrice || selectedBook?.mrp || 250;
          updated.qty = qtyNum;
          updated.amountCollected = qtyNum * rate;
        }
        return updated;
      })
    );
  };

  const bulkTotalQty = useMemo(() => {
    return bulkItems.reduce((sum, it) => sum + (Number(it.qty) || 0), 0);
  }, [bulkItems]);

  const bulkTotalAmount = useMemo(() => {
    return bulkItems.reduce((sum, it) => sum + (Number(it.amountCollected) || 0), 0);
  }, [bulkItems]);

  // Handle Submit (either Single Sale or Bulk Batch)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let submissionItems = [];
    let pMode = 'UPI';
    let pRef = '';
    let bRemarks = '';

    if (entryMode === 'single') {
      if (!singleBookType || singleQty <= 0) {
        setError('Please select a book and enter valid quantity.');
        return;
      }
      submissionItems = [
        {
          bookCode: singleBookCode,
          bookType: singleBookType,
          qty: Number(singleQty) || 1,
          amountCollected: Number(singleAmount) || 0,
          distributionSpot,
          buyerName: singleBuyerName.trim() || undefined,
          buyerPhone: singleBuyerPhone.trim() || undefined,
          buyerOccupation: singleBuyerOccupation || undefined,
          remarks: singleRemarks.trim() || undefined
        }
      ];
      pMode = singlePaymentMode;
      pRef = singlePaymentRef.trim();
      bRemarks = singleRemarks.trim();
    } else {
      if (bulkItems.length === 0 || bulkTotalQty <= 0) {
        setError('Please add at least one book entry with a valid quantity.');
        return;
      }
      submissionItems = bulkItems.map((it) => ({
        bookCode: it.bookCode,
        bookType: it.bookType,
        qty: Number(it.qty) || 1,
        amountCollected: Number(it.amountCollected) || 0,
        distributionSpot,
        buyerName: it.buyerName?.trim() || undefined,
        buyerPhone: it.buyerPhone?.trim() || undefined,
        buyerEmail: it.buyerEmail?.trim() || undefined,
        buyerOccupation: it.buyerOccupation || undefined,
        remarks: it.remarks?.trim() || undefined
      }));
      pMode = bulkPaymentMode;
      pRef = bulkPaymentRef.trim();
      bRemarks = bulkRemarks.trim();
    }

    try {
      setSubmitting(true);

      const payload = {
        batchName: batchName.trim() || getDayAndFormattedDate(date),
        date,
        campaignId:
          (selectedCampaignId !== 'All' ? selectedCampaignId : (campaign?._id || campaign?.id)) || undefined,
        devoteeId: devoteeData?._id || devoteeData?.id || currentUser?.devoteeId || undefined,
        centerId: currentUser?.centerId || undefined,
        categoryId: currentUser?.categoryId || undefined,
        templeId: currentUser?.templeId || undefined,
        distributionSpot,
        paymentMode: pMode,
        paymentRef: pRef,
        remarks: bRemarks,
        items: submissionItems
      };

      await api.post('/distribution-batches', payload);

      // Reset single fields for next sale
      setSingleBuyerName('');
      setSingleBuyerPhone('');
      setSingleRemarks('');
      setSinglePaymentRef('');
      setSingleQty(1);

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Failed to record distribution:', err);
      setError(err.response?.data?.message || err.message || 'Failed to submit book distribution.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs font-sans text-left">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-3xl max-w-2xl w-full border border-amber-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        >
          {/* Modal Header */}
          <div className="p-5 border-b border-amber-100 bg-gradient-to-r from-saffron-500/10 via-amber-500/5 to-transparent flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-saffron-600 text-white shadow-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-cinzel font-bold text-base sm:text-lg text-stone-900">
                  Record Transcendental Book Distribution
                </h3>
                <p className="text-xs text-stone-500">
                  Individual sales auto-group into today&rsquo;s batch for 1-click incharge audit
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-2 px-5 pt-3 border-b border-stone-200 bg-stone-50/70 text-xs shrink-0">
            <button
              type="button"
              onClick={() => setEntryMode('single')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-all cursor-pointer ${
                entryMode === 'single'
                  ? 'border-saffron-600 text-saffron-800 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Zap className="w-4 h-4 text-saffron-600" />
              <span>Quick Sale (New Buyer Entry)</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-bold">
                Field Mode
              </span>
            </button>

            <button
              type="button"
              onClick={() => setEntryMode('bulk')}
              className={`flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-all cursor-pointer ${
                entryMode === 'bulk'
                  ? 'border-saffron-600 text-saffron-800 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Layers className="w-4 h-4 text-amber-600" />
              <span>Bulk / Multiple Books</span>
            </button>
          </div>

          {/* Scrollable Form Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Daily Batch Banner Info */}
            <div className="p-3.5 bg-gradient-to-r from-amber-500/10 via-saffron-500/10 to-amber-500/10 rounded-2xl border border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-amber-950 font-mono uppercase text-[10px] tracking-wider">
                    Today&rsquo;s Active Settlement Batch:
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    Auto-Grouping
                  </span>
                </div>
                <div className="font-serif font-bold text-sm text-stone-900 mt-0.5">
                  {batchName}
                </div>
              </div>

              <div className="text-right font-mono text-[11px] text-stone-600">
                {todayBatch ? (
                  <div>
                    <span>Batch so far: </span>
                    <strong className="text-saffron-800 font-bold">{todayBatch.totalQty} books</strong> •{' '}
                    <strong className="text-emerald-700 font-bold">₹{todayBatch.totalAmount?.toLocaleString('en-IN')}</strong>{' '}
                    <span className="text-stone-400">({todayBatch.items?.length || 0} entries)</span>
                  </div>
                ) : (
                  <span className="text-stone-500 italic">First entry of today will start this batch</span>
                )}
              </div>
            </div>

            <form id="record-distribution-form" onSubmit={handleSubmit} className="space-y-4">
              {/* Common Location & Date Field */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Distribution Spot / Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={distributionSpot}
                    onChange={(e) => setDistributionSpot(e.target.value)}
                    placeholder="e.g. Metro Station Gate 2, Mall Stall, Street Table"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900"
                  />
                </div>
              </div>

              {/* ================= MODE 1: SINGLE SALE (FAST 20-MIN QUICK ENTRY) ================= */}
              {entryMode === 'single' && (
                <div className="space-y-4">
                  {/* Book & Qty Selection */}
                  <div className="p-4 bg-stone-50/80 rounded-2xl border border-stone-200 space-y-3">
                    <span className="text-xs font-bold text-stone-800 block font-cinzel">
                      Book Sale Details:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          Literature Title *
                        </label>
                        <select
                          value={singleBookCode}
                          onChange={(e) => handleSingleBookChange(e.target.value)}
                          className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-900"
                        >
                          {sortedModalBooks.map((b) => (
                            <option key={b.code} value={b.code}>
                              {b.title} ({b.code} • ₹{b.laxmiPrice || b.mrp || 250})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          Qty (Copies) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          value={singleQty}
                          onChange={(e) => handleSingleQtyChange(e.target.value)}
                          className="w-full px-3 py-2.5 bg-white border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-stone-200/60">
                      <span className="text-stone-500">Laxmi Collected for this sale:</span>
                      <div className="flex items-center gap-1">
                        <span className="text-stone-400">₹</span>
                        <input
                          type="number"
                          min="0"
                          required
                          value={singleAmount}
                          onChange={(e) => setSingleAmount(Number(e.target.value) || 0)}
                          className="w-24 px-2.5 py-1 text-right font-mono font-bold text-emerald-700 bg-white border border-stone-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Buyer Contact Lead Section */}
                  <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-950 font-cinzel flex items-center gap-1.5">
                        <User className="w-4 h-4 text-saffron-700" />
                        <span>Recipient / Buyer Contact Information:</span>
                      </span>
                      <span className="text-[10px] text-amber-800 font-mono">Synced to CRM Leads</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-600 mb-0.5">
                          Buyer Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Ramesh Kumar"
                          value={singleBuyerName}
                          onChange={(e) => setSingleBuyerName(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-stone-600 mb-0.5">
                          Buyer Phone Number
                        </label>
                        <input
                          type="tel"
                          placeholder="e.g. 9876543210"
                          value={singleBuyerPhone}
                          onChange={(e) => setSingleBuyerPhone(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-stone-600 mb-0.5">
                        Buyer Remarks / Realization / Occupation
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Student, asks about chapter 2, interested in Sunday satsang..."
                        value={singleRemarks}
                        onChange={(e) => setSingleRemarks(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  {/* Payment Mode for this individual sale */}
                  <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="font-semibold text-emerald-950">Payment Received:</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={singlePaymentMode}
                        onChange={(e) => setSinglePaymentMode(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-semibold text-stone-900"
                      >
                        <option value="UPI">UPI / QR Scan</option>
                        <option value="Cash">Cash in Hand</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                      </select>

                      <input
                        type="text"
                        placeholder="UTR / Ref No. (Optional)"
                        value={singlePaymentRef}
                        onChange={(e) => setSinglePaymentRef(e.target.value)}
                        className="px-2.5 py-1.5 bg-white border border-emerald-300 rounded-xl text-xs font-mono w-44"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ================= MODE 2: BULK BATCH (MULTIPLE ENTRIES) ================= */}
              {entryMode === 'bulk' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-cinzel font-bold text-sm text-stone-900">
                        Add Multiple Books / Notepad Entries ({bulkItems.length})
                      </h4>
                      <p className="text-[11px] text-stone-500">
                        Record multiple sales at once if updating from a field paper sheet
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddBulkItem}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-saffron-50 hover:bg-saffron-100 border border-saffron-300 text-saffron-800 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Row</span>
                    </button>
                  </div>

                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {bulkItems.map((it, idx) => (
                      <div
                        key={it.id}
                        className="p-3.5 rounded-2xl bg-stone-50/80 border border-stone-200 space-y-2.5"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-stone-200/60 text-xs font-bold text-stone-700">
                          <span className="font-mono text-saffron-800">#{idx + 1}. Entry</span>
                          {bulkItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveBulkItem(it.id)}
                              className="text-stone-400 hover:text-red-600 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="sm:col-span-2">
                            <select
                              value={it.bookCode}
                              onChange={(e) => handleBulkItemChange(it.id, 'bookCode', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-stone-900"
                            >
                              {sortedModalBooks.map((b) => (
                                <option key={b.code} value={b.code}>
                                  {b.title} ({b.code} • ₹{b.laxmiPrice || b.mrp || 250})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              required
                              value={it.qty}
                              onChange={(e) => handleBulkItemChange(it.id, 'qty', e.target.value)}
                              placeholder="Qty"
                              className="w-16 px-2 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-mono text-center font-bold"
                            />
                            <span className="text-[11px] text-emerald-700 font-mono font-bold shrink-0">
                              ₹{it.amountCollected}
                            </span>
                          </div>
                        </div>

                        {/* Buyer fields */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <input
                            type="text"
                            placeholder="Buyer Name (Optional)"
                            value={it.buyerName}
                            onChange={(e) => handleBulkItemChange(it.id, 'buyerName', e.target.value)}
                            className="w-full px-2.5 py-1 bg-white border border-stone-200 rounded-lg text-[11px]"
                          />
                          <input
                            type="tel"
                            placeholder="Buyer Phone (Optional)"
                            value={it.buyerPhone}
                            onChange={(e) => handleBulkItemChange(it.id, 'buyerPhone', e.target.value)}
                            className="w-full px-2.5 py-1 bg-white border border-stone-200 rounded-lg text-[11px] font-mono"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-xs font-mono font-bold text-emerald-950">
                    <span>Bulk Total: {bulkTotalQty} Books</span>
                    <span>₹{bulkTotalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Modal Sticky Footer */}
          <div className="p-4 border-t border-amber-100 bg-stone-50 flex items-center justify-between shrink-0">
            <div className="text-xs">
              <span className="text-stone-500">Summary: </span>
              <strong className="text-saffron-900 font-mono font-bold">
                {entryMode === 'single' ? `${singleQty} Book(s)` : `${bulkTotalQty} Books`}
              </strong>{' '}
              •{' '}
              <strong className="text-emerald-700 font-mono font-bold">
                ₹{entryMode === 'single' ? singleAmount?.toLocaleString('en-IN') : bulkTotalAmount?.toLocaleString('en-IN')}
              </strong>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="record-distribution-form"
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 text-white font-bold text-xs hover:from-saffron-700 hover:to-amber-700 transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {entryMode === 'single'
                        ? 'Save Sale (+ Add to Today’s Batch)'
                        : 'Submit Batch Entries'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}