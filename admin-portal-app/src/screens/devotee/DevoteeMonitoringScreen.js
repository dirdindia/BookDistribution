import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../common/PortalScreenShell';
import BatchDistributionList from '../../components/shared/BatchDistributionList';
import RecordBatchModal from '../../components/shared/RecordBatchModal';
import {
  ErrorBanner,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  PickerField,
  SearchFilterBar,
} from '../../components/common/PortalComponents';
import { extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const STATUS_OPTS = ['All', 'Verified', 'Pending Verification', 'Rejected'];

export default function DevoteeMonitoringScreen() {
  const { currentUser } = useAuth();
  const [books, setBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [devoteeProfile, setDevoteeProfile] = useState(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [batches, setBatches] = useState([]);
  const [stats, setStats] = useState({ totalBooks: 0, totalLaxmi: 0, verifiedCount: 0, pendingCount: 0 });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recordOpen, setRecordOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const searchHint = currentUser?.email || currentUser?.username || '';
      const [bookRes, campRes, devRes] = await Promise.all([
        api.get('/books', { params: { limit: 'all' } }),
        api.get('/campaigns', { params: { limit: 'all' } }),
        api.get('/devotees', { params: { search: searchHint || undefined, limit: 1 } }),
      ]);

      setBooks(bookRes?.data?.data?.books || []);
      setCampaigns(campRes?.data?.data?.campaigns || []);
      const profile = devRes?.data?.data?.devotees?.[0] || null;
      setDevoteeProfile(profile);

      const devoteeId = getId(profile) || getId(currentUser?.devoteeId);
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;

      const [logsRes, batchRes] = await Promise.all([
        api.get('/distribution-logs', {
          params: { limit: 1000, devoteeId: devoteeId || undefined, campaignId: campParam },
        }),
        api.get('/distribution-batches', {
          params: {
            page,
            limit: 10,
            devoteeId: devoteeId || undefined,
            campaignId: campParam,
            status: statusFilter !== 'All' ? statusFilter : undefined,
            search: searchTerm.trim() || undefined,
          },
        }),
      ]);

      const allLogs = logsRes?.data?.data?.logs || [];
      const verified = allLogs.filter((l) => l.status === 'Verified');
      const pending = allLogs.filter((l) => l.status === 'Pending Verification');
      setStats({
        totalBooks: verified.reduce((s, l) => s + Number(l.qty || 0), 0),
        totalLaxmi: verified.reduce((s, l) => s + Number(l.amountCollected || 0), 0),
        verifiedCount: verified.length,
        pendingCount: pending.length,
      });

      const bData = batchRes?.data?.data || {};
      setBatches(bData.batches || []);
      setPagination(bData.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [currentUser, selectedCampaignId, statusFilter, searchTerm, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <PortalScreenShell
      title="Live Sankirtan Tracker"
      subtitle="Submission History & Verification Status"
      rightAction={
        <TouchableOpacity style={styles.recordBtn} onPress={() => setRecordOpen(true)}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.recordText}>Record</Text>
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadData} />

      <PickerField
        label="Campaign"
        value={selectedCampaignId}
        options={[
          { label: 'All Campaigns', value: 'All' },
          ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
        ]}
        onSelect={(v) => {
          setSelectedCampaignId(v);
          setPage(1);
        }}
      />

      <KpiGrid>
        <KpiCard title="Distributed" value={formatNum(stats.totalBooks)} icon="book-outline" tone="emerald" />
        <KpiCard title="Laxmi Remitted" value={formatCurrency(stats.totalLaxmi)} icon="wallet-outline" tone="saffron" />
        <KpiCard title="Verified Logs" value={formatNum(stats.verifiedCount)} icon="checkmark-done-outline" tone="amber" />
        <KpiCard title="Pending Audit" value={formatNum(stats.pendingCount)} icon="time-outline" tone="purple" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search batch or UTR..."
        chips={STATUS_OPTS}
        selectedChip={statusFilter}
        onSelectChip={(s) => {
          setStatusFilter(s);
          setPage(1);
        }}
      />

      {loading ? (
        <LoadingBox label="Loading submissions..." />
      ) : (
        <BatchDistributionList batches={batches} canSettle onRefresh={loadData} />
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      <RecordBatchModal
        visible={recordOpen}
        onClose={() => setRecordOpen(false)}
        onSuccess={loadData}
        books={books}
        campaigns={campaigns}
        devoteeProfile={devoteeProfile}
      />
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  recordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.saffron600,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  recordText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
});
