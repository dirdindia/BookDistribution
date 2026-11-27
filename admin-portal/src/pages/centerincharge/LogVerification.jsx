import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  BookOpen,
  Calendar,
  MapPin,
  Sparkles,
  Search,
  Filter,
  Check,
  X,
  Trash2,
  Loader2,
  RefreshCw,
  ExternalLink,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import BatchDistributionList from '../../components/BatchDistributionList';
import api from '../../api';

export default function LogVerification() {
  const { currentUser } = useAuth();
  const { showConfirm, showAlert } = useDialog();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending Verification');
  const [pendingCount, setPendingCount] = useState(0);

  // Fetch count of pending batches for badge
  const fetchPendingCount = useCallback(async () => {
    try {
      const res = await api.get('/distribution-batches', {
        params: { status: 'Pending Verification', limit: 'all' },
        skipLoader: true
      });
      setPendingCount(res.data?.data?.batches?.length || 0);
    } catch (err) {
      console.error('Failed to get pending batch count:', err);
    }
  }, []);

  const fetchBatches = useCallback(async (page = 1, search = searchTerm, status = statusFilter) => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        search: search.trim() || undefined
      };
      if (status !== 'All') {
        params.status = status;
      }

      const res = await api.get('/distribution-batches', { params, skipLoader: true });
      const data = res.data?.data || {};
      const items = data.batches || [];
      const pagination = data.pagination || res.data?.pagination || {};

      setBatches(items);
      setCurrentPage(pagination.page || page);
      setTotalPages(pagination.totalPages || 1);
      setTotalItems(pagination.total ?? items.length);
    } catch (err) {
      console.error('Failed to load distribution batches:', err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    fetchBatches(currentPage, searchTerm, statusFilter);
    fetchPendingCount();
  }, [currentPage, searchTerm, statusFilter, fetchBatches, fetchPendingCount]);

  // 1-Click Verification of an Entire Daily Settlement Batch
  const handleVerifyBatch = async (batch, approved = true) => {
    const actionName = approved ? 'Approve' : 'Reject';
    const statusVal = approved ? 'Verified' : 'Rejected';

    try {
      const verifierName =
        currentUser?.spiritualName || currentUser?.materialName || 'Center Incharge';

      await api.patch(`/distribution-batches/${batch._id || batch.id}/verify`, {
        status: statusVal,
        verifiedBy: `${verifierName} (Center Incharge)`
      });

      showAlert(
        'Success',
        `Daily Batch "${batch.batchName}" (${batch.totalQty} books, ₹${batch.totalAmount?.toLocaleString('en-IN')}) successfully marked as ${statusVal}!`
      );
      fetchBatches(currentPage, searchTerm, statusFilter);
      fetchPendingCount();
    } catch (err) {
      console.error('Batch verification failed:', err);
      showAlert('Error', err.response?.data?.message || `Failed to ${actionName} batch.`);
    }
  };

  return (
    <div className="space-y-6 pb-12 font-sans text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-saffron-700 text-xs font-semibold uppercase tracking-wider mb-2 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-saffron-600" />
            2.3.4 Daily Batch Settlement Audit & Verification
          </div>
          <h1 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 tracking-tight font-cinzel">
            Daily Sankirtan Settlement Batch Audit
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm mt-1">
            Audit daily book distribution settlements in <strong>1-click</strong> by checking single payment proof (UPI/Cash), while inspecting individual buyer contacts inside each batch.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center rounded-2xl bg-amber-100/60 p-1 border border-amber-300/80">
          {[
            { id: 'Pending Verification', label: `Pending Audit (${pendingCount})` },
            { id: 'Verified', label: 'Verified Batches' },
            { id: 'Rejected', label: 'Rejected' },
            { id: 'All', label: 'All Batches' }
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => {
                setStatusFilter(st.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-white text-saffron-800 shadow-sm font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Safety Notice Banner */}
      <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-sm block font-cinzel">1-Click Batch Verification & Automatic Rollup</span>
          <p className="text-stone-600 mt-0.5">
            When you approve a batch, all books in the batch are verified at once, payment is reconciled, targets update across Center & National dashboards, and buyer details are automatically converted into CRM Outreach leads.
          </p>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white rounded-3xl border border-amber-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-cinzel font-bold text-base text-stone-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-saffron-700" />
            Sankirtan Daily Settlement Batches ({totalItems})
          </h2>
          <p className="text-xs text-stone-500">
            Batches formatted with Day Name & Date. Click "Buyers (X)" on any row to inspect buyer details.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search batch name, devotee, UTR ref, buyer..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-saffron-500/20 focus:border-saffron-500"
            />
          </div>
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setCurrentPage(1);
              }}
              className="p-2 text-stone-400 hover:text-stone-700 rounded-xl hover:bg-stone-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Batch Distribution List Component with 1-Click Verification & Expandable Accordion */}
      <BatchDistributionList
        batches={batches}
        loading={loading}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={(p) => {
          setCurrentPage(p);
          fetchBatches(p, searchTerm, statusFilter);
        }}
        canVerify={true}
        onVerifyBatch={handleVerifyBatch}
        emptyMessage="No daily Sankirtan settlement batches matching this filter."
      />
    </div>
  );
}