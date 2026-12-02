import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../../screens/common/PortalScreenShell';
import { showAlert, showConfirm } from '../../utils/alerts';
import {
  EmptyState,
  ErrorBanner,
  FormField,
  FormModal,
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  PickerField,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const LEVEL_META = {
  TEMPLE: {
    screenTitle: 'Target Allocation',
    screenSubtitle: 'National & Temple Quota Distribution',
    entityLabel: 'Temple',
    entityEndpoint: '/temples',
    entityKey: 'temples',
    idField: 'templeId',
    nameField: 'templeName',
    parentTargetLevel: null,
  },
  CATEGORY: {
    screenTitle: 'Target Allocation',
    screenSubtitle: 'Distribute Temple Quota Across Categories',
    entityLabel: 'Category',
    entityEndpoint: '/categories',
    entityKey: 'categories',
    idField: 'categoryId',
    nameField: 'categoryName',
    parentTargetLevel: 'TEMPLE',
    syncEndpoint: '/categories',
  },
  CENTER: {
    screenTitle: 'Target Allocation',
    screenSubtitle: 'Assign Quotas to Distribution Centers',
    entityLabel: 'Center',
    entityEndpoint: '/centers',
    entityKey: 'centers',
    idField: 'centerId',
    nameField: 'centerName',
    parentTargetLevel: 'CATEGORY',
    syncEndpoint: '/centers',
  },
  DEVOTEE: {
    screenTitle: 'Target Allocation',
    screenSubtitle: 'Assign Quotas to Devotees',
    entityLabel: 'Devotee',
    entityEndpoint: '/devotees',
    entityKey: 'devotees',
    idField: 'devoteeId',
    nameField: 'devoteeName',
    parentTargetLevel: 'CENTER',
    syncEndpoint: '/devotees',
  },
};

export default function TargetAllocationTemplate({ targetLevel = 'TEMPLE' }) {
  const { currentUser } = useAuth();
  const meta = LEVEL_META[targetLevel] || LEVEL_META.TEMPLE;

  const [books, setBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [entities, setEntities] = useState([]);
  const [targets, setTargets] = useState([]);
  const [allRollup, setAllRollup] = useState([]);
  const [parentTargetQty, setParentTargetQty] = useState(0);
  const [parentTargetLaxmi, setParentTargetLaxmi] = useState(0);
  const [parentAchievedQty, setParentAchievedQty] = useState(0);

  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [modalCampaignId, setModalCampaignId] = useState('');
  const [modalEntityId, setModalEntityId] = useState('');
  const [bookQuotas, setBookQuotas] = useState({});
  const [remarks, setRemarks] = useState('');
  const [status, setStatus] = useState('Active');
  const [submitting, setSubmitting] = useState(false);

  const scopeParams = () => {
    const p = {};
    if (targetLevel === 'CATEGORY' && currentUser?.templeId) {
      p.templeId = getId(currentUser.templeId);
    } else if (targetLevel === 'CENTER' && currentUser?.categoryId) {
      p.categoryId = getId(currentUser.categoryId);
    } else if (targetLevel === 'DEVOTEE' && currentUser?.centerId) {
      p.centerId = getId(currentUser.centerId);
    }
    return p;
  };

  const loadMaster = useCallback(async () => {
    try {
      const [booksRes, campRes, entRes] = await Promise.all([
        api.get('/books', { params: { limit: 'all' } }),
        api.get('/campaigns', { params: { limit: 50 } }),
        api.get(meta.entityEndpoint, { params: { limit: 100, ...scopeParams() } }),
      ]);
      const loadedBooks = booksRes?.data?.data?.books || [];
      const loadedCamps = campRes?.data?.data?.campaigns || [];
      const loadedEnts = entRes?.data?.data?.[meta.entityKey] || [];
      setBooks(loadedBooks);
      setCampaigns(loadedCamps);
      setEntities(loadedEnts);
      if (loadedCamps.length > 0 && selectedCampaignId === 'All') {
        const active = loadedCamps.find((c) => c.status === 'Active') || loadedCamps[0];
        if (active) setSelectedCampaignId(getId(active));
      }
    } catch (err) {
      setError(extractError(err));
    }
  }, [targetLevel]);

  const loadTargets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const campParam = selectedCampaignId !== 'All' ? selectedCampaignId : undefined;
      const scope = scopeParams();

      const reqs = [
        api.get('/targets', {
          params: {
            page,
            limit: 10,
            targetLevel,
            search: searchTerm.trim() || undefined,
            campaignId: campParam,
            ...scope,
          },
        }),
        api.get('/targets', {
          params: {
            limit: 'all',
            targetLevel,
            campaignId: campParam,
            ...scope,
          },
        }),
      ];

      if (meta.parentTargetLevel) {
        reqs.push(
          api.get('/targets', {
            params: {
              limit: 50,
              targetLevel: meta.parentTargetLevel,
              campaignId: campParam,
              ...scope,
            },
          })
        );
      }

      const [pageRes, rollupRes, parentRes] = await Promise.all(reqs);

      const pageData = pageRes?.data?.data || {};
      setTargets(pageData.targets || []);
      setPagination(pageData.pagination || { totalPages: 1, total: 0 });

      const allT = rollupRes?.data?.data?.targets || [];
      setAllRollup(allT);

      if (parentRes) {
        const pt = parentRes?.data?.data?.targets || [];
        setParentTargetQty(pt.reduce((s, t) => s + Number(t.totalQty || 0), 0));
        setParentTargetLaxmi(pt.reduce((s, t) => s + Number(t.totalLaxmi || 0), 0));
        setParentAchievedQty(pt.reduce((s, t) => s + Number(t.achievedQty || 0), 0));
      } else {
        const camp = campaigns.find((c) => getId(c) === selectedCampaignId);
        setParentTargetQty(Number(camp?.targetTotalQty || 0));
        setParentTargetLaxmi(Number(camp?.targetTotalLaxmi || 0));
        setParentAchievedQty(Number(camp?.achievedQty || 0));
      }
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, selectedCampaignId, targetLevel, campaigns]);

  useEffect(() => {
    loadMaster();
  }, [loadMaster]);

  useEffect(() => {
    loadTargets();
  }, [loadTargets]);

  const allocatedQty = allRollup.reduce((s, t) => s + Number(t.totalQty || 0), 0);
  const allocatedLaxmi = allRollup.reduce((s, t) => s + Number(t.totalLaxmi || 0), 0);
  const remainingQty = Math.max(0, parentTargetQty - allocatedQty);
  const achievedQty = parentAchievedQty || allRollup.reduce((s, t) => s + Number(t.achievedQty || 0), 0);
  const pct = calcPercent(achievedQty, parentTargetQty || allocatedQty);

  const openModal = (existing = null) => {
    setEditingTarget(existing);
    if (existing) {
      setModalCampaignId(getId(existing.campaignId) || selectedCampaignId);
      setModalEntityId(getId(existing[meta.idField]));
      const map = {};
      Object.entries(existing.books || {}).forEach(([k, v]) => {
        map[k] = String(v || '');
      });
      setBookQuotas(map);
      setRemarks(existing.remarks || '');
      setStatus(existing.status || 'Active');
    } else {
      setModalCampaignId(selectedCampaignId !== 'All' ? selectedCampaignId : getId(campaigns[0]));
      setModalEntityId(getId(entities[0]));
      setBookQuotas({});
      setRemarks('');
      setStatus('Active');
    }
    setModalOpen(true);
  };

  const computeTotals = () => {
    let totalQty = 0;
    let totalLaxmi = 0;
    let totalPoints = 0;
    const sanitized = {};

    books.forEach((b) => {
      const q = Number(bookQuotas[b.code] || 0);
      if (q > 0) {
        sanitized[b.code] = q;
        totalQty += q;
        totalLaxmi += q * Number(b.laxmiPrice || b.mrp || 0);
        totalPoints += q * Number(b.points || 1);
      }
    });
    return { sanitized, totalQty, totalLaxmi, totalPoints };
  };

  const handleSave = async () => {
    if (!modalEntityId) {
      showAlert('Validation', `Please select a ${meta.entityLabel}.`);
      return;
    }
    const { sanitized, totalQty, totalLaxmi, totalPoints } = computeTotals();
    if (totalQty <= 0) {
      showAlert('Validation', 'Please enter quota (> 0) for at least one book.');
      return;
    }

    const chosenCamp = campaigns.find((c) => getId(c) === modalCampaignId);
    const chosenEntity = entities.find((e) => getId(e) === modalEntityId);
    const entityName =
      chosenEntity?.name || chosenEntity?.spiritualName || chosenEntity?.materialName || '';

    const payload = {
      campaignId: modalCampaignId || undefined,
      campaignTitle: chosenCamp?.title || undefined,
      targetLevel,
      [meta.idField]: modalEntityId,
      [meta.nameField]: entityName,
      templeId: getId(chosenEntity?.templeId) || getId(currentUser?.templeId) || undefined,
      templeName: chosenEntity?.templeName || currentUser?.temple || undefined,
      categoryId: getId(chosenEntity?.categoryId) || getId(currentUser?.categoryId) || undefined,
      categoryName: chosenEntity?.categoryName || undefined,
      centerId: getId(chosenEntity?.centerId) || getId(currentUser?.centerId) || undefined,
      centerName: chosenEntity?.centerName || undefined,
      locationId: getId(chosenEntity?.locationId) || undefined,
      locationName: chosenEntity?.locationName || chosenEntity?.locationId?.name || undefined,
      books: sanitized,
      totalQty,
      totalLaxmi,
      totalPoints,
      remarks: remarks.trim(),
      status,
    };

    setSubmitting(true);
    try {
      if (editingTarget) {
        await api.put(`/targets/${getId(editingTarget)}`, payload);
      } else {
        await api.post('/targets', payload);
      }

      if (meta.syncEndpoint && modalEntityId) {
        await api
          .put(`${meta.syncEndpoint}/${modalEntityId}`, {
            targetQty: totalQty,
            targetLaxmi: totalLaxmi,
            bookTargets: sanitized,
          })
          .catch(() => {});
      }

      setModalOpen(false);
      loadTargets();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (target) => {
    showConfirm({
      title: 'Delete Target?',
      message: `Remove allocated target for ${target[meta.nameField] || meta.entityLabel}?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/targets/${getId(target)}`);
          const entId = getId(target[meta.idField]);
          if (meta.syncEndpoint && entId) {
            await api
              .put(`${meta.syncEndpoint}/${entId}`, {
                targetQty: 0,
                targetLaxmi: 0,
                bookTargets: {},
              })
              .catch(() => {});
          }
          loadTargets();
        } catch (err) {
          showAlert('Delete Failed', extractError(err));
        }
      },
    });
  };

  const campaignOptions = [
    { label: 'All Campaigns', value: 'All' },
    ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
  ];

  const entityOptions = entities.map((e) => ({
    label: e.name || e.spiritualName || e.materialName || 'Unnamed',
    value: getId(e),
    subtext: e.shortCode || e.code || e.locationName || '',
  }));

  const { totalQty: modalQty, totalLaxmi: modalLaxmi, totalPoints: modalPoints } = computeTotals();

  return (
    <PortalScreenShell title={meta.screenTitle} subtitle={meta.screenSubtitle}>
      <ErrorBanner message={error} onRetry={loadTargets} />

      <PickerField
        label="Active Campaign"
        value={selectedCampaignId}
        options={campaignOptions}
        onSelect={(val) => {
          setSelectedCampaignId(val);
          setPage(1);
        }}
      />

      <KpiGrid>
        <KpiCard
          title="Master Quota"
          value={formatNum(parentTargetQty)}
          subtitle={formatCurrency(parentTargetLaxmi)}
          icon="flag-outline"
          tone="amber"
        />
        <KpiCard
          title="Allocated"
          value={formatNum(allocatedQty)}
          subtitle={formatCurrency(allocatedLaxmi)}
          icon="layers-outline"
          tone="saffron"
        />
        <KpiCard
          title="Unallocated"
          value={formatNum(remainingQty)}
          subtitle="Remaining balance"
          icon="pie-chart-outline"
          tone="purple"
        />
        <KpiCard
          title="Achieved"
          value={formatNum(achievedQty)}
          subtitle={`${pct}% fulfilled`}
          icon="checkmark-done-outline"
          tone="emerald"
        />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(txt) => {
          setSearchTerm(txt);
          setPage(1);
        }}
        placeholder={`Search ${meta.entityLabel.toLowerCase()} targets...`}
        actionLabel="Allocate"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Fetching allocated targets..." />
      ) : targets.length === 0 ? (
        <EmptyState
          icon="layers-outline"
          title="No target allocations found"
          subtitle={`Tap Allocate to assign a quota to a ${meta.entityLabel.toLowerCase()}.`}
        />
      ) : (
        <View style={styles.list}>
          {targets.map((t) => {
            const bookEntries = Object.entries(t.books || {}).filter(([, q]) => Number(q) > 0);
            return (
              <SectionCard key={getId(t)}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>
                      {t[meta.nameField] || t[meta.idField]?.name || meta.entityLabel}
                    </Text>
                    <Text style={styles.cardSub}>
                      {t.campaignTitle || t.campaignId?.title || 'Campaign'}
                    </Text>
                  </View>
                  <StatusBadge status={t.status || 'Active'} />
                </View>

                <View style={styles.metricsRow}>
                  <Text style={styles.metricText}>
                    Qty: <Text style={styles.metricBold}>{formatNum(t.totalQty)}</Text>
                  </Text>
                  <Text style={styles.metricText}>
                    Laxmi: <Text style={styles.metricBold}>{formatCurrency(t.totalLaxmi)}</Text>
                  </Text>
                  <Text style={styles.metricText}>
                    Points: <Text style={styles.metricBold}>{formatNum(t.totalPoints)}</Text>
                  </Text>
                </View>

                {bookEntries.length > 0 ? (
                  <View style={styles.chipsWrap}>
                    {bookEntries.slice(0, 6).map(([code, qty]) => (
                      <View key={code} style={styles.bookChip}>
                        <Text style={styles.bookChipText}>
                          {code}: {qty}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}

                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openModal(t)}>
                    <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(t)}>
                    <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                    <Text style={styles.delBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </SectionCard>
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

      <FormModal
        visible={modalOpen}
        title={editingTarget ? `Edit ${meta.entityLabel} Target` : `Allocate ${meta.entityLabel} Target`}
        subtitle={`Live Rollup: ${formatNum(modalQty)} books • ${formatCurrency(modalLaxmi)} • ${formatNum(modalPoints)} pts`}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitLabel={editingTarget ? 'Update Target' : 'Save Allocation'}
        submitting={submitting}
      >
        <PickerField
          label="Campaign"
          value={modalCampaignId}
          options={campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status }))}
          onSelect={setModalCampaignId}
        />
        <PickerField
          label={`Select ${meta.entityLabel}`}
          value={modalEntityId}
          options={entityOptions}
          onSelect={setModalEntityId}
          disabled={Boolean(editingTarget)}
        />

        <Text style={styles.matrixHeading}>Book-Wise Quota Matrix</Text>
        {books.map((b) => (
          <View key={getId(b)} style={styles.bookRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookTitle} numberOfLines={1}>
                {b.title}
              </Text>
              <Text style={styles.bookMeta}>
                {b.code} • ₹{b.laxmiPrice || b.mrp || 0} • {b.points || 1} pts
              </Text>
            </View>
            <TextInput
              style={styles.qtyInput}
              value={bookQuotas[b.code] || ''}
              onChangeText={(val) =>
                setBookQuotas((prev) => ({ ...prev, [b.code]: val.replace(/[^0-9]/g, '') }))
              }
              placeholder="0"
              placeholderTextColor={COLORS.slate400}
              keyboardType="numeric"
            />
          </View>
        ))}

        <PickerField
          label="Status"
          value={status}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Draft', value: 'Draft' },
            { label: 'Archived', value: 'Archived' },
          ]}
          onSelect={setStatus}
        />
        <FormField
          label="Remarks"
          value={remarks}
          onChangeText={setRemarks}
          placeholder="Optional instructions"
          multiline
        />
      </FormModal>
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  cardSub: { fontSize: 12, color: COLORS.slate500, marginTop: 2 },
  metricsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metricText: { fontSize: 12.5, color: COLORS.slate600 },
  metricBold: { fontWeight: '700', color: COLORS.slate900 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  bookChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  bookChipText: { fontSize: 11, fontWeight: '600', color: COLORS.saffron800 },
  actionsRow: { flexDirection: 'row', gap: 8, paddingTop: 4 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  editBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
  delBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.red50,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  delBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.red600 },
  matrixHeading: { fontSize: 13, fontWeight: '700', color: COLORS.slate800, marginTop: 4 },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  bookTitle: { fontSize: 13, fontWeight: '600', color: COLORS.slate900 },
  bookMeta: { fontSize: 11, color: COLORS.slate500 },
  qtyInput: {
    width: 78,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    textAlign: 'center',
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.slate900,
    backgroundColor: '#FFFDF9',
  },
});
