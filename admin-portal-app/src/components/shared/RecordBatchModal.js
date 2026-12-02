import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';
import { FormField, FormModal, PickerField } from '../common/PortalComponents';
import { showAlert } from '../../utils/alerts';
import { extractError, formatCurrency, getId } from '../../utils/formatters';
import { COLORS } from '../../theme/colors';

const PAYMENT_MODES = [
  { label: 'Cash', value: 'Cash' },
  { label: 'UPI / QR', value: 'UPI' },
  { label: 'Bank Transfer', value: 'Bank Transfer' },
  { label: 'Pending Settlement', value: 'Pending' },
];

export default function RecordBatchModal({
  visible,
  onClose,
  onSuccess,
  books = [],
  campaigns = [],
  devoteeProfile,
}) {
  const [batchName, setBatchName] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [distributionSpot, setDistributionSpot] = useState('Temple Gate / Book Table');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [paymentRef, setPaymentRef] = useState('');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState([
    { bookCode: '', bookType: 'Maha-Big', qty: '1', amountCollected: '', buyerName: '', buyerPhone: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    setBatchName(`Sankirtan Batch (${today})`);
    if (campaigns.length > 0 && !campaignId) {
      setCampaignId(getId(campaigns[0]));
    }
    if (books.length > 0 && !items[0]?.bookCode) {
      const b = books[0];
      setItems([
        {
          bookCode: b.code,
          bookType: b.type || 'Maha-Big',
          qty: '1',
          amountCollected: String(b.laxmiPrice || b.mrp || 0),
          buyerName: '',
          buyerPhone: '',
        },
      ]);
    }
  }, [visible, books, campaigns]);

  const bookOptions = books.map((b) => ({
    label: `${b.title} (${b.code})`,
    value: b.code,
    subtext: `${b.language || ''} • ${b.type || ''} • ₹${b.laxmiPrice || b.mrp || 0}`,
    book: b,
  }));

  const campaignOptions = campaigns.map((c) => ({
    label: c.title,
    value: getId(c),
    subtext: c.status,
  }));

  const updateItem = (idx, patch) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItemRow = () => {
    const b = books[0];
    setItems((prev) => [
      ...prev,
      {
        bookCode: b?.code || '',
        bookType: b?.type || 'Big',
        qty: '1',
        amountCollected: String(b?.laxmiPrice || b?.mrp || 0),
        buyerName: '',
        buyerPhone: '',
      },
    ]);
  };

  const removeItemRow = (idx) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    const validItems = items.filter((it) => it.bookCode && Number(it.qty) > 0);
    if (validItems.length === 0) {
      showAlert('Validation', 'Please select at least one book with quantity > 0.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        batchName: batchName.trim() || 'Daily Sankirtan Batch',
        date: new Date().toISOString().split('T')[0],
        campaignId: campaignId || undefined,
        devoteeId: getId(devoteeProfile) || undefined,
        centerId: getId(devoteeProfile?.centerId) || devoteeProfile?.centerId || undefined,
        categoryId: getId(devoteeProfile?.categoryId) || devoteeProfile?.categoryId || undefined,
        templeId: getId(devoteeProfile?.templeId) || devoteeProfile?.templeId || undefined,
        distributionSpot: distributionSpot.trim() || 'Field Sankirtan',
        paymentMode,
        paymentRef: paymentRef.trim(),
        remarks: remarks.trim(),
        items: validItems.map((it) => ({
          bookCode: it.bookCode,
          bookType: it.bookType,
          qty: Number(it.qty || 1),
          amountCollected: Number(it.amountCollected || 0),
          distributionSpot: distributionSpot.trim() || 'Field Sankirtan',
          buyerName: it.buyerName.trim() || undefined,
          buyerPhone: it.buyerPhone.trim() || undefined,
        })),
      };

      await api.post('/distribution-batches', payload);
      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      showAlert('Submission Failed', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const totalQty = items.reduce((s, it) => s + Number(it.qty || 0), 0);
  const totalLaxmi = items.reduce((s, it) => s + Number(it.amountCollected || 0), 0);

  return (
    <FormModal
      visible={visible}
      title="Record Distribution Batch"
      subtitle={`Total: ${totalQty} books • ${formatCurrency(totalLaxmi)}`}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Submit Batch"
      submitting={submitting}
    >
      <FormField
        label="Batch Title"
        value={batchName}
        onChangeText={setBatchName}
        placeholder="e.g. Morning Temple Gate Table"
      />
      {campaignOptions.length > 0 ? (
        <PickerField
          label="Campaign"
          value={campaignId}
          options={campaignOptions}
          onSelect={setCampaignId}
          placeholder="Select campaign"
        />
      ) : null}
      <FormField
        label="Distribution Spot"
        value={distributionSpot}
        onChangeText={setDistributionSpot}
        placeholder="e.g. Metro Station / Temple Gate"
      />

      <View style={styles.itemsHeader}>
        <Text style={styles.itemsHeading}>Books Distributed ({items.length})</Text>
        <TouchableOpacity style={styles.addRowBtn} onPress={addItemRow}>
          <Ionicons name="add-circle-outline" size={16} color={COLORS.saffron700} />
          <Text style={styles.addRowText}>Add Book</Text>
        </TouchableOpacity>
      </View>

      {items.map((item, idx) => (
        <View key={idx} style={styles.itemBox}>
          <View style={styles.itemTop}>
            <Text style={styles.itemIndex}>Item #{idx + 1}</Text>
            {items.length > 1 ? (
              <TouchableOpacity onPress={() => removeItemRow(idx)}>
                <Ionicons name="trash-outline" size={16} color={COLORS.red600} />
              </TouchableOpacity>
            ) : null}
          </View>
          <PickerField
            label="Select Book"
            value={item.bookCode}
            options={bookOptions}
            onSelect={(code, opt) => {
              const unitPrice = Number(opt?.book?.laxmiPrice || opt?.book?.mrp || 0);
              const q = Number(item.qty || 1);
              updateItem(idx, {
                bookCode: code,
                bookType: opt?.book?.type || 'Big',
                amountCollected: String(unitPrice * q),
              });
            }}
          />
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <FormField
                label="Quantity"
                value={item.qty}
                onChangeText={(val) => {
                  const found = books.find((b) => b.code === item.bookCode);
                  const unit = Number(found?.laxmiPrice || found?.mrp || 0);
                  const q = Number(val || 0);
                  updateItem(idx, {
                    qty: val,
                    amountCollected: unit > 0 ? String(unit * q) : item.amountCollected,
                  });
                }}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormField
                label="Laxmi (₹)"
                value={item.amountCollected}
                onChangeText={(val) => updateItem(idx, { amountCollected: val })}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <FormField
                label="Buyer Name (opt)"
                value={item.buyerName}
                onChangeText={(val) => updateItem(idx, { buyerName: val })}
                placeholder="Donor name"
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormField
                label="Phone (opt)"
                value={item.buyerPhone}
                onChangeText={(val) => updateItem(idx, { buyerPhone: val })}
                placeholder="Mobile"
                keyboardType="phone-pad"
              />
            </View>
          </View>
        </View>
      ))}

      <PickerField
        label="Payment Mode"
        value={paymentMode}
        options={PAYMENT_MODES}
        onSelect={setPaymentMode}
      />
      <FormField
        label="Payment Reference / UTR"
        value={paymentRef}
        onChangeText={setPaymentRef}
        placeholder="Optional UPI / Receipt Ref"
      />
      <FormField
        label="Notes"
        value={remarks}
        onChangeText={setRemarks}
        placeholder="Optional notes"
        multiline
      />
    </FormModal>
  );
}

const styles = StyleSheet.create({
  itemsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  itemsHeading: { fontSize: 13, fontWeight: '700', color: COLORS.slate800 },
  addRowBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addRowText: { fontSize: 12.5, fontWeight: '700', color: COLORS.saffron700 },
  itemBox: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    gap: 10,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemIndex: { fontSize: 12, fontWeight: '700', color: COLORS.saffron800 },
  twoCol: { flexDirection: 'row', gap: 10 },
});
