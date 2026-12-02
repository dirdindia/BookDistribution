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

export default function CategoryDashboardScreen({ navigation }) {
  const { currentUser } = useAuth();
  const categoryId = getId(currentUser?.categoryId);

  const [centers, setCenters] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [catMetrics, setCatMetrics] = useState({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [rmkRes, tgtRes, allCtrRes, pageCtrRes] = await Promise.all([
        api.get('/remarks', { params: { limit: 3 } }),
        api.get('/targets', { params: { targetLevel: 'CATEGORY', categoryId: categoryId || undefined, limit: 10 } }),
        api.get('/centers', { params: { limit: 'all', categoryId: categoryId || undefined } }),
        api.get('/centers', {
          params: {
            page,
            limit: 10,
            search: searchTerm.trim() || undefined,
            categoryId: categoryId || undefined,
          },
        }),
      ]);

      setRemarks(rmkRes?.data?.data?.remarks || []);
      const allCtrs = allCtrRes?.data?.data?.centers || [];
      const tgts = tgtRes?.data?.data?.targets || [];

      if (tgts.length > 0) {
        setCatMetrics({
          targetQty: tgts.reduce((s, t) => s + Number(t.totalQty || 0), 0),
          targetLaxmi: tgts.reduce((s, t) => s + Number(t.totalLaxmi || 0), 0),
          achievedQty: tgts.reduce((s, t) => s + Number(t.achievedQty || 0), 0),
          achievedLaxmi: tgts.reduce((s, t) => s + Number(t.achievedLaxmi || 0), 0),
        });
      } else {
        setCatMetrics({
          targetQty: allCtrs.reduce((s, c) => s + Number(c.targetQty || 0), 0),
          targetLaxmi: allCtrs.reduce((s, c) => s + Number(c.targetLaxmi || 0), 0),
          achievedQty: allCtrs.reduce((s, c) => s + Number(c.achievedQty || 0), 0),
          achievedLaxmi: allCtrs.reduce((s, c) => s + Number(c.achievedLaxmi || 0), 0),
        });
      }

      const pData = pageCtrRes?.data?.data || {};
      setCenters(pData.centers || []);
      setPagination(pData.pagination || pageCtrRes?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, categoryId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pct = calcPercent(catMetrics.achievedQty, catMetrics.targetQty);
  const totalDevotees = centers.reduce((s, c) => s + Number(c.devoteeCount || 0), 0);

  return (
    <PortalScreenShell
      title="Category Overview"
      subtitle="Category Command Center & Metrics"
      rightAction={
        <TouchableOpacity style={styles.refreshBtn} onPress={loadDashboard}>
          <Ionicons name="refresh" size={18} color={COLORS.saffron700} />
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadDashboard} />

      <KpiGrid>
        <KpiCard title="Category Target" value={formatNum(catMetrics.targetQty)} subtitle={formatCurrency(catMetrics.targetLaxmi)} icon="flag-outline" tone="amber" />
        <KpiCard title="Achieved" value={formatNum(catMetrics.achievedQty)} subtitle={formatCurrency(catMetrics.achievedLaxmi)} icon="book-outline" tone="emerald" />
        <KpiCard title="Fulfillment" value={`${pct}%`} subtitle="Target realization" icon="trending-up-outline" tone="saffron" />
        <KpiCard title="Centers" value={formatNum(pagination.total || centers.length)} subtitle={`${totalDevotees} devotees`} icon="business-outline" tone="purple" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search centers..."
        actionLabel="Centers"
        onActionPress={() => navigation.navigate('CenterManagement')}
      />

      {loading ? (
        <LoadingBox label="Loading category centers..." />
      ) : centers.length === 0 ? (
        <EmptyState title="No centers found" />
      ) : (
        <SectionCard title="Centers Performance Matrix" rightText={`${pagination.total || centers.length} centers`}>
          {centers.map((ctr) => {
            const cpct = calcPercent(ctr.achievedQty, ctr.targetQty);
            return (
              <View key={getId(ctr)} style={styles.rowItem}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{ctr.name}</Text>
                    <Text style={styles.rowSub}>
                      {ctr.inchargeSpiritualName || ctr.inchargeName || 'Incharge'} • {ctr.devoteeCount || 0} devotees
                    </Text>
                  </View>
                  <Text style={styles.pct}>{cpct}%</Text>
                </View>
                <ProgressBar percent={cpct} />
                <Text style={styles.rowSub}>
                  {formatNum(ctr.achievedQty)} / {formatNum(ctr.targetQty)} books
                </Text>
              </View>
            );
          })}
        </SectionCard>
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      {remarks.length > 0 ? (
        <SectionCard title="Guidance & Circulars">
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
  rowItem: { gap: 5, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.slate900 },
  rowSub: { fontSize: 11.5, color: COLORS.slate500 },
  pct: { fontSize: 12, fontWeight: '800', color: COLORS.saffron700 },
  body: { fontSize: 12.5, color: COLORS.slate700, lineHeight: 18 },
});
