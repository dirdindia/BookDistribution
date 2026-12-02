import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
  LoadingBox,
  PaginationBar,
  PickerField,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../common/PortalComponents';
import { extractError, formatDate, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const LEVEL_CONFIG = {
  NATIONAL_BROADCAST: {
    title: 'Broadcast Remarks',
    subtitle: 'National Circulars & Spiritual Sutras',
    senderRole: 'Super Admin',
    audienceEndpoint: '/temples',
    audienceKey: 'temples',
    defaultAudience: 'All Temples & Devotees',
  },
  TEMPLE_TO_CATEGORY: {
    title: 'Guidance & Remarks',
    subtitle: 'Temple Instructions & Circulars',
    senderRole: 'Temple Super Master Admin',
    audienceEndpoint: '/categories',
    audienceKey: 'categories',
    defaultAudience: 'All Categories & Centers',
  },
  CATEGORY_TO_CENTER: {
    title: 'Remarks',
    subtitle: 'Category Sutras & Guidance',
    senderRole: 'Category Master Admin',
    audienceEndpoint: '/centers',
    audienceKey: 'centers',
    defaultAudience: 'All Distribution Centers',
  },
  CENTER_TO_DEVOTEES: {
    title: 'Daily Sutras & Remarks',
    subtitle: 'Center Communication & Guidance',
    senderRole: 'Center Incharge',
    audienceEndpoint: null,
    audienceKey: null,
    defaultAudience: 'Frontline Devotees',
  },
  READ_ONLY: {
    title: 'Sutras & Guidance',
    subtitle: 'Messages & Instructions from Leaders',
    readOnly: true,
  },
};

export default function RemarksTemplate({ remarkLevel = 'NATIONAL_BROADCAST' }) {
  const { currentUser } = useAuth();
  const cfg = LEVEL_CONFIG[remarkLevel] || LEVEL_CONFIG.READ_ONLY;

  const [remarksList, setRemarksList] = useState([]);
  const [audienceEntities, setAudienceEntities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Normal');
  const [targetAudience, setTargetAudience] = useState(cfg.defaultAudience || 'All');
  const [quote, setQuote] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAudience = useCallback(async () => {
    if (!cfg.audienceEndpoint) return;
    try {
      const res = await api.get(cfg.audienceEndpoint, { params: { limit: 'all' } });
      setAudienceEntities(res?.data?.data?.[cfg.audienceKey] || []);
    } catch (e) {
      // Non-critical
    }
  }, [cfg.audienceEndpoint, cfg.audienceKey]);

  const loadRemarks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/remarks', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setRemarksList(data.remarks || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, priorityFilter]);

  useEffect(() => {
    loadAudience();
  }, [loadAudience]);

  useEffect(() => {
    loadRemarks();
  }, [loadRemarks]);

  const openModal = (existing = null) => {
    setEditing(existing);
    if (existing) {
      setTitle(existing.title || '');
      setPriority(existing.priority || 'Normal');
      setTargetAudience(existing.targetAudience || existing.targetCenterName || cfg.defaultAudience);
      setQuote(existing.sutraQuote || existing.quote || '');
      setMessage(existing.message || existing.content || '');
    } else {
      setTitle('');
      setPriority('Normal');
      setTargetAudience(cfg.defaultAudience || 'All');
      setQuote('');
      setMessage('');
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !message.trim()) {
      showAlert('Validation', 'Please enter both a title and message.');
      return;
    }

    const senderName = currentUser?.spiritualName || currentUser?.name || cfg.senderRole;
    const payload = {
      title: title.trim(),
      level: remarkLevel,
      sender: senderName,
      senderName,
      fromRole: cfg.senderRole,
      senderRole: cfg.senderRole,
      templeId: getId(currentUser?.templeId) || undefined,
      categoryId: getId(currentUser?.categoryId) || undefined,
      centerId: getId(currentUser?.centerId) || undefined,
      targetAudience,
      targetCenterName: targetAudience,
      priority,
      quote: quote.trim(),
      sutraQuote: quote.trim(),
      content: message.trim(),
      message: message.trim(),
    };

    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/remarks/${getId(editing)}`, payload);
      } else {
        await api.post('/remarks', payload);
      }
      setModalOpen(false);
      loadRemarks();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Remark?',
      message: `Delete "${item.title}"?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/remarks/${getId(item)}`);
          loadRemarks();
        } catch (err) {
          showAlert('Delete Failed', extractError(err));
        }
      },
    });
  };

  const audienceOptions = [
    { label: cfg.defaultAudience || 'All', value: cfg.defaultAudience || 'All' },
    ...audienceEntities.map((e) => ({
      label: e.name || e.title || 'Unit',
      value: e.name || e.title || getId(e),
    })),
  ];

  return (
    <PortalScreenShell title={cfg.title} subtitle={cfg.subtitle}>
      <ErrorBanner message={error} onRetry={loadRemarks} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(txt) => {
          setSearchTerm(txt);
          setPage(1);
        }}
        placeholder="Search circulars & sutras..."
        chips={['All', 'Urgent', 'High', 'Normal']}
        selectedChip={priorityFilter}
        onSelectChip={(chip) => {
          setPriorityFilter(chip);
          setPage(1);
        }}
        actionLabel={cfg.readOnly ? undefined : 'Publish'}
        onActionPress={cfg.readOnly ? undefined : () => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading circulars..." />
      ) : remarksList.length === 0 ? (
        <EmptyState
          icon="megaphone-outline"
          title="No remarks or circulars yet"
          subtitle="Published guidance and sutras will appear here."
        />
      ) : (
        <View style={styles.list}>
          {remarksList.map((r) => (
            <SectionCard key={getId(r)}>
              <View style={styles.cardTop}>
                <Text style={styles.title}>{r.title}</Text>
                <StatusBadge status={r.priority || 'Normal'} />
              </View>
              <Text style={styles.meta}>
                {r.senderName || r.sender || r.fromRole || 'Leadership'} • {formatDate(r.createdAt)}
              </Text>
              {r.sutraQuote || r.quote ? (
                <View style={styles.quoteBox}>
                  <Text style={styles.quoteText}>"{r.sutraQuote || r.quote}"</Text>
                </View>
              ) : null}
              <Text style={styles.content}>{r.content || r.message}</Text>
              {r.targetAudience ? (
                <Text style={styles.audience}>Audience: {r.targetAudience}</Text>
              ) : null}

              {!cfg.readOnly ? (
                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openModal(r)}>
                    <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                    <Text style={styles.editText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(r)}>
                    <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                    <Text style={styles.delText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </SectionCard>
          ))}
        </View>
      )}

      <PaginationBar
        page={page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        onPageChange={setPage}
      />

      {!cfg.readOnly ? (
        <FormModal
          visible={modalOpen}
          title={editing ? 'Edit Circular / Remark' : 'Publish Circular / Sutra'}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSave}
          submitLabel={editing ? 'Update' : 'Publish'}
          submitting={submitting}
        >
          <FormField
            label="Title *"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Gita Marathon Focus"
          />
          <PickerField
            label="Priority"
            value={priority}
            options={[
              { label: 'Normal', value: 'Normal' },
              { label: 'High', value: 'High' },
              { label: 'Urgent', value: 'Urgent' },
            ]}
            onSelect={setPriority}
          />
          {audienceOptions.length > 1 ? (
            <PickerField
              label="Target Audience"
              value={targetAudience}
              options={audienceOptions}
              onSelect={setTargetAudience}
            />
          ) : null}
          <FormField
            label="Sutra / Quote (Optional)"
            value={quote}
            onChangeText={setQuote}
            placeholder="Srila Prabhupada quote..."
          />
          <FormField
            label="Message Content *"
            value={message}
            onChangeText={setMessage}
            placeholder="Write instructions or inspiration..."
            multiline
          />
        </FormModal>
      ) : null}
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  meta: { fontSize: 11.5, color: COLORS.slate500 },
  quoteBox: {
    backgroundColor: COLORS.amber50,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.saffron600,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  quoteText: { fontSize: 12, fontStyle: 'italic', color: COLORS.saffron800 },
  content: { fontSize: 13.5, color: COLORS.slate700, lineHeight: 19 },
  audience: { fontSize: 11, fontWeight: '600', color: COLORS.slate500 },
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
