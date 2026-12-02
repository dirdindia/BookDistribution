import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import PortalScreenShell from '../common/PortalScreenShell';
import { showAlert, showConfirm } from '../../utils/alerts';
import {
  EmptyState,
  ErrorBanner,
  FormField,
  FormModal,
  LoadingBox,
  PaginationBar,
  PickerField,
  ProgressBar,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { calcPercent, extractError, formatCurrency, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function CampaignsManagementScreen() {
  const [books, setBooks] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    theme: '',
    startDate: '',
    endDate: '',
    status: 'Active',
  });
  const [bookQuotas, setBookQuotas] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadBooks = useCallback(async () => {
    try {
      const res = await api.get('/books', { params: { limit: 'all' } });
      setBooks(res?.data?.data?.books || []);
    } catch (e) {}
  }, []);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/campaigns', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setCampaigns(data.campaigns || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      title: item?.title || '',
      theme: item?.theme || '',
      startDate: item?.startDate ? String(item.startDate).split('T')[0] : new Date().toISOString().split('T')[0],
      endDate: item?.endDate ? String(item.endDate).split('T')[0] : '',
      status: item?.status || 'Active',
    });
    const map = {};
    Object.entries(item?.books || {}).forEach(([k, v]) => {
      map[k] = String(v || '');
    });
    setBookQuotas(map);
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      showAlert('Validation', 'Campaign title is required.');
      return;
    }

    const sanitizedBooks = {};
    const bookDetails = [];
    let targetTotalQty = 0;
    let targetTotalLaxmi = 0;

    books.forEach((b) => {
      const qty = Number(bookQuotas[b.code] || 0);
      if (qty > 0) {
        const price = Number(b.laxmiPrice || b.mrp || 0);
        sanitizedBooks[b.code] = qty;
        targetTotalQty += qty;
        targetTotalLaxmi += qty * price;
        bookDetails.push({
          bookId: getId(b),
          code: b.code,
          title: b.title,
          language: b.language,
          type: b.type,
          laxmiPrice: price,
          points: Number(b.points || 1),
          qty,
          totalLaxmi: qty * price,
        });
      }
    });

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        theme: form.theme.trim(),
        targetTotalQty,
        targetTotalLaxmi,
        books: sanitizedBooks,
        bookDetails,
      };
      if (editing) {
        await api.put(`/campaigns/${getId(editing)}`, payload);
      } else {
        await api.post('/campaigns', payload);
      }
      setModalOpen(false);
      loadCampaigns();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Campaign?',
      message: `Delete "${item.title}"?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/campaigns/${getId(item)}`);
          loadCampaigns();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  return (
    <PortalScreenShell title="Campaigns & Quotas" subtitle="Manage National Sankirtan Campaigns">
      <ErrorBanner message={error} onRetry={loadCampaigns} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search campaign title or theme..."
        chips={['All', 'Active', 'Upcoming', 'Completed']}
        selectedChip={statusFilter}
        onSelectChip={(s) => {
          setStatusFilter(s);
          setPage(1);
        }}
        actionLabel="Launch"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading campaigns..." />
      ) : campaigns.length === 0 ? (
        <EmptyState title="No campaigns found" />
      ) : (
        <View style={styles.list}>
          {campaigns.map((c) => {
            const pct = calcPercent(c.achievedQty, c.targetTotalQty);
            return (
              <SectionCard key={getId(c)}>
                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{c.title}</Text>
                    {c.theme ? <Text style={styles.theme}>{c.theme}</Text> : null}
                    <Text style={styles.dates}>
                      {formatDate(c.startDate)} — {formatDate(c.endDate)}
                    </Text>
                  </View>
                  <StatusBadge status={c.status || 'Active'} />
                </View>

                <ProgressBar percent={pct} />

                <View style={styles.statsRow}>
                  <Text style={styles.statText}>
                    {formatNum(c.achievedQty)} / {formatNum(c.targetTotalQty)} books ({pct}%)
                  </Text>
                  <Text style={styles.laxmi}>{formatCurrency(c.targetTotalLaxmi)}</Text>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openModal(c)}>
                    <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(c)}>
                    <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                    <Text style={styles.delText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </SectionCard>
            );
          })}
        </View>
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit Campaign' : 'Launch Campaign'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField label="Campaign Title *" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="e.g. Gita Jayanti Marathon" />
        <FormField label="Theme" value={form.theme} onChangeText={(v) => setForm({ ...form, theme: v })} placeholder="Sankirtan theme" />
        <FormField label="Start Date (YYYY-MM-DD)" value={form.startDate} onChangeText={(v) => setForm({ ...form, startDate: v })} placeholder="2026-12-01" />
        <FormField label="End Date (YYYY-MM-DD)" value={form.endDate} onChangeText={(v) => setForm({ ...form, endDate: v })} placeholder="2026-12-31" />
        <PickerField
          label="Status"
          value={form.status}
          options={[
            { label: 'Active', value: 'Active' },
            { label: 'Upcoming', value: 'Upcoming' },
            { label: 'Completed', value: 'Completed' },
          ]}
          onSelect={(v) => setForm({ ...form, status: v })}
        />

        <Text style={styles.matrixTitle}>Book Quota Matrix</Text>
        {books.map((b) => (
          <View key={getId(b)} style={styles.bookRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookTitle} numberOfLines={1}>{b.title}</Text>
              <Text style={styles.bookSub}>{b.code} • ₹{b.laxmiPrice || b.mrp || 0}</Text>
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
      </FormModal>
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  theme: { fontSize: 12, color: COLORS.saffron700, fontWeight: '600', marginTop: 2 },
  dates: { fontSize: 11.5, color: COLORS.slate500, marginTop: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statText: { fontSize: 12, fontWeight: '600', color: COLORS.slate700 },
  laxmi: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald700 },
  actionsRow: { flexDirection: 'row', gap: 8 },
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
  editText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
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
  delText: { fontSize: 12.5, fontWeight: '700', color: COLORS.red600 },
  matrixTitle: { fontSize: 13, fontWeight: '700', color: COLORS.slate800, marginTop: 4 },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  bookTitle: { fontSize: 13, fontWeight: '600', color: COLORS.slate900 },
  bookSub: { fontSize: 11, color: COLORS.slate500 },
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
