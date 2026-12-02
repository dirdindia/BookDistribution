import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../common/PortalScreenShell';
import BatchDistributionList from '../../components/shared/BatchDistributionList';
import { showAlert } from '../../utils/alerts';
import {
  ErrorBanner,
  LoadingBox,
  PaginationBar,
  SearchFilterBar,
} from '../../components/common/PortalComponents';
import { extractError } from '../../utils/formatters';

const STATUS_TABS = ['Pending Verification', 'Verified', 'Rejected', 'All'];

export default function LogVerificationScreen() {
  const { currentUser } = useAuth();
  const [batches, setBatches] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Pending Verification');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/distribution-batches', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setBatches(data.batches || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const handleVerify = async (batchId, nextStatus) => {
    try {
      const verifierName = currentUser?.spiritualName || currentUser?.name || 'Center Incharge';
      await api.patch(`/distribution-batches/${batchId}/verify`, {
        status: nextStatus,
        verifiedBy: `${verifierName} (Center Incharge)`,
      });
      loadBatches();
    } catch (err) {
      showAlert('Verification Error', extractError(err));
    }
  };

  return (
    <PortalScreenShell title="Daily Log Verification" subtitle="Approve or Review Distribution Logs">
      <ErrorBanner message={error} onRetry={loadBatches} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search batch, devotee, UTR, buyer..."
        chips={STATUS_TABS}
        selectedChip={statusFilter}
        onSelectChip={(s) => {
          setStatusFilter(s);
          setPage(1);
        }}
      />

      {loading ? (
        <LoadingBox label="Loading distribution batches..." />
      ) : (
        <BatchDistributionList
          batches={batches}
          canVerify
          onVerify={handleVerify}
          onRefresh={loadBatches}
        />
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />
    </PortalScreenShell>
  );
}
