import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import PortalScreenShell from '../common/PortalScreenShell';
import {
  ErrorBanner,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PickerField,
  ProgressBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function SuperAdminDashboardScreen({ navigation }) {
  const [locations, setLocations] = useState([]);
  const [temples, setTemples] = useState([]);
  const [centers, setCenters] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [devotees, setDevotees] = useState([]);
  const [logs, setLogs] = useState([]);
  const [remarks, setRemarks] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [locRes, tmpRes, ctrRes, cmpRes, rmkRes, devRes, logRes] = await Promise.all([
        api.get('/locations', { params: { limit: 'all' } }),
        api.get('/temples', { params: { limit: 'all' } }),
        api.get('/centers', { params: { limit: 'all' } }),
        api.get('/campaigns', { params: { limit: 'all' } }),
        api.get('/remarks', { params: { limit: 5 } }),
        api.get('/devotees', { params: { limit: 'all' } }),
        api.get('/distribution-logs', { params: { limit: 'all' } }),
      ]);

      const loadedCamps = cmpRes?.data?.data?.campaigns || [];
      setLocations(locRes?.data?.data?.locations || []);
      setTemples(tmpRes?.data?.data?.temples || []);
      setCenters(ctrRes?.data?.data?.centers || []);
      setCampaigns(loadedCamps);
      setRemarks(rmkRes?.data?.data?.remarks || []);
      setDevotees(devRes?.data?.data?.devotees || []);
      setLogs(logRes?.data?.data?.logs || []);

      if (loadedCamps.length > 0 && !selectedCampaignId) {
        const active = loadedCamps.find((c) => c.status === 'Active') || loadedCamps[0];
        if (active) setSelectedCampaignId(getId(active));
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [selectedCampaignId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeCampaign = useMemo(
    () => campaigns.find((c) => getId(c) === selectedCampaignId) || campaigns[0] || null,
    [campaigns, selectedCampaignId]
  );

  const verifiedLogs = useMemo(() => {
    return logs.filter((l) => {
      const statusOk = !l.status || l.status === 'Verified';
      const campOk = !activeCampaign || !l.campaignId || getId(l.campaignId) === getId(activeCampaign);
      return statusOk && campOk;
    });
  }, [logs, activeCampaign]);

  const totalBooksDistributed = useMemo(() => {
    const sum = verifiedLogs.reduce((acc, l) => acc + Number(l.qty || 0), 0);
    return sum > 0 ? sum : Number(activeCampaign?.achievedQty || 0);
  }, [verifiedLogs, activeCampaign]);

  const totalGoal = useMemo(() => {
    if (activeCampaign?.targetTotalQty) return Number(activeCampaign.targetTotalQty);
    return temples.reduce((acc, t) => acc + Number(t.targetQty || 0), 0);
  }, [activeCampaign, temples]);

  const activeTemplesCount = temples.filter((t) => t.status === 'Active').length;
  const activeDevoteesCount = devotees.filter((d) => d.status === 'Active').length;
  const marathonPercent = calcPercent(totalBooksDistributed, totalGoal);
  const latestCircular = remarks[0] || null;

  return (
    <PortalScreenShell
      title="National Overview"
      subtitle="All-India Sankirtan Command Center"
      rightAction={
        <TouchableOpacity style={styles.refreshBtn} onPress={loadDashboard}>
          <Ionicons name="refresh" size={18} color={COLORS.saffron700} />
        </TouchableOpacity>
      }
    >
      <ErrorBanner message={error} onRetry={loadDashboard} />

      {campaigns.length > 0 ? (
        <PickerField
          label="Active Campaign"
          value={selectedCampaignId || getId(activeCampaign)}
          options={campaigns.map((c) => ({
            label: c.title,
            value: getId(c),
            subtext: `${c.status || 'Active'} • ${c.theme || ''}`,
          }))}
          onSelect={setSelectedCampaignId}
        />
      ) : null}

      {loading ? (
        <LoadingBox label="Loading National Command Center..." />
      ) : (
        <>
          <KpiGrid>
            <KpiCard
              title="Books Distributed"
              value={formatNum(totalBooksDistributed)}
              subtitle={`${marathonPercent}% of ${formatNum(totalGoal)} goal`}
              icon="book-outline"
              tone="saffron"
            />
            <KpiCard
              title="Active Temples"
              value={formatNum(activeTemplesCount)}
              subtitle={`Across ${locations.length} territories`}
              icon="business-outline"
              tone="amber"
            />
            <KpiCard
              title="Centers & BACEs"
              value={formatNum(centers.length)}
              subtitle="Distribution hubs"
              icon="grid-outline"
              tone="purple"
            />
            <KpiCard
              title="Active Warriors"
              value={formatNum(activeDevoteesCount)}
              subtitle={`${devotees.length} total registered`}
              icon="people-outline"
              tone="emerald"
            />
          </KpiGrid>

          {activeCampaign ? (
            <SectionCard title="Campaign Master Tracker" rightText={activeCampaign.status}>
              <Text style={styles.campTitle}>{activeCampaign.title}</Text>
              {activeCampaign.theme ? (
                <Text style={styles.campTheme}>{activeCampaign.theme}</Text>
              ) : null}
              <Text style={styles.campDates}>
                {formatDate(activeCampaign.startDate)} — {formatDate(activeCampaign.endDate)}
              </Text>
              <ProgressBar percent={marathonPercent} />
              <View style={styles.campStats}>
                <Text style={styles.campStatText}>
                  Achieved: <Text style={styles.bold}>{formatNum(totalBooksDistributed)}</Text>
                </Text>
                <Text style={styles.campStatText}>
                  Goal: <Text style={styles.bold}>{formatNum(totalGoal)}</Text>
                </Text>
                <Text style={styles.campPct}>{marathonPercent}%</Text>
              </View>
            </SectionCard>
          ) : null}

          <SectionCard title="Top Registered Temples" rightText={`${temples.length} total`}>
            {temples.slice(0, 5).map((t) => {
              const pct = calcPercent(t.achievedQty, t.targetQty);
              return (
                <View key={getId(t)} style={styles.rowItem}>
                  <View style={styles.rowTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowTitle}>{t.name}</Text>
                      <Text style={styles.rowSub}>
                        {t.locationName || t.locationId?.name || 'India'} • {t.presidentName || 'Admin'}
                      </Text>
                    </View>
                    <Text style={styles.pctBadge}>{pct}%</Text>
                  </View>
                  <ProgressBar percent={pct} />
                </View>
              );
            })}
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => navigation.navigate('TempleOnboarding')}
            >
              <Text style={styles.linkBtnText}>Manage All Temples</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.saffron700} />
            </TouchableOpacity>
          </SectionCard>

          <SectionCard title="Geographical Zones" rightText={`${locations.length} zones`}>
            {locations.slice(0, 4).map((loc) => {
              const pct = calcPercent(loc.achievedQty, loc.targetQty);
              return (
                <View key={getId(loc)} style={styles.rowItem}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowTitle}>{loc.name}</Text>
                    <Text style={styles.rowSub}>
                      {loc.templeCount || 0} Temples • {pct}%
                    </Text>
                  </View>
                  <ProgressBar percent={pct} color={COLORS.amber600} />
                </View>
              );
            })}
          </SectionCard>

          {latestCircular ? (
            <SectionCard title="Latest National Circular">
              <View style={styles.rowTop}>
                <Text style={styles.rowTitle}>{latestCircular.title}</Text>
                <StatusBadge status={latestCircular.priority || 'Normal'} />
              </View>
              <Text style={styles.circularBody}>
                {latestCircular.content || latestCircular.message}
              </Text>
              <Text style={styles.rowSub}>
                By {latestCircular.sender || latestCircular.fromRole || 'National Board'}
              </Text>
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
  campTitle: { fontSize: 16, fontWeight: '800', color: COLORS.slate900 },
  campTheme: { fontSize: 12.5, color: COLORS.saffron700, fontWeight: '600' },
  campDates: { fontSize: 11.5, color: COLORS.slate500 },
  campStats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  campStatText: { fontSize: 12, color: COLORS.slate600 },
  bold: { fontWeight: '700', color: COLORS.slate900 },
  campPct: { fontSize: 13, fontWeight: '800', color: COLORS.emerald700 },
  rowItem: { gap: 5, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.slate900 },
  rowSub: { fontSize: 11.5, color: COLORS.slate500 },
  pctBadge: { fontSize: 12, fontWeight: '800', color: COLORS.saffron700 },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    paddingTop: 4,
  },
  linkBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
  circularBody: { fontSize: 13, color: COLORS.slate700, lineHeight: 18 },
});
