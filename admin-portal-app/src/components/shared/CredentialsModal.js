import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormModal } from '../common/PortalComponents';
import { showAlert } from '../../utils/alerts';
import { COLORS } from '../../theme/colors';

export default function CredentialsModal({ visible, onClose, credentials, title = 'Portal Access Credentials' }) {
  if (!credentials) return null;

  const copySummary = () => {
    const text = `Username: ${credentials.username || '—'}\nPassword: ${credentials.password || '—'}\nEmail: ${credentials.email || '—'}`;
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showAlert('Portal Credentials', text);
  };

  return (
    <FormModal
      visible={visible}
      title={title}
      subtitle={credentials.entityName || 'Share these credentials securely'}
      onClose={onClose}
      hideFooter
    >
      <View style={styles.box}>
        <View style={styles.row}>
          <Text style={styles.label}>Username</Text>
          <Text style={styles.value}>{credentials.username || '—'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Password</Text>
          <Text style={styles.value}>{credentials.password || 'Default / Unchanged'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{credentials.email || '—'}</Text>
        </View>
        {credentials.roleTitle ? (
          <View style={styles.row}>
            <Text style={styles.label}>Role</Text>
            <Text style={styles.value}>{credentials.roleTitle}</Text>
          </View>
        ) : null}
      </View>

      <TouchableOpacity style={styles.copyBtn} onPress={copySummary} activeOpacity={0.85}>
        <Ionicons name="copy-outline" size={16} color="#FFFFFF" />
        <Text style={styles.copyText}>Copy / View Credentials</Text>
      </TouchableOpacity>
    </FormModal>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#FDE68A',
    paddingBottom: 6,
  },
  label: {
    fontSize: 12,
    color: COLORS.slate600,
    fontWeight: '600',
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.slate900,
    flexShrink: 1,
    textAlign: 'right',
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.saffron600,
    paddingVertical: 12,
    borderRadius: 12,
  },
  copyText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
});
