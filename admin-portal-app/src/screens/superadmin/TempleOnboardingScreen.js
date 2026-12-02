import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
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
import { extractError, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

export default function TempleOnboardingScreen() {
  const [locations, setLocations] = useState([]);
  const [temples, setTemples] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [locFilter, setLocFilter] = useState('All');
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
    locationId: '',
    address: '',
    presidentName: '',
    spiritualName: '',
    presidentEmail: '',
    presidentPhone: '',
    adminUsername: '',
    adminPassword: '',
  });

  const loadLocations = useCallback(async () => {
    try {
      const res = await api.get('/locations', { params: { limit: 'all' } });
      setLocations(res?.data?.data?.locations || []);
    } catch (e) {}
  }, []);

  const loadTemples = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/temples', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          locationId: locFilter !== 'All' ? locFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setTemples(data.temples || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, locFilter]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  useEffect(() => {
    loadTemples();
  }, [loadTemples]);

  const openModal = (item = null) => {
    setEditing(item);
    setForm({
      name: item?.name || '',
      shortCode: item?.shortCode || '',
      locationId: getId(item?.locationId) || getId(locations[0]) || '',
      address: item?.address || '',
      presidentName: item?.presidentName || '',
      spiritualName: item?.spiritualName || '',
      presidentEmail: item?.presidentEmail || '',
      presidentPhone: item?.presidentPhone || '',
      adminUsername: item?.adminUsername || '',
      adminPassword: '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.shortCode.trim() || !form.locationId) {
      showAlert('Validation', 'Temple name, short code, and territory are required.');
      return;
    }
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/temples/${getId(editing)}`, {
          name: form.name.trim(),
          shortCode: form.shortCode.trim().toUpperCase(),
          locationId: form.locationId,
          address: form.address.trim(),
          presidentName: form.presidentName.trim(),
          spiritualName: form.spiritualName.trim(),
          presidentEmail: form.presidentEmail.trim(),
          presidentPhone: form.presidentPhone.trim(),
          adminPassword: form.adminPassword.trim() || undefined,
        });
      } else {
        const res = await api.post('/temples', {
          ...form,
          name: form.name.trim(),
          shortCode: form.shortCode.trim().toUpperCase(),
          adminPassword: form.adminPassword.trim() || 'temple@108',
          targetQty: 0,
          targetLaxmi: 0,
        });
        const t = res?.data?.data?.temple;
        if (t) {
          setCreds({
            entityName: t.name,
            username: t.adminCredentials?.username || t.adminUsername || form.adminUsername,
            password: t.adminCredentials?.password || form.adminPassword || 'temple@108',
            email: t.adminCredentials?.email || t.presidentEmail || form.presidentEmail,
            roleTitle: 'Temple Super Master Admin',
          });
        }
      }
      setModalOpen(false);
      loadTemples();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (item) => {
    try {
      await api.put(`/temples/${getId(item)}`, {
        status: item.status === 'Active' ? 'Inactive' : 'Active',
      });
      loadTemples();
    } catch (err) {
      showAlert('Status Error', extractError(err));
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Temple?',
      message: `Remove ${item.name}?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/temples/${getId(item)}`);
          loadTemples();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  const locationOptions = locations.map((l) => ({
    label: l.name,
    value: getId(l),
    subtext: `${l.state} • ${l.zone}`,
  }));

  return (
    <PortalScreenShell title="Temple Onboarding" subtitle="Register & Manage ISKCON Temples">
      <ErrorBanner message={error} onRetry={loadTemples} />

      <PickerField
        label="Filter by Territory"
        value={locFilter}
        options={[{ label: 'All Territories', value: 'All' }, ...locationOptions]}
        onSelect={(val) => {
          setLocFilter(val);
          setPage(1);
        }}
      />

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search temple, code, president..."
        actionLabel="Onboard"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading temples..." />
      ) : temples.length === 0 ? (
        <EmptyState title="No temples found" />
      ) : (
        <View style={styles.list}>
          {temples.map((t) => (
            <SectionCard key={getId(t)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>
                    {t.name} ({t.shortCode})
                  </Text>
                  <Text style={styles.sub}>
                    {t.locationName || t.locationId?.name || 'Zone'} • {t.spiritualName || t.presidentName || 'Admin'}
                  </Text>
                  {t.presidentPhone ? (
                    <Text style={styles.contact}>
                      {t.presidentPhone} {t.presidentEmail ? `• ${t.presidentEmail}` : ''}
                    </Text>
                  ) : null}
                </View>
                <TouchableOpacity onPress={() => toggleStatus(t)}>
                  <StatusBadge status={t.status || 'Active'} />
                </TouchableOpacity>
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Categories: {t.categoriesCount || 0}</Text>
                <Text style={styles.statText}>Centers: {t.centersCount || 0}</Text>
                <Text style={styles.statText}>Devotees: {t.devoteesCount || 0}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(t)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.credBtn}
                  onPress={() =>
                    setCreds({
                      entityName: t.name,
                      username: t.adminUsername || '—',
                      password: 'Encrypted (Reset in Edit)',
                      email: t.presidentEmail || '—',
                      roleTitle: 'Temple Super Master Admin',
                    })
                  }
                >
                  <Ionicons name="key-outline" size={15} color={COLORS.slate700} />
                  <Text style={styles.credText}>Creds</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(t)}>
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
        title={editing ? 'Edit Temple' : 'Onboard New Temple'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField label="Temple Name *" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="e.g. ISKCON Delhi" />
        <FormField label="Short Code *" value={form.shortCode} onChangeText={(v) => setForm({ ...form, shortCode: v })} placeholder="e.g. DEL-GOI" autoCapitalize="characters" />
        <PickerField label="Territory / Zone *" value={form.locationId} options={locationOptions} onSelect={(v) => setForm({ ...form, locationId: v })} />
        <FormField label="Address" value={form.address} onChangeText={(v) => setForm({ ...form, address: v })} placeholder="Temple address" />
        <FormField label="President Name" value={form.presidentName} onChangeText={(v) => setForm({ ...form, presidentName: v })} />
        <FormField label="Spiritual Name" value={form.spiritualName} onChangeText={(v) => setForm({ ...form, spiritualName: v })} />
        <FormField label="Email" value={form.presidentEmail} onChangeText={(v) => setForm({ ...form, presidentEmail: v })} keyboardType="email-address" autoCapitalize="none" />
        <FormField label="Phone" value={form.presidentPhone} onChangeText={(v) => setForm({ ...form, presidentPhone: v })} keyboardType="phone-pad" />
        <FormField label="Admin Username" value={form.adminUsername} onChangeText={(v) => setForm({ ...form, adminUsername: v })} editable={!editing} autoCapitalize="none" />
        <FormField label={editing ? 'Reset Password (optional)' : 'Admin Password'} value={form.adminPassword} onChangeText={(v) => setForm({ ...form, adminPassword: v })} secureTextEntry placeholder={editing ? 'Leave blank to keep' : 'Default: temple@108'} />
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
