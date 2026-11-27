import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  User,
  BookOpen,
  MapPin,
  CreditCard,
  ShieldCheck,
  Check,
  X,
  Loader2,
  Sparkles,
  Calendar,
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Pagination from './Pagination';
import api from '../api';

export default function BatchDistributionList({
  batches = [],
  loading = false,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  onPageChange,
  onVerifyBatch, // (batch, approved) => void
  canVerify = false,
  canSettle = true,
  emptyMessage = 'No Sankirtan batches recorded yet.'
}) {
  const [expandedBatchId, setExpandedBatchId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  // Settlement Modal State
  const [settleBatchItem, setSettleBatchItem] = useState(null);
  const [settleMode, setSettleMode] = useState('UPI');
  const [settleRef, setSettleRef] = useState('');
  const [settleRemarks, setSettleRemarks] = useState('');
  const [isSettling, setIsSettling] = useState(false);
  const [settleError, setSettleError] = useState('');

  const toggleExpand = (batchId) => {
    setExpandedBatchId(expandedBatchId === batchId ? null : batchId);
  };

  const handleAction = async (e, batch, approved) => {
    e.stopPropagation();
    if (!onVerifyBatch) return;
    setVerifyingId(batch._id || batch.id);
    try {
      await onVerifyBatch(batch, approved);
    } finally {
      setVerifyingId(null);
    }
  };

  const openSettleModal = (e, batch) => {
    e.stopPropagation();
    setSettleError('');
    setSettleBatchItem(batch);
    setSettleMode(batch.paymentMode || 'UPI');
    setSettleRef(batch.paymentRef || '');
    setSettleRemarks(batch.remarks || '');
  };

  const handleSaveSettlement = async (e) => {
    e.preventDefault();
    if (!settleBatchItem) return;
    setSettleError('');
    setIsSettling(true);

    try {
      const bId = settleBatchItem._id || settleBatchItem.id;
      await api.patch(`/distribution-batches/${bId}/settle`, {
        paymentMode: settleMode,
        paymentRef: settleRef.trim(),
        remarks: settleRemarks.trim()
      });

      // Update in-memory item
      settleBatchItem.paymentMode = settleMode;
      settleBatchItem.paymentRef = settleRef.trim();
      settleBatchItem.remarks = settleRemarks.trim();

      setSettleBatchItem(null);
      if (onPageChange) onPageChange(currentPage);
    } catch (err) {
      console.error('Failed to settle batch payment:', err);
      setSettleError(err.response?.data?.message || err.message || 'Failed to update settlement.');
    } finally {
      setIsSettling(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden font-sans text-left">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 font-cinzel">Batch Name (Day & Date)</th>
              <th className="py-3 px-4">Devotee Warrior</th>
              <th className="py-3 px-4 text-right">Total Books</th>
              <th className="py-3 px-4 text-right">Laxmi (₹)</th>
              <th className="py-3 px-4">Payment & Reference</th>
              <th className="py-3 px-4 text-center">Audit Status</th>
              <th className="py-3 px-4 text-right pr-6">Batch Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading && batches.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-stone-400">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-saffron-500" />
                  <span>Loading Sankirtan batches...</span>
                </td>
              </tr>
            ) : batches.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-stone-400">
                  <BookOpen className="w-10 h-10 mx-auto mb-2 text-stone-300" />
                  <p className="font-semibold text-stone-600">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              batches.map((batch) => {
                const bId = batch._id || batch.id;
                const isExpanded = expandedBatchId === bId;
                const isVerifying = verifyingId === bId;
                const devoteeDisplay =
                  batch.devoteeId?.spiritualName ||
                  batch.devoteeId?.materialName ||
                  batch.devoteeName ||
                  'Devotee Warrior';
                const itemsCount = batch.items?.length || 0;

                return (
                  <React.Fragment key={bId}>
                    {/* Main Batch Row */}
                    <tr
                      onClick={() => toggleExpand(bId)}
                      className={`hover:bg-amber-50/60 transition-colors cursor-pointer group ${
                        isExpanded ? 'bg-amber-50/40 font-medium' : ''
                      }`}
                    >
                      {/* Batch Name with Day & Date */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-saffron-50 text-saffron-800 border border-saffron-200 group-hover:bg-saffron-100 transition-colors">
                            <Calendar className="w-3.5 h-3.5 text-saffron-700" />
                          </span>
                          <div>
                            <div className="font-bold text-stone-900 font-serif text-sm group-hover:text-saffron-900 transition-colors">
                              {batch.batchName || 'Daily Sankirtan Batch'}
                            </div>
                            <div className="text-[11px] text-stone-500 flex items-center gap-1.5 font-mono">
                              <span>{batch.batchNumber}</span>
                              <span>•</span>
                              <span className="text-saffron-800 font-semibold">{itemsCount} sales/buyers</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Devotee */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-stone-800 font-cinzel">{devoteeDisplay}</div>
                        <div className="text-[11px] text-stone-500 font-mono">
                          {batch.devoteeId?.phone || batch.centerId?.name || 'Field Sankirtan'}
                        </div>
                      </td>

                      {/* Total Books */}
                      <td className="py-3.5 px-4 text-right font-bold text-saffron-800 font-mono text-sm">
                        {Number(batch.totalQty || 0).toLocaleString('en-IN')}
                      </td>

                      {/* Total Laxmi */}
                      <td className="py-3.5 px-4 text-right font-bold text-emerald-700 font-mono text-sm">
                        ₹{Number(batch.totalAmount || 0).toLocaleString('en-IN')}
                      </td>

                      {/* Payment & UTR */}
                      <td className="py-3.5 px-4 text-stone-700">
                        <div className="flex items-center gap-1.5 font-semibold text-xs">
                          <CreditCard className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{batch.paymentMode || 'UPI'}</span>
                        </div>
                        {batch.paymentRef ? (
                          <div className="text-[11px] font-mono text-stone-600 truncate max-w-[170px]" title={batch.paymentRef}>
                            Ref: {batch.paymentRef}
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-amber-800 italic">
                            No UTR Ref yet
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold font-mono text-[10px] ${
                            batch.status === 'Verified'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : batch.status === 'Rejected'
                              ? 'bg-red-100 text-red-800 border border-red-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}
                        >
                          {batch.status === 'Verified' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                          {batch.status === 'Rejected' && <XCircle className="w-3 h-3 text-red-600" />}
                          {batch.status === 'Pending Verification' && <Clock className="w-3 h-3 text-amber-600" />}
                          {batch.status || 'Pending Verification'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right pr-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          {/* Settle / Payment Proof Button for Devotee when not verified */}
                          {canSettle && batch.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={(e) => openSettleModal(e, batch)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs transition-colors cursor-pointer"
                              title="Update payment mode or UTR reference number for Incharge Audit"
                            >
                              <CreditCard className="w-3.5 h-3.5 text-amber-700" />
                              <span>{batch.paymentRef ? 'Edit Payment' : 'Add Payment'}</span>
                            </button>
                          )}

                          {/* 1-Click Verification for Center Incharge */}
                          {canVerify && batch.status === 'Pending Verification' && (
                            <>
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={(e) => handleAction(e, batch, true)}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer disabled:opacity-50"
                                title="Approve this daily settlement batch in 1 click"
                              >
                                {isVerifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={(e) => handleAction(e, batch, false)}
                                className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 transition-all cursor-pointer disabled:opacity-50"
                                title="Reject batch"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {/* Buyers Accordion Toggle */}
                          <button
                            type="button"
                            onClick={() => toggleExpand(bId)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs transition-colors cursor-pointer"
                            title="View individual buyer details"
                          >
                            <span>{isExpanded ? 'Hide' : `Buyers (${itemsCount})`}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Buyer Details Accordion */}
                    {isExpanded && (
                      <tr className="bg-amber-50/20 border-b border-amber-200/60">
                        <td colSpan={7} className="p-4 sm:p-5">
                          <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-inner space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-100">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-saffron-600" />
                                <h4 className="font-cinzel font-bold text-xs sm:text-sm text-stone-900">
                                  {batch.batchName} — Individual Book & Buyer Details ({itemsCount} Entries)
                                </h4>
                              </div>
                              <div className="text-xs text-stone-500 font-mono">
                                Spot: <strong className="text-stone-800">{batch.distributionSpot}</strong>
                              </div>
                            </div>

                            {/* Sub-table with individual buyers */}
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-amber-50/60 border-b border-amber-200 text-stone-600 font-semibold text-[10px] uppercase font-mono">
                                    <th className="py-2 px-3">#</th>
                                    <th className="py-2 px-3">Book Type</th>
                                    <th className="py-2 px-3 text-right">Qty</th>
                                    <th className="py-2 px-3 text-right">Laxmi (₹)</th>
                                    <th className="py-2 px-3">Recipient / Buyer Name</th>
                                    <th className="py-2 px-3">Buyer Phone</th>
                                    <th className="py-2 px-3">Notes / Remarks</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                  {batch.items && batch.items.length > 0 ? (
                                    batch.items.map((it, idx) => (
                                      <tr key={it._id || idx} className="hover:bg-amber-50/30">
                                        <td className="py-2.5 px-3 font-mono text-stone-400">{idx + 1}</td>
                                        <td className="py-2.5 px-3 font-bold text-stone-900 font-serif">
                                          {it.bookType}
                                          {it.bookCode && (
                                            <span className="ml-1 text-[10px] font-mono text-saffron-800 bg-saffron-50 px-1 py-0.2 rounded border border-saffron-200">
                                              {it.bookCode}
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3 text-right font-mono font-bold text-saffron-700">
                                          {it.qty}
                                        </td>
                                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                                          ₹{Number(it.amountCollected || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="py-2.5 px-3">
                                          {it.buyerName ? (
                                            <span className="font-semibold text-emerald-950 flex items-center gap-1">
                                              <User className="w-3 h-3 text-emerald-700" />
                                              {it.buyerName}
                                            </span>
                                          ) : (
                                            <span className="text-stone-400 italic text-[11px]">Direct Street Sale</span>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3 font-mono">
                                          {it.buyerPhone ? (
                                            <span className="text-stone-800 flex items-center gap-1">
                                              <Phone className="w-3 h-3 text-stone-400" />
                                              {it.buyerPhone}
                                            </span>
                                          ) : (
                                            <span className="text-stone-400">—</span>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-3 text-stone-500 text-[11px] max-w-[200px] truncate">
                                          {it.remarks || batch.remarks || '—'}
                                        </td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan={7} className="py-4 text-center text-stone-400 italic">
                                        No item entries found in this batch.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={10}
        onPageChange={onPageChange}
        isLoading={loading}
      />

      {/* Settle Batch Payment Modal */}
      <AnimatePresence>
        {settleBatchItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-left">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-md w-full border border-amber-200 shadow-2xl overflow-hidden p-6 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-cinzel font-bold text-sm text-stone-900">
                      Settle Batch Payment Proof
                    </h3>
                    <p className="text-[11px] text-stone-500">{settleBatchItem.batchName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSettleBatchItem(null)}
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {settleError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {settleError}
                </div>
              )}

              {/* Batch Summary */}
              <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-stone-500 block text-[10px]">Total Books</span>
                  <strong className="text-saffron-900 text-sm">{settleBatchItem.totalQty} Books</strong>
                </div>
                <div className="text-right">
                  <span className="text-stone-500 block text-[10px]">Total Laxmi to Remit</span>
                  <strong className="text-emerald-700 text-base font-bold">
                    ₹{settleBatchItem.totalAmount?.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <form onSubmit={handleSaveSettlement} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Payment Mode *
                  </label>
                  <select
                    value={settleMode}
                    onChange={(e) => setSettleMode(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900"
                  >
                    <option value="UPI">UPI / QR Code Scan</option>
                    <option value="Cash">Cash Deposited to Center Incharge</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    UTR / Transaction Ref / Receipt No.
                  </label>
                  <input
                    type="text"
                    required={settleMode === 'UPI'}
                    placeholder="e.g. 483920194821 or Cash handed over"
                    value={settleRef}
                    onChange={(e) => setSettleRef(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Remarks / Notes for Incharge
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Deposited cash at evening aarti stall..."
                    value={settleRemarks}
                    onChange={(e) => setSettleRemarks(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => setSettleBatchItem(null)}
                    disabled={isSettling}
                    className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-100 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSettling}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-saffron-600 to-amber-600 hover:from-saffron-700 hover:to-amber-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                  >
                    {isSettling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>Submit Payment Proof</span>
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