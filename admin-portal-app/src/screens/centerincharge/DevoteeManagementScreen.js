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

export default function DevoteeManagementScreen() {
  const { currentUser } = useAuth();
  const level = Number(currentUser?.level ?? 0);
  const userCenterId = getId(currentUser?.centerId);
  const userCategoryId = getId(currentUser?.categoryId);
  const userTempleId = getId(currentUser?.templeId);

  const [centers, setCenters] = useState([]);
  const [devotees, setDevotees] = useState([]);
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
    materialName: '',
    spiritualName: '',
    guideName: '',
    phone: '',
    email: '',
    centerId: userCenterId || '',
    badge: 'Active Distributor',
    status: 'Active',
    adminUsername: '',
    adminPassword: '',
  });

  const loadCenters = useCallback(async () => {
    try {
      const res = await api.get('/centers', {
        params: { limit: 'all', categoryId: userCategoryId || undefined, templeId: userTempleId || undefined },
      });
      setCenters(res?.data?.data?.centers || []);
    } catch (e) {}
  }, [userCategoryId, userTempleId]);

  const loadDevotees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/devotees', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          centerId: userCenterId || undefined,
        },
      });
      const data = res?.data?.data || {};
      setDevotees(data.devotees || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, userCenterId]);

  useEffect(() => {
    loadCenters();
  }, [loadCenters]);

  useEffect(() => {
    loadDevotees();
  }, [loadDevotees]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      materialName: item?.materialName || '',
      spiritualName: item?.spiritualName || '',
      guideName: item?.guideName || '',
      phone: item?.phone || '',
      email: item?.email || '',
      centerId: getId(item?.centerId) || userCenterId || getId(centers[0]) || '',
      badge: item?.badge || 'Active Distributor',
      status: item?.status || 'Active',
      adminUsername: item?.adminUsername || '',
      adminPassword: '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.materialName.trim()) {
      showAlert('Validation', 'Devotee material name is required.');
      return;
    }
    setSubmitting(true);
    try {
      const base = {
        materialName: form.materialName.trim(),
        spiritualName: form.spiritualName.trim(),
        guideName: form.guideName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        centerId: form.centerId || userCenterId,
        categoryId: userCategoryId || undefined,
        templeId: userTempleId || undefined,
        badge: form.badge,
        status: form.status,
      };

      if (editing) {
        await api.put(`/devotees/${getId(editing)}`, base);
      } else {
        const res = await api.post('/devotees', {
          ...base,
          adminUsername: form.adminUsername.trim() || undefined,
          adminPassword: form.adminPassword.trim() || undefined,
          targetQty: 0,
          targetLaxmi: 0,
        });
        const c = res?.data?.data?.credentials;
        if (c) {
          setCreds({
            entityName: form.spiritualName.trim() || form.materialName.trim(),
            username: c.username,
            password: c.password,
            email: c.email || form.email,
            roleTitle: c.roleTitle || 'Devotee',
          });
        }
      }
      setModalOpen(false);
      loadDevotees();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Devotee?',
      message: `Remove ${item.spiritualName || item.materialName}?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/devotees/${getId(item)}`);
          loadDevotees();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  return (
    <PortalScreenShell title="Devotee Directory" subtitle="Manage Center Distributors">
      <ErrorBanner message={error} onRetry={loadDevotees} />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search spiritual name, material name, phone..."
        actionLabel="Register"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading devotee directory..." />
      ) : devotees.length === 0 ? (
        <EmptyState title="No devotees found" />
      ) : (
        <View style={styles.list}>
          {devotees.map((d) => (
            <SectionCard key={getId(d)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{d.spiritualName || d.materialName}</Text>
                  <Text style={styles.sub}>
                    {d.materialName} • Guide: {d.guideName || '—'}
                  </Text>
                  {d.phone ? (
                    <Text style={styles.contact}>
                      {d.phone} {d.email ? `• ${d.email}` : ''}
                    </Text>
                  ) : null}
                </View>
                <StatusBadge status={d.status || 'Active'} />
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Target: {formatNum(d.targetQty)}</Text>
                <Text style={styles.statText}>Achieved: {formatNum(d.achievedQty)}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(d)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.credBtn}
                  onPress={() =>
                    setCreds({
                      entityName: d.spiritualName || d.materialName,
                      username: d.adminUsername || '—',
                      password: 'Encrypted',
                      email: d.email || '—',
                      roleTitle: 'Sankirtan Devotee',
                    })
                  }
                >
                  <Ionicons name="key-outline" size={15} color={COLORS.slate700} />
                  <Text style={styles.credText}>Creds</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(d)}>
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
        title={editing ? 'Edit Devotee' : 'Register New Devotee'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        {level < 3 ? (
          <PickerField
            label="Center *"
            value={form.centerId}
            options={centers.map((c) => ({ label: c.name, value: getId(c), subtext: c.shortCode }))}
            onSelect={(v) => setForm({ ...form, centerId: v })}
          />
        ) : null}
        <FormField label="Material Name *" value={form.materialName} onChangeText={(v) => setForm({ ...form, materialName: v })} />
        <FormField label="Spiritual Name" value={form.spiritualName} onChangeText={(v) => setForm({ ...form, spiritualName: v })} />
        <FormField label="Counselor / Guide Name" value={form.guideName} onChangeText={(v) => setForm({ ...form, guideName: v })} />
        <FormField label="Phone" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} keyboardType="phone-pad" />
        <FormField label="Email" value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} keyboardType="email-address" autoCapitalize="none" />
        {!editing ? (
          <>
            <FormField label="Login Username (opt)" value={form.adminUsername} onChangeText={(v) => setForm({ ...form, adminUsername: v })} autoCapitalize="none" />
            <FormField label="Login Password (opt)" value={form.adminPassword} onChangeText={(v) => setForm({ ...form, adminPassword: v })} secureTextEntry />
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
  contact: { fontSize: 11.5, color: COLORS.slate600, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 16 },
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
