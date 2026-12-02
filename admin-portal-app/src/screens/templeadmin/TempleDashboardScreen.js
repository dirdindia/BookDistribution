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
  PickerField,
  ProgressBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function TempleDashboardScreen({ navigation }) {
  const { currentUser } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [categories, setCategories] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [templeTarget, setTempleTarget] = useState({ targetQty: 0, targetLaxmi: 0, achievedQty: 0, achievedLaxmi: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const templeId = getId(currentUser?.templeId);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;
      const reqs = [
        api.get('/campaigns', { params: { limit: 'all' } }),
        api.get('/categories', { params: { limit: 'all', campaignId: campParam, templeId: templeId || undefined } }),
        api.get('/remarks', { params: { limit: 5 } }),
        api.get('/targets', { params: { targetLevel: 'TEMPLE', templeId: templeId || undefined, limit: 10, campaignId: campParam } }),
      ];

      const [cmpRes, catRes, rmkRes, tgtRes] = await Promise.all(reqs);

      const loadedCamps = cmpRes?.data?.data?.campaigns || [];
      setCampaigns(loadedCamps);
      const cats = catRes?.data?.data?.categories || [];
      setCategories(cats);
      const rmks = (rmkRes?.data?.data?.remarks || []).filter(
        (r) => r.level === 'TEMPLE_TO_CATEGORY' || r.level === 'NATIONAL_BROADCAST' || !r.level
      );
      setRemarks(rmks);

      const tgts = (tgtRes?.data?.data?.targets || []).filter((t) => Number(t.totalQty || 0) > 0);
      if (tgts.length > 0) {
        setTempleTarget({
          targetQty: tgts.reduce((s, t) => s + Number(t.totalQty || 0), 0),
          targetLaxmi: tgts.reduce((s, t) => s + Number(t.totalLaxmi || 0), 0),
          achievedQty: tgts.reduce((s, t) => s + Number(t.achievedQty || 0), 0),
          achievedLaxmi: tgts.reduce((s, t) => s + Number(t.achievedLaxmi || 0), 0),
        });
      } else {
        setTempleTarget({
          targetQty: cats.reduce((s, c) => s + Number(c.targetQty || 0), 0),
          targetLaxmi: cats.reduce((s, c) => s + Number(c.targetLaxmi || 0), 0),
          achievedQty: cats.reduce((s, c) => s + Number(c.achievedQty || 0), 0),
          achievedLaxmi: cats.reduce((s, c) => s + Number(c.achievedLaxmi || 0), 0),
        });
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [selectedCampaignId, templeId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const pct = calcPercent(templeTarget.achievedQty, templeTarget.targetQty);
  const totalCenters = categories.reduce((s, c) => s + Number(c.centerCount || 0), 0);
  const totalWarriors = categories.reduce((s, c) => s + Number(c.devoteeCount || c.activeDevotees || 0), 0);

  return (
    <PortalScreenShell
      title="Temple Command Center"
      subtitle="Temple Sankirtan Overview & Progress"
      rightAction={
        <TouchableOpacity style={styles.refreshBtn} onPress={loadDashboard}>
          <Ionicons name="refresh" size={18} color={COLORS.saffron700} />
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadDashboard} />

      <PickerField
        label="Campaign Filter"
        value={selectedCampaignId}
        options={[
          { label: 'All Campaigns', value: 'All' },
          ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
        ]}
        onSelect={setSelectedCampaignId}
      />

      {loading ? (
        <LoadingBox label="Loading temple metrics..." />
      ) : (
        <>
          <KpiGrid>
            <KpiCard
              title="Temple Target"
              value={formatNum(templeTarget.targetQty)}
              subtitle={formatCurrency(templeTarget.targetLaxmi)}
              icon="flag-outline"
              tone="amber"
            />
            <KpiCard
              title="Achieved Books"
              value={formatNum(templeTarget.achievedQty)}
              subtitle={formatCurrency(templeTarget.achievedLaxmi)}
              icon="book-outline"
              tone="emerald"
            />
            <KpiCard
              title="Fulfillment"
              value={`${pct}%`}
              subtitle="Marathon progress"
              icon="trending-up-outline"
              tone="saffron"
            />
            <KpiCard
              title="Temple Wings"
              value={`${categories.length} Cat`}
              subtitle={`${totalCenters} Centers • ${totalWarriors} Warriors`}
              icon="grid-outline"
              tone="purple"
            />
          </KpiGrid>

          <SectionCard title="Categories Breakdown" rightText={`${categories.length} wings`}>
            {categories.length === 0 ? (
              <EmptyState title="No categories onboarded yet" />
            ) : (
              categories.map((c) => {
                const cpct = calcPercent(c.achievedQty, c.targetQty);
                return (
                  <View key={getId(c)} style={styles.rowItem}>
                    <View style={styles.rowTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.rowTitle}>{c.name}</Text>
                        <Text style={styles.rowSub}>
                          {c.coordinatorSpiritualName || c.coordinatorName || c.code} • {c.centerCount || 0} Centers
                        </Text>
                      </View>
                      <Text style={styles.pctBadge}>{cpct}%</Text>
                    </View>
                    <ProgressBar percent={cpct} />
                    <Text style={styles.rowSub}>
                      {formatNum(c.achievedQty)} / {formatNum(c.targetQty)} books
                    </Text>
                  </View>
                );
              })
            )}
            <TouchableOpacity style={styles.linkBtn} onPress={() => navigation.navigate('CategoryManagement')}>
              <Text style={styles.linkText}>Manage Categories</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.saffron700} />
            </TouchableOpacity>
          </SectionCard>

          {remarks.length > 0 ? (
            <SectionCard title="Temple Guidance & Circulars">
              {remarks.slice(0, 3).map((r) => (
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
        </>
      )}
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
  pctBadge: { fontSize: 12, fontWeight: '800', color: COLORS.saffron700 },
  body: { fontSize: 12.5, color: COLORS.slate700, lineHeight: 18 },
  linkBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, paddingTop: 4 },
  linkText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
});
