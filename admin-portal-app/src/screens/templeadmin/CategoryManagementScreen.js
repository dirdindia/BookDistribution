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

export default function CategoryManagementScreen() {
  const { currentUser } = useAuth();
  const isSuperAdmin = Number(currentUser?.level ?? 0) === 0;
  const userTempleId = getId(currentUser?.templeId);

  const [temples, setTemples] = useState([]);
  const [categories, setCategories] = useState([]);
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
    templeId: userTempleId || '',
    name: '',
    code: '',
    coordinatorName: '',
    coordinatorSpiritualName: '',
    coordinatorPhone: '',
    coordinatorEmail: '',
    adminUsername: '',
    adminPassword: '',
    status: 'Active',
  });

  const loadTemples = useCallback(async () => {
    if (!isSuperAdmin) return;
    try {
      const res = await api.get('/temples', { params: { limit: 50 } });
      setTemples(res?.data?.data?.temples || []);
    } catch (e) {}
  }, [isSuperAdmin]);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/categories', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          templeId: userTempleId || undefined,
        },
      });
      const data = res?.data?.data || {};
      setCategories(data.categories || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, userTempleId]);

  useEffect(() => {
    loadTemples();
  }, [loadTemples]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      templeId: getId(item?.templeId) || userTempleId || getId(temples[0]) || '',
      name: item?.name || '',
      code: item?.code || '',
      coordinatorName: item?.coordinatorName || '',
      coordinatorSpiritualName: item?.coordinatorSpiritualName || '',
      coordinatorPhone: item?.coordinatorPhone || '',
      coordinatorEmail: item?.coordinatorEmail || '',
      adminUsername: item?.adminUsername || '',
      adminPassword: '',
      status: item?.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) {
      showAlert('Validation', 'Category name and code are required.');
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/categories/${getId(editing)}`, {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          coordinatorName: form.coordinatorName.trim(),
          coordinatorSpiritualName: form.coordinatorSpiritualName.trim(),
          coordinatorPhone: form.coordinatorPhone.trim(),
          coordinatorEmail: form.coordinatorEmail.trim(),
          status: form.status,
          adminPassword: form.adminPassword.trim() || undefined,
        });
      } else {
        const res = await api.post('/categories', {
          templeId: form.templeId || userTempleId,
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          coordinatorName: form.coordinatorName.trim(),
          coordinatorSpiritualName: form.coordinatorSpiritualName.trim(),
          coordinatorPhone: form.coordinatorPhone.trim(),
          coordinatorEmail: form.coordinatorEmail.trim(),
          adminUsername: form.adminUsername.trim() || undefined,
          adminPassword: form.adminPassword.trim() || 'category@108',
          status: 'Active',
        });
        const adminCreds = res?.data?.data?.adminCredentials;
        if (adminCreds) {
          setCreds({
            entityName: form.name.trim(),
            username: adminCreds.username,
            password: adminCreds.password || form.adminPassword || 'category@108',
            email: adminCreds.email || form.coordinatorEmail,
            roleTitle: 'Category Master Admin',
          });
        }
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Category?',
      message: `Remove "${item.name}"?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/categories/${getId(item)}`);
          loadCategories();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  return (
    <PortalScreenShell title="Category Management" subtitle="Manage Temple Distribution Wings">
      <ErrorBanner message={error} onRetry={loadCategories} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search category or coordinator..."
        actionLabel="Add Wing"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading categories..." />
      ) : categories.length === 0 ? (
        <EmptyState title="No categories found" />
      ) : (
        <View style={styles.list}>
          {categories.map((c) => (
            <SectionCard key={getId(c)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>
                    {c.name} ({c.code})
                  </Text>
                  <Text style={styles.sub}>
                    {c.coordinatorSpiritualName || c.coordinatorName || 'Coordinator'}
                    {c.coordinatorPhone ? ` • ${c.coordinatorPhone}` : ''}
                  </Text>
                </View>
                <StatusBadge status={c.status || 'Active'} />
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Centers: {c.centerCount || 0}</Text>
                <Text style={styles.statText}>Devotees: {c.devoteeCount || 0}</Text>
                <Text style={styles.statText}>Target: {formatNum(c.targetQty)}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(c)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.credBtn}
                  onPress={() =>
                    setCreds({
                      entityName: c.name,
                      username: c.adminUsername || '—',
                      password: 'Encrypted (Reset in Edit)',
                      email: c.coordinatorEmail || '—',
                      roleTitle: 'Category Master Admin',
                    })
                  }
                >
                  <Ionicons name="key-outline" size={15} color={COLORS.slate700} />
                  <Text style={styles.credText}>Creds</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(c)}>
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
        title={editing ? 'Edit Category Wing' : 'Onboard New Category'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        {isSuperAdmin && !editing ? (
          <PickerField
            label="Parent Temple *"
            value={form.templeId}
            options={temples.map((t) => ({ label: t.name, value: getId(t), subtext: t.shortCode }))}
            onSelect={(v) => setForm({ ...form, templeId: v })}
          />
        ) : null}
        <FormField label="Category Name *" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. IYF Youth Wing" />
        <FormField label="Category Code *" value={form.code} onChangeText={(v) => setForm({ ...form, code: v })} placeholder="e.g. IYF" autoCapitalize="characters" />
        <FormField label="Coordinator Name" value={form.coordinatorName} onChangeText={(v) => setForm({ ...form, coordinatorName: v })} />
        <FormField label="Spiritual Name" value={form.coordinatorSpiritualName} onChangeText={(v) => setForm({ ...form, coordinatorSpiritualName: v })} />
        <FormField label="Phone" value={form.coordinatorPhone} onChangeText={(v) => setForm({ ...form, coordinatorPhone: v })} keyboardType="phone-pad" />
        <FormField label="Email" value={form.coordinatorEmail} onChangeText={(v) => setForm({ ...form, coordinatorEmail: v })} keyboardType="email-address" autoCapitalize="none" />
        <FormField label="Admin Username" value={form.adminUsername} onChangeText={(v) => setForm({ ...form, adminUsername: v })} editable={!editing} autoCapitalize="none" />
        <FormField label={editing ? 'Reset Password (opt)' : 'Admin Password'} value={form.adminPassword} onChangeText={(v) => setForm({ ...form, adminPassword: v })} secureTextEntry placeholder="Default: category@108" />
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
