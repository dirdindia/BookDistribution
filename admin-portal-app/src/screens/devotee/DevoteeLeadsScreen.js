import React, { useCallback, useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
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

const LEAD_STATUSES = [
  'All',
  'Follow-up Scheduled',
  'Interested (Will Buy)',
  'Converted (Bought Book)',
  'Not Interested',
];

export default function DevoteeLeadsScreen() {
  const { currentUser } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState('All');
  const [leads, setLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    contactName: '',
    phone: '',
    email: '',
    cityArea: '',
    occupation: '',
    bookInterest: 'Bhagavad-gita As It Is',
    status: 'Follow-up Scheduled',
    nextFollowUpDate: '',
    notes: '',
  });

  const loadCampaigns = useCallback(async () => {
    try {
      const res = await api.get('/campaigns', { params: { limit: 'all' } });
      setCampaigns(res?.data?.data?.campaigns || []);
    } catch (e) {}
  }, []);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/leads', {
        params: {
          page,
          limit: 10,
          search: searchTerm.trim() || undefined,
          devoteeId: getId(currentUser?.devoteeId) || undefined,
          campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
        },
      });
      const data = res?.data?.data || {};
      setLeads(data.leads || []);
      setPagination(data.pagination || res?.data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, selectedCampaignId, statusFilter, currentUser]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const handleSave = async () => {
    if (!form.contactName.trim() || !form.phone.trim() || !form.cityArea.trim()) {
      showAlert('Validation', 'Name, phone, and city/area are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/leads', {
        campaignId: selectedCampaignId !== 'All' ? selectedCampaignId : getId(campaigns[0]) || undefined,
        devoteeId: getId(currentUser?.devoteeId) || undefined,
        centerId: getId(currentUser?.centerId) || undefined,
        categoryId: getId(currentUser?.categoryId) || undefined,
        templeId: getId(currentUser?.templeId) || undefined,
        contactName: form.contactName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        cityArea: form.cityArea.trim(),
        occupation: form.occupation.trim(),
        type: 'Prospective Lead',
        bookInterest: form.bookInterest.trim(),
        status: form.status,
        nextFollowUpDate: form.nextFollowUpDate.trim() || undefined,
        notes: form.notes.trim(),
      });
      setModalOpen(false);
      setForm({
        contactName: '',
        phone: '',
        email: '',
        cityArea: '',
        occupation: '',
        bookInterest: 'Bhagavad-gita As It Is',
        status: 'Follow-up Scheduled',
        nextFollowUpDate: '',
        notes: '',
      });
      loadLeads();
    } catch (err) {
      showAlert('Save Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const updateLeadStatus = async (leadId, newStatus) => {
    try {
      await api.put(`/leads/${leadId}`, { status: newStatus });
      loadLeads();
    } catch (err) {
      showAlert('Status Error', extractError(err));
    }
  };

  const handleDelete = (item) => {
    showConfirm({
      title: 'Delete Lead?',
      message: `Remove ${item.contactName}?`,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await api.delete(`/leads/${getId(item)}`);
          loadLeads();
        } catch (err) {
          showAlert('Delete Error', extractError(err));
        }
      },
    });
  };

  const scheduled = leads.filter((l) => l.status === 'Follow-up Scheduled').length;
  const interested = leads.filter((l) => l.status === 'Interested (Will Buy)').length;
  const converted = leads.filter((l) => l.status === 'Converted (Bought Book)').length;

  return (
    <PortalScreenShell title="Outreach Leads & Follow-up" subtitle="Manage Sankirtan Contacts">
      <ErrorBanner message={error} onRetry={loadLeads} />

      <PickerField
        label="Campaign"
        value={selectedCampaignId}
        options={[
          { label: 'All Campaigns', value: 'All' },
          ...campaigns.map((c) => ({ label: c.title, value: getId(c), subtext: c.status })),
        ]}
        onSelect={(v) => {
          setSelectedCampaignId(v);
          setPage(1);
        }}
      />

      <KpiGrid>
        <KpiCard title="Total Leads" value={formatNum(pagination.total || leads.length)} icon="people-outline" tone="saffron" />
        <KpiCard title="Scheduled" value={formatNum(scheduled)} icon="calendar-outline" tone="amber" />
        <KpiCard title="Interested" value={formatNum(interested)} icon="heart-outline" tone="purple" />
        <KpiCard title="Converted" value={formatNum(converted)} icon="checkmark-circle-outline" tone="emerald" />
      </KpiGrid>

      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(t) => {
          setSearchTerm(t);
          setPage(1);
        }}
        placeholder="Search name, phone, area..."
        chips={LEAD_STATUSES}
        selectedChip={statusFilter}
        onSelectChip={(s) => {
          setStatusFilter(s);
          setPage(1);
        }}
        actionLabel="Add Lead"
        onActionPress={() => setModalOpen(true)}
      />

      {loading ? (
        <LoadingBox label="Loading outreach leads..." />
      ) : leads.length === 0 ? (
        <EmptyState title="No leads found" />
      ) : (
        <View style={styles.list}>
          {leads.map((ld) => (
            <SectionCard key={getId(ld)}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{ld.contactName}</Text>
                  <Text style={styles.sub}>
                    {ld.phone} • {ld.cityArea}
                  </Text>
                </View>
                <StatusBadge status={ld.status} />
              </View>

              {ld.bookInterest ? <Text style={styles.meta}>Interest: {ld.bookInterest}</Text> : null}
              {ld.notes ? <Text style={styles.notes}>{ld.notes}</Text> : null}

              <PickerField
                label="Update Status"
                value={ld.status}
                options={LEAD_STATUSES.filter((s) => s !== 'All').map((s) => ({ label: s, value: s }))}
                onSelect={(val) => updateLeadStatus(getId(ld), val)}
              />

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => Linking.openURL(`tel:${ld.phone}`).catch(() => {})}
                >
                  <Ionicons name="call-outline" size={15} color={COLORS.emerald700} />
                  <Text style={styles.callText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.waBtn}
                  onPress={() =>
                    Linking.openURL(`https://wa.me/${String(ld.phone || '').replace(/[^0-9]/g, '')}`).catch(() => {})
                  }
                >
                  <Ionicons name="logo-whatsapp" size={15} color={COLORS.saffron700} />
                  <Text style={styles.waText}>WhatsApp</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(ld)}>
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
        title="Add Follow-up Lead"
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      >
        <FormField label="Contact Name *" value={form.contactName} onChangeText={(v) => setForm({ ...form, contactName: v })} />
        <FormField label="Phone *" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} keyboardType="phone-pad" />
        <FormField label="Email" value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} keyboardType="email-address" autoCapitalize="none" />
        <FormField label="City / Area *" value={form.cityArea} onChangeText={(v) => setForm({ ...form, cityArea: v })} />
        <FormField label="Occupation" value={form.occupation} onChangeText={(v) => setForm({ ...form, occupation: v })} />
        <FormField label="Book Interest" value={form.bookInterest} onChangeText={(v) => setForm({ ...form, bookInterest: v })} />
        <PickerField
          label="Status"
          value={form.status}
          options={LEAD_STATUSES.filter((s) => s !== 'All').map((s) => ({ label: s, value: s }))}
          onSelect={(v) => setForm({ ...form, status: v })}
        />
        <FormField label="Follow-up Date (YYYY-MM-DD)" value={form.nextFollowUpDate} onChangeText={(v) => setForm({ ...form, nextFollowUpDate: v })} placeholder="2026-12-10" />
        <FormField label="Notes" value={form.notes} onChangeText={(v) => setForm({ ...form, notes: v })} multiline />
      </FormModal>
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.slate900 },
  sub: { fontSize: 12, color: COLORS.slate500, marginTop: 2 },
  meta: { fontSize: 12, fontWeight: '600', color: COLORS.saffron700 },
  notes: { fontSize: 12.5, color: COLORS.slate600 },
  actionsRow: { flexDirection: 'row', gap: 8 },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.emerald50,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  callText: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald700 },
  waBtn: {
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
  waText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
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
