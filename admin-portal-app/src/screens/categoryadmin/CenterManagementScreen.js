import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PortalScreenShell from '../common/PortalScreenShell';
import CredentialsModal from '../../components/shared/CredentialsModal';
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
import { extractError, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function CenterManagementScreen() {
  const { currentUser } = useAuth();
  const level = Number(currentUser?.level ?? 0);
  const userCategoryId = getId(currentUser?.categoryId);
  const userTempleId = getId(currentUser?.templeId);

  const [categories, setCategories] = useState([]);
  const [centers, setCenters] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [creds, setCreds] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    shortCode: '',
    categoryId: userCategoryId || '',
    address: '',
    inchargeName: '',
    inchargeSpiritualName: '',
    inchargePhone: '',
    inchargeEmail: '',
    mentorName: '',
    adminUsername: '',
    adminPassword: '',
    status: 'Active',
  });

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories', {
        params: { limit: 'all', templeId: userTempleId || undefined },
      });
      setCategories(res?.data?.data?.categories || []);
    } catch (e) {}
  }, [userTempleId]);

  const loadCenters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/centers', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          categoryId: userCategoryId || undefined,
          templeId: userTempleId || undefined,
        },
      });
      const data = res?.data?.data || {};
      setCenters(data.centers || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, userCategoryId, userTempleId]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadCenters();
  }, [loadCenters]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      name: item?.name || '',
      shortCode: item?.shortCode || '',
      categoryId: getId(item?.categoryId) || userCategoryId || getId(categories[0]) || '',
      address: item?.address || '',
      inchargeName: item?.inchargeName || '',
      inchargeSpiritualName: item?.inchargeSpiritualName || '',
      inchargePhone: item?.inchargePhone || '',
      inchargeEmail: item?.inchargeEmail || '',
      mentorName: item?.mentorName || '',
      adminUsername: item?.adminUsername || '',
      adminPassword: '',
      status: item?.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.shortCode.trim()) {
      showAlert('Validation', 'Center name and short code are required.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        shortCode: form.shortCode.trim().toUpperCase(),
        categoryId: form.categoryId || userCategoryId,
        templeId: userTempleId || undefined,
        address: form.address.trim(),
        inchargeName: form.inchargeName.trim(),
        inchargeSpiritualName: form.inchargeSpiritualName.trim(),
        inchargePhone: form.inchargePhone.trim(),
        inchargeEmail: form.inchargeEmail.trim(),
        mentorName: form.mentorName.trim(),
        status: form.status,
      };

      if (editing) {
        await api.put(`/centers/${getId(editing)}`, payload);
      } else {
        const res = await api.post('/centers', {
          ...payload,
          adminUsername: form.adminUsername.trim() || undefined,
          adminPassword: form.adminPassword.trim() || undefined,
        });
        const c = res?.data?.data?.credentials;
        if (c) {
          setCreds({
            entityName: c.centerName || form.name.trim(),
            username: c.username,
            password: c.password,
            email: c.email || form.inchargeEmail,
            roleTitle: c.roleTitle || 'Center Incharge',
          });
        }
      }
      setModalOpen(false);
      loadCenters();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Center?',
      message: `Remove "${item.name}"?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/centers/${getId(item)}`);
          loadCenters();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  return (
    <PortalScreenShell title="Distribution Centers" subtitle="Manage Centers Under Category">
      <ErrorBanner message={error} onRetry={loadCenters} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search center, code, incharge..."
        actionLabel="Add Center"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading distribution centers..." />
      ) : centers.length === 0 ? (
        <EmptyState title="No centers found" />
      ) : (
        <View style={styles.list}>
          {centers.map((ctr) => (
            <SectionCard key={getId(ctr)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>
                    {ctr.name} ({ctr.shortCode})
                  </Text>
                  <Text style={styles.sub}>
                    {ctr.inchargeSpiritualName || ctr.inchargeName || 'Incharge'}
                    {ctr.inchargePhone ? ` • ${ctr.inchargePhone}` : ''}
                  </Text>
                </View>
                <StatusBadge status={ctr.status || 'Active'} />
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Devotees: {ctr.devoteeCount || 0}</Text>
                <Text style={styles.statText}>Target: {formatNum(ctr.targetQty)}</Text>
                <Text style={styles.statText}>Achieved: {formatNum(ctr.achievedQty)}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(ctr)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.credBtn}
                  onPress={() =>
                    setCreds({
                      entityName: ctr.name,
                      username: ctr.adminUsername || '—',
                      password: 'Encrypted',
                      email: ctr.inchargeEmail || '—',
                      roleTitle: 'Center Incharge',
                    })
                  }
                >
                  <Ionicons name="key-outline" size={15} color={COLORS.slate700} />
                  <Text style={styles.credText}>Creds</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(ctr)}>
                  <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                </TouchableOpacity>
              </View>
            </SectionCard>
          ))}
        </View>
      )}

      <PaginationBar page={page} totalPages={pagination.totalPages} totalItems={pagination.total} onPageChange={setPage} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit Center' : 'Add New Distribution Center'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        {level < 2 ? (
          <PickerField
            label="Parent Category *"
            value={form.categoryId}
            options={categories.map((c) => ({ label: c.name, value: getId(c), subtext: c.code }))}
            onSelect={(v) => setForm({ ...form, categoryId: v })}
          />
        ) : null}
        <FormField label="Center Name *" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. Rohini BACE" />
        <FormField label="Short Code *" value={form.shortCode} onChangeText={(v) => setForm({ ...form, shortCode: v })} placeholder="e.g. ROH-BACE" autoCapitalize="characters" />
        <FormField label="Address" value={form.address} onChangeText={(v) => setForm({ ...form, address: v })} />
        <FormField label="Incharge Name" value={form.inchargeName} onChangeText={(v) => setForm({ ...form, inchargeName: v })} />
        <FormField label="Incharge Spiritual Name" value={form.inchargeSpiritualName} onChangeText={(v) => setForm({ ...form, inchargeSpiritualName: v })} />
        <FormField label="Mentor Name" value={form.mentorName} onChangeText={(v) => setForm({ ...form, mentorName: v })} />
        <FormField label="Phone" value={form.inchargePhone} onChangeText={(v) => setForm({ ...form, inchargePhone: v })} keyboardType="phone-pad" />
        <FormField label="Email" value={form.inchargeEmail} onChangeText={(v) => setForm({ ...form, inchargeEmail: v })} keyboardType="email-address" autoCapitalize="none" />
        {!editing ? (
          <>
            <FormField label="Admin Username (opt)" value={form.adminUsername} onChangeText={(v) => setForm({ ...form, adminUsername: v })} autoCapitalize="none" />
            <FormField label="Admin Password (opt)" value={form.adminPassword} onChangeText={(v) => setForm({ ...form, adminPassword: v })} secureTextEntry />
          </>
        ) : null}
      </FormModal>

      <CredentialsModal visible={Boolean(creds)} onClose={() => setCreds(null)} credentials={creds} />
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  sub: { fontSize: 12, color: COLORS.slate500, marginTop: 2 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statText: { fontSize: 12, fontWeight: '600', color: COLORS.slate700 },
  actionsRow: { flexDirection: 'row', gap: 8 },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  editText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
  credBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  credText: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  delBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.red50,
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
