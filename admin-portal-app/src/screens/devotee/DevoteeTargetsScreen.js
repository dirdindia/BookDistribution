import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
  SearchFilterBar,
  SectionCard,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function DevoteeTargetsScreen() {
  const { currentUser } = useAuth();
  const [books, setBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [targets, setTargets] = useState([]);
  const [verifiedLogs, setVerifiedLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTargets = useCallback(async () => {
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
      const devoteeId = getId(profile) || getId(currentUser?.devoteeId);
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;

      const [tgtRes, logRes] = await Promise.all([
        api.get('/targets', {
          params: { targetLevel: 'DEVOTEE', limit: 100, devoteeId: devoteeId || undefined, campaignId: campParam },
        }),
        api.get('/distribution-logs', {
          params: { limit: 1000, devoteeId: devoteeId || undefined, campaignId: campParam },
        }),
      ]);

      setTargets(tgtRes?.data?.data?.targets || []);
      setVerifiedLogs((logRes?.data?.data?.logs || []).filter((l) => l.status === 'Verified'));
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [currentUser, selectedCampaignId]);

  useEffect(() => {
    loadTargets();
  }, [loadTargets]);

  const totalTargetQty = targets.reduce((s, t) => s + Number(t.totalQty || 0), 0);
  const totalAchievedQty = verifiedLogs.reduce((s, l) => s + Number(l.qty || 0), 0);
  const pct = calcPercent(totalAchievedQty, totalTargetQty);
  const remainingQty = Math.max(0, totalTargetQty - totalAchievedQty);

  const bookBreakdown = useMemo(() => {
    const targetByCode = {};
    targets.forEach((t) => {
      Object.entries(t.books || {}).forEach(([code, qty]) => {
        targetByCode[code] = (targetByCode[code] || 0) + Number(qty || 0);
      });
    });

    const achievedByCode = {};
    verifiedLogs.forEach((l) => {
      if (l.bookCode) {
        achievedByCode[l.bookCode] = (achievedByCode[l.bookCode] || 0) + Number(l.qty || 0);
      }
    });

    const q = searchTerm.trim().toLowerCase();
    return books
      .map((b) => {
        const assigned = targetByCode[b.code] || 0;
        const distributed = achievedByCode[b.code] || 0;
        return { ...b, assigned, distributed };
      })
      .filter((b) => b.assigned > 0 || b.distributed > 0)
      .filter((b) => !q || b.title?.toLowerCase().includes(q) || b.code?.toLowerCase().includes(q));
  }, [books, targets, verifiedLogs, searchTerm]);

  return (
    <PortalScreenShell title="Target Breakdown & Quotas" subtitle="Personal Campaign Goals">
      <ErrorBanner message={error} onRetry={loadTargets} />

      <PickerField
        label="Campaign"
        value={selectedCampaignId}
        options={[
          { label: 'All Campaigns', value: 'All' },
          ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
        ]}
        onSelect={setSelectedCampaignId}
      />

      <KpiGrid>
        <KpiCard title="Allocated Target" value={formatNum(totalTargetQty)} icon="flag-outline" tone="amber" />
        <KpiCard title="Distributed" value={formatNum(totalAchievedQty)} icon="book-outline" tone="emerald" />
        <KpiCard title="Fulfillment" value={`${pct}%`} icon="trending-up-outline" tone="saffron" />
        <KpiCard title="Remaining" value={formatNum(remainingQty)} icon="hourglass-outline" tone="purple" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        placeholder="Search book title or code..."
      />

      {loading ? (
        <LoadingBox label="Loading personal target breakdown..." />
      ) : bookBreakdown.length === 0 ? (
        <EmptyState title="No assigned book quotas found" />
      ) : (
        <View style={{ gap: 10 }}>
          {bookBreakdown.map((b) => {
            const bpct = calcPercent(b.distributed, b.assigned);
            return (
              <SectionCard key={getId(b)}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{b.title}</Text>
                    <Text style={styles.sub}>
                      {b.code} • {b.language} • {formatCurrency(b.laxmiPrice || b.mrp)}
                    </Text>
                  </View>
                  <Text style={styles.pct}>{bpct}%</Text>
                </View>
                <ProgressBar percent={bpct} />
                <View style={styles.statsRow}>
                  <Text style={styles.statText}>Target: {formatNum(b.assigned)}</Text>
                  <Text style={styles.statText}>Done: {formatNum(b.distributed)}</Text>
                  <Text style={styles.statText}>Bal: {formatNum(Math.max(0, b.assigned - b.distributed))}</Text>
                </View>
              </SectionCard>
            );
          })}
        </View>
      )}
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.slate900 },
  sub: { fontSize: 11.5, color: COLORS.slate500, marginTop: 2 },
  pct: { fontSize: 12.5, fontWeight: '800', color: COLORS.saffron700 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statText: { fontSize: 12, fontWeight: '600', color: COLORS.slate700 },
});
