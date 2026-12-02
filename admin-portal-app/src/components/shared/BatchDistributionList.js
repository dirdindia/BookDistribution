import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { showAlert } from '../../utils/alerts';
import {
  EmptyState,
  FormField,
  FormModal,
  PickerField,
  StatusBadge,
} from '../common/PortalComponents';
import { extractError, formatCurrency, formatDate, formatNum, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const PAYMENT_MODES = [
  { label: 'UPI / QR Transfer', value: 'UPI' },
  { label: 'Cash Deposited', value: 'Cash' },
  { label: 'Bank NEFT / IMPS', value: 'Bank Transfer' },
];

export default function BatchDistributionList({
  batches = [],
  canVerify = false,
  canSettle = false,
  onVerify,
  onRefresh,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [settleBatch, setSettleBatch] = useState(null);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [paymentRef, setPaymentRef] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!batches || batches.length === 0) {
    return (
      <EmptyState
        icon="layers-outline"
        title="No distribution batches found"
        subtitle="Submitted daily batches will appear here."
      />
    );
  }

  const openSettle = (batch) => {
    setSettleBatch(batch);
    setPaymentMode(batch.paymentMode && batch.paymentMode !== 'Pending' ? batch.paymentMode : 'UPI');
    setPaymentRef(batch.paymentRef || '');
    setRemarks(batch.remarks || '');
  };

  const handleSettleSubmit = async () => {
    if (!settleBatch) return;
    setSubmitting(true);
    try {
      await api.patch(`/distribution-batches/${getId(settleBatch)}/settle`, {
        paymentMode,
        paymentRef: paymentRef.trim(),
        remarks: remarks.trim(),
      });
      setSettleBatch(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      showAlert('Settlement Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.list}>
      {batches.map((batch) => {
        const id = getId(batch);
        const isExpanded = expandedId === id;
        const items = Array.isArray(batch.items) ? batch.items : [];
        const totalBooks = batch.totalQty ?? items.reduce((s, it) => s + Number(it.qty || 0), 0);
        const totalAmount = batch.totalAmount ?? items.reduce((s, it) => s + Number(it.amountCollected || 0), 0);
        const devoteeLabel =
          batch.devoteeName ||
          batch.devoteeId?.spiritualName ||
          batch.devoteeId?.materialName ||
          'Devotee';

        return (
          <View key={id} style={styles.card}>
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => setExpandedId(isExpanded ? null : id)}
              activeOpacity={0.8}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.batchTitle} numberOfLines={1}>
                    {batch.batchName || `Batch • ${formatDate(batch.date || batch.createdAt)}`}
                  </Text>
                  <StatusBadge status={batch.status || 'Pending Verification'} />
                </View>
                <Text style={styles.metaText}>
                  {devoteeLabel} • {formatDate(batch.date || batch.createdAt)}
                </Text>
                {batch.distributionSpot ? (
                  <Text style={styles.spotText}>Spot: {batch.distributionSpot}</Text>
                ) : null}
              </View>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={COLORS.slate500}
              />
            </TouchableOpacity>

            <View style={styles.statsRow}>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>Books</Text>
                <Text style={styles.statVal}>{formatNum(totalBooks)}</Text>
              </View>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>Laxmi</Text>
                <Text style={styles.statVal}>{formatCurrency(totalAmount)}</Text>
              </View>
              <View style={styles.statPill}>
                <Text style={styles.statLabel}>Payment</Text>
                <Text style={styles.statVal} numberOfLines={1}>
                  {batch.paymentMode || 'Pending'}
                </Text>
              </View>
            </View>

            {batch.paymentRef ? (
              <Text style={styles.refText}>UTR / Ref: {batch.paymentRef}</Text>
            ) : null}

            {isExpanded ? (
              <View style={styles.itemsBox}>
                <Text style={styles.itemsHeading}>Books & Buyers ({items.length})</Text>
                {items.map((item, idx) => (
                  <View key={idx} style={styles.itemRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>
                        {item.bookCode || item.bookType || 'Book'} × {item.qty || 0}
                      </Text>
                      {item.buyerName || item.buyerPhone ? (
                        <Text style={styles.itemBuyer}>
                          {item.buyerName || 'Donor'} {item.buyerPhone ? `(${item.buyerPhone})` : ''}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={styles.itemAmt}>{formatCurrency(item.amountCollected)}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {(canVerify && batch.status === 'Pending Verification') || canSettle ? (
              <View style={styles.actionsRow}>
                {canVerify && batch.status === 'Pending Verification' && onVerify ? (
                  <>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.approveBtn]}
                      onPress={() => onVerify(id, 'Verified')}
                    >
                      <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Verify</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.rejectBtn]}
                      onPress={() => onVerify(id, 'Rejected')}
                    >
                      <Ionicons name="close-circle-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Reject</Text>
                    </TouchableOpacity>
                  </>
                ) : null}
                {canSettle ? (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.settleBtn]}
                    onPress={() => openSettle(batch)}
                  >
                    <Ionicons name="wallet-outline" size={16} color={COLORS.saffron700} />
                    <Text style={styles.settleBtnText}>Settle Laxmi</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}

      <FormModal
        visible={Boolean(settleBatch)}
        title="Settle Batch Laxmi"
        subtitle={settleBatch?.batchName}
        onClose={() => setSettleBatch(null)}
        onSubmit={handleSettleSubmit}
        submitLabel="Save Settlement"
        submitting={submitting}
      >
        <PickerField
          label="Payment Mode"
          value={paymentMode}
          options={PAYMENT_MODES}
          onSelect={setPaymentMode}
        />
        <FormField
          label="UTR / Reference Number"
          value={paymentRef}
          onChangeText={setPaymentRef}
          placeholder="e.g. UPI4120987654"
        />
        <FormField
          label="Remarks"
          value={remarks}
          onChangeText={setRemarks}
          placeholder="Optional remittance notes"
          multiline
        />
      </FormModal>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  batchTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.slate900 },
  metaText: { fontSize: 12, color: COLORS.slate500 },
  spotText: { fontSize: 11.5, color: COLORS.saffron700, fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statPill: {
    flex: 1,
    backgroundColor: COLORS.amber50,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  statLabel: { fontSize: 10, color: COLORS.slate500, fontWeight: '600' },
  statVal: { fontSize: 13, fontWeight: '700', color: COLORS.slate900 },
  refText: { fontSize: 11.5, color: COLORS.slate600 },
  itemsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemsHeading: { fontSize: 11.5, fontWeight: '700', color: COLORS.slate700 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 6,
  },
  itemTitle: { fontSize: 12.5, fontWeight: '600', color: COLORS.slate800 },
  itemBuyer: { fontSize: 11, color: COLORS.slate500 },
  itemAmt: { fontSize: 12.5, fontWeight: '700', color: COLORS.emerald700 },
  actionsRow: { flexDirection: 'row', gap: 8, paddingTop: 2 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  approveBtn: { backgroundColor: COLORS.emerald600 },
  rejectBtn: { backgroundColor: COLORS.red600 },
  actionBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  settleBtn: {
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  settleBtnText: { color: COLORS.saffron700, fontSize: 12.5, fontWeight: '700' },
});
