import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../../screens/common/PortalScreenShell';
import MonitoringDrilldownModal from './MonitoringDrilldownModal';
import {
  EmptyState,
  ErrorBanner,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  PickerField,
  ProgressBar,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const META = {
  TEMPLE: {
    title: 'National Analytics',
    subtitle: 'Pan-India Sankirtan Reports & Insights',
    endpoint: '/temples',
    dataKey: 'temples',
    unitLabel: 'Temples',
    zones: ['All', 'North India', 'West India', 'East India', 'South India', 'Central India'],
  },
  CATEGORY: {
    title: 'Real-Time Monitoring',
    subtitle: 'Live Temple Distribution Tracking',
    endpoint: '/categories',
    dataKey: 'categories',
    unitLabel: 'Categories',
  },
  CENTER: {
    title: 'Real-Time Monitoring',
    subtitle: 'Live Category & Center Progress',
    endpoint: '/centers',
    dataKey: 'centers',
    unitLabel: 'Centers',
  },
  DEVOTEE: {
    title: 'Real-Time Monitoring',
    subtitle: 'Live Center Sankirtan Tracker',
    endpoint: '/devotees',
    dataKey: 'devotees',
    unitLabel: 'Devotees',
  },
};

export default function MonitoringTemplate({ levelType = 'TEMPLE' }) {
  const { currentUser } = useAuth();
  const cfg = META[levelType] || META.TEMPLE;

  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [selectedZone, setSelectedZone] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [items, setItems] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drillEntity, setDrillEntity] = useState(null);

  const loadCampaigns = useCallback(async () => {
    try {
      const res = await api.get('/campaigns', { params: { limit: 'all' } });
      setCampaigns(res?.data?.data?.campaigns || []);
    } catch (e) {
      // Ignore
    }
  }, []);

  const loadMonitoring = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;
      const scope = {};
      if (levelType === 'CATEGORY' && currentUser?.templeId) scope.templeId = getId(currentUser.templeId);
      if (levelType === 'CENTER' && currentUser?.categoryId) scope.categoryId = getId(currentUser.categoryId);
      if (levelType === 'DEVOTEE' && currentUser?.centerId) scope.centerId = getId(currentUser.centerId);

      const [entRes, logsRes] = await Promise.all([
        api.get(cfg.endpoint, {
          params: {
            page,
            limit: 10,
            campaignId: campParam,
            zone: cfg.zones && selectedZone !== 'All' ? selectedZone : undefined,
            search: searchTerm.trim() || undefined,
            ...scope,
          },
        }),
        api.get('/distribution-logs', {
          params: {
            limit: 6,
            status: 'Verified',
            campaignId: campParam,
            ...scope,
          },
        }),
      ]);

      const data = entRes?.data?.data || {};
      setItems(data[cfg.dataKey] || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
      setRecentLogs(logsRes?.data?.data?.logs || []);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, selectedCampaignId, selectedZone, searchTerm, levelType]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  useEffect(() => {
    loadMonitoring();
  }, [loadMonitoring]);

  const totalTarget = items.reduce((s, x) => s + Number(x.targetQty || 0), 0);
  const totalAchieved = items.reduce((s, x) => s + Number(x.achievedQty || 0), 0);
  const totalLaxmi = items.reduce((s, x) => s + Number(x.achievedLaxmi || 0), 0);
  const overallPct = calcPercent(totalAchieved, totalTarget);

  return (
    <PortalScreenShell title={cfg.title} subtitle={cfg.subtitle}>
      <ErrorBanner message={error} onRetry={loadMonitoring} />

      <PickerField
        label="Campaign Filter"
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
        <KpiCard
          title="Target Books"
          value={formatNum(totalTarget)}
          icon="flag-outline"
          tone="amber"
        />
        <KpiCard
          title="Distributed"
          value={formatNum(totalAchieved)}
          subtitle={formatCurrency(totalLaxmi)}
          icon="book-outline"
          tone="emerald"
        />
        <KpiCard
          title="Fulfillment"
          value={`${overallPct}%`}
          icon="analytics-outline"
          tone="saffron"
        />
        <KpiCard
          title={cfg.unitLabel}
          value={formatNum(pagination.total || items.length)}
          icon="business-outline"
          tone="purple"
        />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(txt) => {
          setSearchTerm(txt);
          setPage(1);
        }}
        placeholder={`Search ${cfg.unitLabel.toLowerCase()}...`}
        chips={cfg.zones}
        selectedChip={selectedZone}
        onSelectChip={(z) => {
          setSelectedZone(z);
          setPage(1);
        }}
      />

      {loading ? (
        <LoadingBox label={`Loading ${cfg.unitLabel.toLowerCase()} leaderboard...`} />
      ) : items.length === 0 ? (
        <EmptyState title={`No ${cfg.unitLabel.toLowerCase()} data found`} />
      ) : (
        <View style={styles.list}>
          {items.map((item, idx) => {
            const pct = calcPercent(item.achievedQty, item.targetQty);
            const title =
              item.name || item.spiritualName || item.materialName || cfg.unitLabel;
            const sub =
              item.locationName ||
              item.locationId?.name ||
              item.coordinatorSpiritualName ||
              item.inchargeName ||
              item.guideName ||
              '';
            return (
              <TouchableOpacity
                key={getId(item)}
                activeOpacity={0.85}
                onPress={() => setDrillEntity(item)}
              >
                <SectionCard>
                  <View style={styles.rowTop}>
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankText}>#{(page - 1) * 10 + idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>{title}</Text>
                      {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
                    </View>
                    <StatusBadge status={item.status || 'Active'} />
                  </View>

                  <ProgressBar percent={pct} />

                  <View style={styles.metricsRow}>
                    <Text style={styles.metricText}>
                      {formatNum(item.achievedQty)} / {formatNum(item.targetQty)} books ({pct}%)
                    </Text>
                    <Text style={styles.laxmiText}>{formatCurrency(item.achievedLaxmi)}</Text>
                  </View>

                  <View style={styles.drillRow}>
                    <Text style={styles.drillLink}>Tap for breakdown & logs</Text>
                    <Ionicons name="chevron-forward" size={14} color={COLORS.saffron700} />
                  </View>
                </SectionCard>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <PaginationBar
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        onPageChange={setPage}
      />

      {recentLogs.length > 0 ? (
        <SectionCard title="Recent Verified Stream" rightText={`${recentLogs.length} latest`}>
          {recentLogs.map((lg) => (
            <View key={getId(lg)} style={styles.streamRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.streamTitle}>
                  {lg.bookCode || lg.bookType} × {lg.qty || 0}
                </Text>
                <Text style={styles.streamSub}>
                  {lg.devoteeName || 'Devotee'} • {lg.templeName || lg.centerName || ''}
                </Text>
              </View>
              <Text style={styles.streamAmt}>{formatCurrency(lg.amountCollected)}</Text>
            </View>
          ))}
        </SectionCard>
      ) : null}

      <MonitoringDrilldownModal
        visible={Boolean(drillEntity)}
        onClose={() => setDrillEntity(null)}
        entity={drillEntity}
        levelType={levelType}
        campaignId={selectedCampaignId}
      />
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.amber100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { fontSize: 11.5, fontWeight: '800', color: COLORS.saffron800 },
  rowTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.slate900 },
  rowSub: { fontSize: 11.5, color: COLORS.slate500 },
  metricsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metricText: { fontSize: 12, fontWeight: '600', color: COLORS.slate700 },
  laxmiText: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald700 },
  drillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  drillLink: { fontSize: 11.5, fontWeight: '700', color: COLORS.saffron700 },
  streamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  streamTitle: { fontSize: 13, fontWeight: '600', color: COLORS.slate800 },
  streamSub: { fontSize: 11, color: COLORS.slate500 },
  streamAmt: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald700 },
});
