import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { extractError, formatCurrency, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const BOOK_TYPES = ['All', 'Maha-Big', 'Big', 'Set', 'Small'];

export default function MasterBookCatalogScreen() {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    code: '',
    language: 'English',
    type: 'Maha-Big',
    laxmiPrice: '',
    points: '2',
    author: 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/books', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          type: typeFilter !== 'All' ? typeFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setBooks(data.books || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, typeFilter]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      title: item?.title || '',
      code: item?.code || '',
      language: item?.language || 'English',
      type: item?.type || 'Maha-Big',
      laxmiPrice: String(item?.laxmiPrice || item?.mrp || ''),
      points: String(item?.points || 2),
      author: item?.author || 'His Divine Grace A.C. Bhaktivedanta Swami Prabhupada',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.code.trim()) {
      showAlert('Validation', 'Book title and code are required.');
      return;
    }
    setSubmitting(true);
    try {
      const price = Number(form.laxmiPrice || 0);
      const payload = {
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        language: form.language.trim() || 'English',
        type: form.type,
        mrp: price,
        laxmiPrice: price,
        points: Number(form.points || 1),
        author: form.author.trim(),
      };
      if (editing) {
        await api.put(`/books/${getId(editing)}`, payload);
      } else {
        await api.post('/books', payload);
      }
      setModalOpen(false);
      loadBooks();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (item) => {
    try {
      await api.put(`/books/${getId(item)}`, {
        status: item.status === 'Active' ? 'Inactive' : 'Active',
      });
      loadBooks();
    } catch (err) {
      showAlert('Status Error', extractError(err));
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Book?',
      message: `Remove "${item.title}"?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/books/${getId(item)}`);
          loadBooks();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  return (
    <PortalScreenShell title="Master Book Catalog" subtitle="Sacred Literature Points & Categories">
      <ErrorBanner message={error} onRetry={loadBooks} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search book title, code, language..."
        chips={BOOK_TYPES}
        selectedChip={typeFilter}
        onSelectChip={(t) => {
          setTypeFilter(t);
          setPage(1);
        }}
        actionLabel="Add Book"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading master book catalog..." />
      ) : books.length === 0 ? (
        <EmptyState title="No books found" />
      ) : (
        <View style={styles.list}>
          {books.map((b) => (
            <SectionCard key={getId(b)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{b.title}</Text>
                  <Text style={styles.sub}>
                    {b.code} • {b.language} • {b.type}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => toggleStatus(b)}>
                  <StatusBadge status={b.status || 'Active'} />
                </TouchableOpacity>
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Laxmi: {formatCurrency(b.laxmiPrice || b.mrp)}</Text>
                <Text style={styles.statText}>Points: {b.points || 1}</Text>
                <Text style={styles.statText}>Dist: {formatNum(b.totalDistributed)}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(b)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(b)}>
                  <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                  <Text style={styles.delText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </SectionCard>
          ))}
        </View>
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit Sacred Book' : 'Add New Book'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField label="Book Title *" value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="e.g. Bhagavad-gita As It Is" />
        <FormField label="Book Code *" value={form.code} onChangeText={(v) => setForm({ ...form, code: v })} placeholder="e.g. BG-ENG-HB" autoCapitalize="characters" />
        <FormField label="Language" value={form.language} onChangeText={(v) => setForm({ ...form, language: v })} />
        <PickerField
          label="Book Tier Type"
          value={form.type}
          options={BOOK_TYPES.filter((t) => t !== 'All').map((t) => ({ label: t, value: t }))}
          onSelect={(v) => setForm({ ...form, type: v })}
        />
        <FormField label="Laxmi / Price (₹)" value={form.laxmiPrice} onChangeText={(v) => setForm({ ...form, laxmiPrice: v })} keyboardType="numeric" />
        <FormField label="Score Points" value={form.points} onChangeText={(v) => setForm({ ...form, points: v })} keyboardType="numeric" />
        <FormField label="Author" value={form.author} onChangeText={(v) => setForm({ ...form, author: v })} />
      </FormModal>
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  sub: { fontSize: 12, color: COLORS.slate500, marginTop: 2 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statText: { fontSize: 12, fontWeight: '600', color: COLORS.slate700 },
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
});
