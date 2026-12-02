import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../common/PortalScreenShell';
import {
  EmptyState,
  ErrorBanner,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  ProgressBar,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function CenterDashboardScreen({ navigation }) {
  const { currentUser } = useAuth();
  const centerId = getId(currentUser?.centerId);

  const [devotees, setDevotees] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [centerMetrics, setCenterMetrics] = useState({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rmkRes, pendRes, allDevRes, tgtRes, pageDevRes] = await Promise.all([
        api.get('/remarks', { params: { limit: 3 } }),
        api.get('/distribution-logs', { params: { status: 'Pending Verification', limit: 'all' } }),
        api.get('/devotees', { params: { limit: 'all', centerId: centerId || undefined } }),
        api.get('/targets', { params: { targetLevel: 'CENTER', centerId: centerId || undefined, limit: 10 } }),
        api.get('/devotees', {
          params: {
            page,
            limit: 10,
            search: searchTerm.trim() || undefined,
            centerId: centerId || undefined,
          },
        }),
      ]);

      setRemarks(rmkRes?.data?.data?.remarks || []);
      setPendingCount((pendRes?.data?.data?.logs || []).length);

      const allDevs = allDevRes?.data?.data?.devotees || [];
      const tgts = tgtRes?.data?.data?.targets || [];

      if (tgts.length > 0) {
        setCenterMetrics({
          targetQty: tgts.reduce((s, t) => s + Number(t.totalQty || 0), 0),
          targetLaxmi: tgts.reduce((s, t) => s + Number(t.totalLaxmi || 0), 0),
          achievedQty: tgts.reduce((s, t) => s + Number(t.achievedQty || 0), 0),
          achievedLaxmi: tgts.reduce((s, t) => s + Number(t.achievedLaxmi || 0), 0),
        });
      } else {
        setCenterMetrics({
          targetQty: allDevs.reduce((s, d) => s + Number(d.targetQty || 0), 0),
          targetLaxmi: allDevs.reduce((s, d) => s + Number(d.targetLaxmi || 0), 0),
          achievedQty: allDevs.reduce((s, d) => s + Number(d.achievedQty || 0), 0),
          achievedLaxmi: allDevs.reduce((s, d) => s + Number(d.achievedLaxmi || 0), 0),
        });
      }

      const pData = pageDevRes?.data?.data || {};
      setDevotees(pData.devotees || []);
      setPagination(pData.pagination || pageDevRes?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, centerId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pct = calcPercent(centerMetrics.achievedQty, centerMetrics.targetQty);

  return (
    <PortalScreenShell
      title="Center Command Center"
      subtitle="Center Sankirtan Progress & Team Summary"
      rightAction={
        <TouchableOpacity style={styles.refreshBtn} onPress={loadDashboard}>
          <Ionicons name="refresh" size={18} color={COLORS.saffron700} />
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadDashboard} />

      {pendingCount > 0 ? (
        <TouchableOpacity
          style={styles.alertBanner}
          onPress={() => navigation.navigate('LogVerification')}
          activeOpacity={0.85}
        >
          <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.saffron700} />
          <Text style={styles.alertText}>
            {pendingCount} pending log(s) awaiting center verification
          </Text>
          <Ionicons name="arrow-forward" size={16} color={COLORS.saffron700} />
        </TouchableOpacity>
      ) : null}

      <KpiGrid>
        <KpiCard title="Center Quota" value={formatNum(centerMetrics.targetQty)} subtitle={formatCurrency(centerMetrics.targetLaxmi)} icon="flag-outline" tone="amber" />
        <KpiCard title="Distributed" value={formatNum(centerMetrics.achievedQty)} subtitle={formatCurrency(centerMetrics.achievedLaxmi)} icon="book-outline" tone="emerald" />
        <KpiCard title="Realization" value={`${pct}%`} subtitle="Target completion" icon="trending-up-outline" tone="saffron" />
        <KpiCard title="Devotees" value={formatNum(pagination.total || devotees.length)} subtitle="Active team" icon="people-outline" tone="purple" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search devotees..."
        actionLabel="Directory"
        onActionPress={() => navigation.navigate('DevoteeManagement')}
      />

      {loading ? (
        <LoadingBox label="Loading devotee team..." />
      ) : devotees.length === 0 ? (
        <EmptyState title="No devotees found" />
      ) : (
        <SectionCard title="Devotee Performance Matrix" rightText={`${pagination.total || devotees.length} devotees`}>
          {devotees.map((d) => {
            const dpct = calcPercent(d.achievedQty, d.targetQty);
            return (
              <View key={getId(d)} style={styles.rowItem}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{d.spiritualName || d.materialName}</Text>
                    <Text style={styles.rowSub}>
                      {d.materialName} • Guide: {d.guideName || '—'}
                    </Text>
                  </View>
                  <Text style={styles.pct}>{dpct}%</Text>
                </View>
                <ProgressBar percent={dpct} />
                <Text style={styles.rowSub}>
                  {formatNum(d.achievedQty)} / {formatNum(d.targetQty)} books
                </Text>
              </View>
            );
          })}
        </SectionCard>
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      {remarks.length > 0 ? (
        <SectionCard title="Daily Sutras & Guidance">
          {remarks.map((r) => (
            <View key={getId(r)} style={styles.rowItem}>
              <View style={styles.rowTop}>
                <Text style={styles.rowTitle}>{r.title}</Text>
                <StatusBadge status={r.priority || 'Normal'} />
              </View>
              <Text style={styles.body}>{r.message || r.content}</Text>
              <Text style={styles.rowSub}>{formatDate(r.createdAt)}</Text>
            </View>
          ))}
        </SectionCard>
      ) : null}
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.amber100,
    borderWidth: 1,
    borderColor: COLORS.amber300,
  },
  alertText: { flex: 1, fontSize: 12.5, fontWeight: '700', color: COLORS.saffron800 },
  rowItem: { gap: 5, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.slate900 },
  rowSub: { fontSize: 11.5, color: COLORS.slate500 },
  pct: { fontSize: 12, fontWeight: '800', color: COLORS.saffron700 },
  body: { fontSize: 12.5, color: COLORS.slate700, lineHeight: 18 },
});
