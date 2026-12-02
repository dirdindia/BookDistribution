import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import api from '../../services/api';
import {
  EmptyState,
  ErrorBanner,
  FormModal,
  KpiCard,
  KpiGrid,
  LoadingBox,
  ProgressBar,
  StatusBadge,
} from '../common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

/**
 * Drilldown inspector modal used across National, Temple, Category, and Center monitoring screens.
 */
export default function MonitoringDrilldownModal({
  visible,
  onClose,
  entity,
  levelType = 'TEMPLE',
  campaignId = 'All',
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [childrenList, setChildrenList] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);

  useEffect(() => {
    if (!visible || !entity) return;
    let active = true;
    const id = getId(entity);

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const campParam = campaignId && campaignId !== 'All' ? campaignId : undefined;
        let childReq = Promise.resolve({ data: { data: {} } });
        const logParams = { limit: 10, campaignId: campParam };

        if (levelType === 'TEMPLE') {
          childReq = api.get('/categories', { params: { templeId: id, limit: 'all', campaignId: campParam } });
          logParams.templeId = id;
        } else if (levelType === 'CATEGORY') {
          childReq = api.get('/centers', { params: { categoryId: id, limit: 'all', campaignId: campParam } });
          logParams.categoryId = id;
        } else if (levelType === 'CENTER') {
          childReq = api.get('/devotees', { params: { centerId: id, limit: 'all', campaignId: campParam } });
          logParams.centerId = id;
        } else {
          logParams.devoteeId = id;
        }

        const [childRes, logsRes] = await Promise.all([
          childReq,
          api.get('/distribution-logs', { params: logParams }),
        ]);

        if (!active) return;
        const rawChildren =
          childRes?.data?.data?.categories ||
          childRes?.data?.data?.centers ||
          childRes?.data?.data?.devotees ||
          [];
        setChildrenList(rawChildren);
        setRecentLogs(logsRes?.data?.data?.logs || []);
      } catch (err) {
        if (active) setError(extractError(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      active = false;
    };
  }, [visible, entity, levelType, campaignId]);

  if (!entity) return null;

  const targetQty = Number(entity.targetQty || 0);
  const achievedQty = Number(entity.achievedQty || 0);
  const pct = calcPercent(achievedQty, targetQty);
  const childLabel =
    levelType === 'TEMPLE'
      ? 'Categories Breakdown'
      : levelType === 'CATEGORY'
      ? 'Centers Breakdown'
      : levelType === 'CENTER'
      ? 'Devotees Breakdown'
      : null;

  return (
    <FormModal
      visible={visible}
      title={entity.name || entity.spiritualName || entity.materialName || 'Details'}
      subtitle={`${levelType} Drilldown`}
      onClose={onClose}
      hideFooter
    >
      <ErrorBanner message={error} />
      <KpiGrid>
        <KpiCard
          title="Target"
          value={formatNum(targetQty)}
          subtitle={formatCurrency(entity.targetLaxmi)}
          icon="flag-outline"
          tone="amber"
        />
        <KpiCard
          title="Achieved"
          value={formatNum(achievedQty)}
          subtitle={`${pct}% • ${formatCurrency(entity.achievedLaxmi)}`}
          icon="book-outline"
          tone="emerald"
        />
      </KpiGrid>

      {loading ? (
        <LoadingBox label="Loading drilldown metrics..." />
      ) : (
        <>
          {childLabel ? (
            <View style={styles.section}>
              <Text style={styles.heading}>
                {childLabel} ({childrenList.length})
              </Text>
              {childrenList.length === 0 ? (
                <EmptyState title="No sub-units found" />
              ) : (
                childrenList.map((ch) => {
                  const cpct = calcPercent(ch.achievedQty, ch.targetQty);
                  return (
                    <View key={getId(ch)} style={styles.rowCard}>
                      <View style={styles.rowTop}>
                        <Text style={styles.rowTitle}>
                          {ch.name || ch.spiritualName || ch.materialName}
                        </Text>
                        <Text style={styles.rowPct}>{cpct}%</Text>
                      </View>
                      <ProgressBar percent={cpct} />
                      <Text style={styles.rowSub}>
                        {formatNum(ch.achievedQty)} / {formatNum(ch.targetQty)} books
                      </Text>
                    </View>
                  );
                })
              )}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.heading}>Recent Distribution Logs ({recentLogs.length})</Text>
            {recentLogs.length === 0 ? (
              <EmptyState title="No recent logs" />
            ) : (
              recentLogs.map((lg) => (
                <View key={getId(lg)} style={styles.rowCard}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>
                      {lg.bookCode || lg.bookType || 'Books'} × {lg.qty || 0}
                    </Text>
                    <StatusBadge status={lg.status || 'Verified'} />
                  </View>
                  <Text style={styles.rowSub}>
                    {lg.devoteeName || 'Devotee'} • {formatCurrency(lg.amountCollected)}
                  </Text>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </FormModal>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  heading: { fontSize: 13, fontWeight: '700', color: COLORS.slate800 },
  rowCard: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    gap: 5,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowTitle: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.slate900 },
  rowPct: { fontSize: 12, fontWeight: '700', color: COLORS.saffron700 },
  rowSub: { fontSize: 11.5, color: COLORS.slate600 },
});
