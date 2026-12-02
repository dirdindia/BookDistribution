import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';

const TONE_MAP = {
  saffron: { bg: '#FFF7ED', border: '#FED7AA', iconBg: '#FFEDD5', icon: '#C2410C' },
  amber: { bg: '#FFFBEB', border: '#FDE68A', iconBg: '#FEF3C7', icon: '#B45309' },
  emerald: { bg: '#ECFDF5', border: '#A7F3D0', iconBg: '#D1FAE5', icon: '#047857' },
  purple: { bg: '#FAF5FF', border: '#E9D5FF', iconBg: '#F3E8FF', icon: '#7E22CE' },
  blue: { bg: '#EFF6FF', border: '#BFDBFE', iconBg: '#DBEAFE', icon: '#1D4ED8' },
  slate: { bg: '#F8FAFC', border: '#E2E8F0', iconBg: '#F1F5F9', icon: '#334155' },
};

export function KpiCard({ title, value, subtitle, icon, tone = 'saffron', style }) {
  const palette = TONE_MAP[tone] || TONE_MAP.saffron;
  return (
    <View style={[styles.kpiCard, { backgroundColor: palette.bg, borderColor: palette.border }, style]}>
      <View style={styles.kpiTop}>
        <Text style={styles.kpiTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={[styles.kpiIconBox, { backgroundColor: palette.iconBg }]}>
          <Ionicons name={icon} size={16} color={palette.icon} />
        </View>
      </View>
      <Text style={styles.kpiValue} numberOfLines={1}>
        {value}
      </Text>
      {subtitle ? (
        <Text style={styles.kpiSub} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function KpiGrid({ children }) {
  return <View style={styles.kpiGrid}>{children}</View>;
}

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  let bg = '#F1F5F9';
  let color = COLORS.slate700;
  let border = '#CBD5E1';

  if (['active', 'verified', 'approved', 'completed', 'converted'].includes(key)) {
    bg = '#ECFDF5';
    color = '#047857';
    border = '#A7F3D0';
  } else if (['pending', 'upcoming', 'high', 'draft', 'follow-up', 'interested'].includes(key)) {
    bg = '#FFFBEB';
    color = '#B45309';
    border = '#FDE68A';
  } else if (['urgent', 'rejected', 'inactive', 'deactivated', 'archived', 'not interested'].includes(key)) {
    bg = '#FEF2F2';
    color = '#DC2626';
    border = '#FECACA';
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <Text style={[styles.badgeText, { color }]}>{status || 'Unknown'}</Text>
    </View>
  );
}

export function ProgressBar({ percent = 0, color = COLORS.saffron600 }) {
  const clamped = Math.max(0, Math.min(100, Number(percent || 0)));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${clamped}%`, backgroundColor: color }]} />
    </View>
  );
}

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  placeholder = 'Search...',
  chips,
  selectedChip,
  onSelectChip,
  actionLabel,
  onActionPress,
}) {
  return (
    <View style={styles.filterBlock}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={17} color={COLORS.slate400} />
          <TextInput
            style={styles.searchInput}
            value={searchValue}
            onChangeText={onSearchChange}
            placeholder={placeholder}
            placeholderTextColor={COLORS.slate400}
            autoCapitalize="none"
          />
          {searchValue ? (
            <TouchableOpacity onPress={() => onSearchChange('')} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={COLORS.slate400} />
            </TouchableOpacity>
          ) : null}
        </View>
        {actionLabel && onActionPress ? (
          <TouchableOpacity style={styles.primaryBtn} onPress={onActionPress} activeOpacity={0.85}>
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>{actionLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {chips && chips.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {chips.map((chip) => {
            const val = typeof chip === 'string' ? chip : chip.value;
            const label = typeof chip === 'string' ? chip : chip.label;
            const active = selectedChip === val;
            return (
              <TouchableOpacity
                key={val}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => onSelectChip(val)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

export function PickerField({
  label,
  value,
  options = [],
  onSelect,
  placeholder = 'Select option',
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedOption = options.find((opt) => opt.value === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label?.toLowerCase().includes(q) ||
        opt.subtext?.toLowerCase().includes(q)
    );
  }, [options, query]);

  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TouchableOpacity
        style={[styles.pickerBtn, disabled && styles.pickerDisabled]}
        onPress={() => {
          if (!disabled) {
            setQuery('');
            setOpen(true);
          }
        }}
        activeOpacity={0.8}
      >
        <Text
          style={[styles.pickerValue, !selectedOption && styles.pickerPlaceholder]}
          numberOfLines={1}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={COLORS.slate500} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.pickerModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || placeholder}</Text>
              <TouchableOpacity onPress={() => setOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={COLORS.slate700} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalSearchBox}>
              <Ionicons name="search-outline" size={16} color={COLORS.slate400} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
                placeholder="Search..."
                placeholderTextColor={COLORS.slate400}
              />
            </View>

            <FlatList
              data={filtered}
              keyExtractor={(item, idx) => `${item.value}-${idx}`}
              style={styles.pickerList}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.emptyListText}>No matching options</Text>
              }
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <TouchableOpacity
                    style={[styles.pickerItem, isSelected && styles.pickerItemActive]}
                    onPress={() => {
                      onSelect(item.value, item);
                      setOpen(false);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.pickerItemLabel, isSelected && styles.pickerItemLabelActive]}>
                        {item.label}
                      </Text>
                      {item.subtext ? (
                        <Text style={styles.pickerItemSub}>{item.subtext}</Text>
                      ) : null}
                    </View>
                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={18} color={COLORS.saffron600} />
                    ) : null}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function FormModal({
  visible,
  title,
  subtitle,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  submitting = false,
  hideFooter = false,
  children,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.formModalCard}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{title}</Text>
              {subtitle ? <Text style={styles.modalSubtitle}>{subtitle}</Text> : null}
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={COLORS.slate700} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.formBody}
            contentContainerStyle={styles.formBodyContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>

          {!hideFooter ? (
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={submitting}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, submitting && styles.btnDisabled]}
                onPress={onSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>{submitLabel}</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  editable = true,
  secureTextEntry = false,
  autoCapitalize = 'sentences',
}) {
  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        style={[
          styles.textInput,
          multiline && styles.textInputMulti,
          !editable && styles.pickerDisabled,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.slate400}
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

export function PaginationBar({ page, totalPages, totalItems, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <View style={styles.paginationRow}>
      <TouchableOpacity
        style={[styles.pageBtn, page <= 1 && styles.btnDisabled]}
        onPress={() => onPageChange(Math.max(1, page - 1))}
        disabled={page <= 1}
      >
        <Ionicons name="chevron-back" size={16} color={COLORS.slate700} />
        <Text style={styles.pageBtnText}>Prev</Text>
      </TouchableOpacity>
      <Text style={styles.pageInfo}>
        Page {page} of {totalPages}
        {totalItems != null ? ` (${totalItems})` : ''}
      </Text>
      <TouchableOpacity
        style={[styles.pageBtn, page >= totalPages && styles.btnDisabled]}
        onPress={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page >= totalPages}
      >
        <Text style={styles.pageBtnText}>Next</Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.slate700} />
      </TouchableOpacity>
    </View>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={styles.errorBanner}>
      <Ionicons name="alert-circle-outline" size={18} color={COLORS.red600} />
      <Text style={styles.errorBannerText}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function LoadingBox({ label = 'Loading live data...' }) {
  return (
    <View style={styles.centerBox}>
      <ActivityIndicator size="large" color={COLORS.saffron600} />
      <Text style={styles.centerBoxText}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon = 'folder-open-outline', title = 'No records found', subtitle }) {
  return (
    <View style={styles.centerBox}>
      <Ionicons name={icon} size={34} color={COLORS.slate400} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.centerBoxText}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionCard({ title, rightText, children }) {
  return (
    <View style={styles.sectionCard}>
      {title ? (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {rightText ? <Text style={styles.sectionRight}>{rightText}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpiCard: {
    width: '48.5%',
    flexGrow: 1,
    minWidth: 145,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  kpiTitle: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.slate600,
    textTransform: 'uppercase',
  },
  kpiIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.slate900,
    marginTop: 2,
  },
  kpiSub: {
    fontSize: 11,
    color: COLORS.slate600,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  filterBlock: {
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.slate900,
    paddingVertical: 2,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.saffron600,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  chipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.saffron600,
    borderColor: COLORS.saffron600,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.slate700,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.slate700,
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 8,
  },
  pickerDisabled: {
    backgroundColor: '#F1F5F9',
    opacity: 0.75,
  },
  pickerValue: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.slate900,
    fontWeight: '500',
  },
  pickerPlaceholder: {
    color: COLORS.slate400,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 16,
  },
  pickerModalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    maxHeight: '78%',
    padding: 16,
    gap: 12,
  },
  formModalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  modalSubtitle: {
    fontSize: 12,
    color: COLORS.slate500,
    marginTop: 2,
  },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: '#F8FAFC',
  },
  pickerList: {
    maxHeight: 340,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    borderRadius: 8,
  },
  pickerItemActive: {
    backgroundColor: COLORS.amber50,
  },
  pickerItemLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.slate900,
  },
  pickerItemLabelActive: {
    color: COLORS.saffron700,
  },
  pickerItemSub: {
    fontSize: 11.5,
    color: COLORS.slate500,
    marginTop: 2,
  },
  emptyListText: {
    textAlign: 'center',
    padding: 20,
    color: COLORS.slate400,
    fontSize: 13,
  },
  formBody: {
    maxHeight: 480,
  },
  formBodyContent: {
    padding: 16,
    gap: 12,
  },
  textInput: {
    backgroundColor: '#FFFDF9',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.slate900,
  },
  textInputMulti: {
    minHeight: 86,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: '#FAFAFA',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.slate700,
  },
  submitBtn: {
    flex: 1.5,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.saffron600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  pageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pageBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.slate700,
  },
  pageInfo: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.slate600,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.red50,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.red600,
    fontWeight: '600',
  },
  retryText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.saffron700,
  },
  centerBox: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  centerBoxText: {
    fontSize: 13,
    color: COLORS.slate500,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.slate800,
  },
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  sectionRight: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.saffron700,
  },
});
