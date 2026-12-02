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
  KpiCard,
  KpiGrid,
  LoadingBox,
  PaginationBar,
  PickerField,
  SearchFilterBar,
  SectionCard,
  StatusBadge,
} from '../../components/common/PortalComponents';
import { extractError, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const ZONES = ['All', 'North India', 'West India', 'East India', 'South India', 'Central India'];

export default function LocationsManagementScreen() {
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedZone, setSelectedZone] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [zone, setZone] = useState('North India');
  const [stateName, setStateName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLocations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/locations', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          zone: selectedZone !== 'All' ? selectedZone : undefined,
        },
      });
      const data = res?.data?.data || {};
      setLocations(data.locations || []);
      setPagination(data.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, selectedZone]);

  useEffect(() => {
    loadLocations();
  }, [loadLocations]);

  const openModal = (item = null) => {
    setEditing(item);
    setName(item?.name || '');
    setZone(item?.zone || 'North India');
    setStateName(item?.state || '');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !stateName.trim()) {
      showAlert('Validation', 'Please enter territory name and state.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = { name: name.trim(), zone, state: stateName.trim() };
      if (editing) {
        await api.put(`/locations/${getId(editing)}`, payload);
      } else {
        await api.post('/locations', payload);
      }
      setModalOpen(false);
      loadLocations();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (item) => {
    try {
      const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
      await api.put(`/locations/${getId(item)}`, { status: nextStatus });
      loadLocations();
    } catch (err) {
      showAlert('Update Error', extractError(err));
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Location?',
      message: `Remove ${item.name}?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/locations/${getId(item)}`);
          loadLocations();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  const totalTemples = locations.reduce((s, l) => s + Number(l.templeCount || 0), 0);
  const totalCenters = locations.reduce((s, l) => s + Number(l.centerCount || 0), 0);
  const totalDevotees = locations.reduce((s, l) => s + Number(l.devoteeCount || 0), 0);

  return (
    <PortalScreenShell title="Geographical Locations" subtitle="Pan-India Territorial & Zone Setup">
      <ErrorBanner message={error} onRetry={loadLocations} />

      <KpiGrid>
        <KpiCard title="Territories" value={formatNum(pagination.total || locations.length)} icon="map-outline" tone="saffron" />
        <KpiCard title="Temples" value={formatNum(totalTemples)} icon="business-outline" tone="amber" />
        <KpiCard title="Centers" value={formatNum(totalCenters)} icon="grid-outline" tone="purple" />
        <KpiCard title="Devotees" value={formatNum(totalDevotees)} icon="people-outline" tone="emerald" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search location or state..."
        chips={ZONES}
        selectedChip={selectedZone}
        onSelectChip={(z) => {
          setSelectedZone(z);
          setPage(1);
        }}
        actionLabel="Add Zone"
        onActionPress={() => openModal(null)}
      />

      {loading ? (
        <LoadingBox label="Loading territories..." />
      ) : locations.length === 0 ? (
        <EmptyState title="No locations found" />
      ) : (
        <View style={styles.list}>
          {locations.map((loc) => (
            <SectionCard key={getId(loc)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{loc.name}</Text>
                  <Text style={styles.sub}>
                    {loc.state} • {loc.zone}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => toggleStatus(loc)}>
                  <StatusBadge status={loc.status || 'Active'} />
                </TouchableOpacity>
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statText}>Temples: {loc.templeCount || 0}</Text>
                <Text style={styles.statText}>Categories: {loc.categoryCount || 0}</Text>
                <Text style={styles.statText}>Centers: {loc.centerCount || 0}</Text>
              </View>

              <View style={styles.actionsRow}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(loc)}>
                  <Ionicons name="create-outline" size={15} color={COLORS.saffron700} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(loc)}>
                  <Ionicons name="trash-outline" size={15} color={COLORS.red600} />
                  <Text style={styles.delText}>Delete</Text>
                </TouchableOpacity>
              </View>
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

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit Territory' : 'Add New Territory'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField label="Territory / City Name *" value={name} onChangeText={setName} placeholder="e.g. Delhi NCR" />
        <PickerField
          label="Zone *"
          value={zone}
          options={ZONES.filter((z) => z !== 'All').map((z) => ({ label: z, value: z }))}
          onSelect={setZone}
        />
        <FormField label="State *" value={stateName} onChangeText={setStateName} placeholder="e.g. Delhi" />
      </FormModal>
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
