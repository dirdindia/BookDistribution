import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../common/PortalScreenShell';
import BatchDistributionList from '../../components/shared/BatchDistributionList';
import RecordBatchModal from '../../components/shared/RecordBatchModal';
import {
  EmptyState,
  ErrorBanner,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  PickerField,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function DevoteeDashboardScreen({ navigation }) {
  const { currentUser } = useAuth();
  const [books, setBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [devoteeProfile, setDevoteeProfile] = useState(null);
  const [batches, setBatches] = useState([]);
  const [leads, setLeads] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [stats, setStats] = useState({ targetQty: 0, distributedQty: 0, laxmiCollected: 0, leadsCount: 0 });

  const [activeTab, setActiveTab] = useState('logs');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recordModalOpen, setRecordModalOpen] = useState(false);

  const loadMasterAndStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const searchHint = currentUser?.email || currentUser?.username || '';
      const [bookRes, campRes, devRes, rmkRes] = await Promise.all([
        api.get('/books', { params: { limit: 'all' } }),
        api.get('/campaigns', { params: { limit: 'all' } }),
        api.get('/devotees', { params: { search: searchHint || undefined, limit: 1 } }),
        api.get('/remarks', { params: { limit: 5 } }),
      ]);

      const loadedBooks = bookRes?.data?.data?.books || [];
      const loadedCamps = campRes?.data?.data?.campaigns || [];
      const profile = devRes?.data?.data?.devotees?.[0] || null;
      setBooks(loadedBooks);
      setCampaigns(loadedCamps);
      setDevoteeProfile(profile);
      setRemarks(rmkRes?.data?.data?.remarks || []);

      const devoteeId = getId(profile) || getId(currentUser?.devoteeId);
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;

      const [tgtRes, vBatchRes, leadRes] = await Promise.all([
        api.get('/targets', {
          params: { targetLevel: 'DEVOTEE', devoteeId: devoteeId || undefined, limit: 100, campaignId: campParam },
        }),
        api.get('/distribution-batches', {
          params: { devoteeId: devoteeId || undefined, status: 'Verified', limit: 1000, campaignId: campParam },
        }),
        api.get('/leads', {
          params: { page: activeTab === 'leads' ? page : 1, limit: 10, devoteeId: devoteeId || undefined, campaignId: campParam, search: activeTab === 'leads' ? searchTerm.trim() || undefined : undefined },
        }),
      ]);

      const tgts = tgtRes?.data?.data?.targets || [];
      const vBatches = vBatchRes?.data?.data?.batches || [];
      const targetQty = tgts.reduce((s, t) => s + Number(t.totalQty || 0), 0) || Number(profile?.targetQty || 0);
      const distributedQty = vBatches.reduce((s, b) => s + Number(b.totalQty || 0), 0);
      const laxmiCollected = vBatches.reduce((s, b) => s + Number(b.totalAmount || 0), 0);

      const leadsData = leadRes?.data?.data || {};
      setLeads(leadsData.leads || []);

      setStats({
        targetQty,
        distributedQty,
        laxmiCollected,
        leadsCount: leadsData.pagination?.total ?? (leadsData.leads || []).length,
      });

      const batchListRes = await api.get('/distribution-batches', {
        params: {
          page: activeTab === 'logs' ? page : 1,
          limit: 10,
          devoteeId: devoteeId || undefined,
          campaignId: campParam,
          search: activeTab === 'logs' ? searchTerm.trim() || undefined : undefined,
        },
      });
      const bData = batchListRes?.data?.data || {};
      setBatches(bData.batches || []);
      if (activeTab === 'logs') {
        setPagination(bData.pagination || { totalPages: 1, total: 0 });
      } else if (activeTab === 'leads') {
        setPagination(leadsData.pagination || { totalPages: 1, total: 0 });
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [currentUser, selectedCampaignId, activeTab, page, searchTerm]);

  useEffect(() => {
    loadMasterAndStats();
  }, [loadMasterAndStats]);

  const pct = calcPercent(stats.distributedQty, stats.targetQty);
  const topSutra = remarks[0];

  return (
    <PortalScreenShell
      title="My Target & Distribution"
      subtitle="Log Daily Sankirtan Books"
      rightAction={
        <TouchableOpacity style={styles.recordBtn} onPress={() => setRecordModalOpen(true)}>
          <Ionicons name="add" size={18} color="#FFFFFF" />
          <Text style={styles.recordBtnText}>Log</Text>
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadMasterAndStats} />

      {topSutra ? (
        <View style={styles.sutraBanner}>
          <Ionicons name="sparkles-outline" size={18} color={COLORS.saffron700} />
          <View style={{ flex: 1 }}>
            <Text style={styles.sutraTitle}>{topSutra.title}</Text>
            <Text style={styles.sutraBody} numberOfLines={2}>
              {topSutra.content || topSutra.message}
            </Text>
          </View>
        </View>
      ) : null}

      <PickerField
        label="Campaign"
        value={selectedCampaignId}
        options={[
          { label: 'All Campaigns', value: 'All' },
          ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
        ]}
        onSelect={(val) => {
          setSelectedCampaignId(val);
          setPage(1);
        }}
      />

      <KpiGrid>
        <KpiCard title="Target" value={formatNum(stats.targetQty)} subtitle={`${pct}% completed`} icon="flag-outline" tone="amber" />
        <KpiCard title="Verified Books" value={formatNum(stats.distributedQty)} icon="book-outline" tone="emerald" />
        <KpiCard title="Laxmi" value={formatCurrency(stats.laxmiCollected)} icon="wallet-outline" tone="saffron" />
        <KpiCard title="Outreach Leads" value={formatNum(stats.leadsCount)} icon="people-outline" tone="purple" />
      </KpiGrid>

      <View style={styles.tabRow}>
        {[
          { key: 'logs', label: 'Batches' },
          { key: 'leads', label: 'Leads' },
          { key: 'remarks', label: 'Guidance' },
        ].map((t) => {
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabPill, active && styles.tabPillActive]}
              onPress={() => {
                setActiveTab(t.key);
                setPage(1);
              }}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab !== 'remarks' ? (
        <SearchFilterBar
          searchValue={searchTerm}
          onSearchChange={(t) => {
            setSearchTerm(t);
            setPage(1);
          }}
          placeholder={activeTab === 'logs' ? 'Search batch or UTR...' : 'Search leads...'}
          actionLabel={activeTab === 'logs' ? 'Record' : 'Leads'}
          onActionPress={() =>
            activeTab === 'logs' ? setRecordModalOpen(true) : navigation.navigate('DevoteeLeads')
          }
        />
      ) : null}

      {loading ? (
        <LoadingBox label="Loading Sankirtan workspace..." />
      ) : activeTab === 'logs' ? (
        <>
          <BatchDistributionList batches={batches} canSettle onRefresh={loadMasterAndStats} />
          <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />
        </>
      ) : activeTab === 'leads' ? (
        <>
          {leads.length === 0 ? (
            <EmptyState title="No outreach leads yet" />
          ) : (
            <View style={{ gap: 10 }}>
              {leads.map((ld) => (
                <SectionCard key={getId(ld)}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{ld.contactName}</Text>
                    <StatusBadge status={ld.status} />
                  </View>
                  <Text style={styles.rowSub}>
                    {ld.phone} {ld.cityArea ? `• ${ld.cityArea}` : ''}
                  </Text>
                  {ld.bookInterest ? (
                    <Text style={styles.rowSub}>Interest: {ld.bookInterest}</Text>
                  ) : null}
                </SectionCard>
              ))}
            </View>
          )}
          <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />
        </>
      ) : (
        <View style={{ gap: 10 }}>
          {remarks.length === 0 ? (
            <EmptyState title="No guidance circulars" />
          ) : (
            remarks.map((r) => (
              <SectionCard key={getId(r)}>
                <View style={styles.rowTop}>
                  <Text style={styles.rowTitle}>{r.title}</Text>
                  <StatusBadge status={r.priority || 'Normal'} />
                </View>
                <Text style={styles.body}>{r.content || r.message}</Text>
                <Text style={styles.rowSub}>{formatDate(r.createdAt)}</Text>
              </SectionCard>
            ))
          )}
        </View>
      )}

      <RecordBatchModal
        visible={recordModalOpen}
        onClose={() => setRecordModalOpen(false)}
        onSuccess={loadMasterAndStats}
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
  recordBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  sutraBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.amber100,
    borderWidth: 1,
    borderColor: COLORS.amber300,
  },
  sutraTitle: { fontSize: 13, fontWeight: '700', color: COLORS.saffron800 },
  sutraBody: { fontSize: 12, color: COLORS.slate700, marginTop: 2 },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  tabPillActive: { backgroundColor: COLORS.saffron600, borderColor: COLORS.saffron600 },
  tabText: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  tabTextActive: { color: '#FFFFFF' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.slate900 },
  rowSub: { fontSize: 12, color: COLORS.slate500 },
  body: { fontSize: 13, color: COLORS.slate700, lineHeight: 18 },
});
