import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import PortalScreenShell from './common/PortalScreenShell';
import { useAuth } from '../context/AuthContext';
import { FormField, SectionCard } from '../components/common/PortalComponents';
import { showAlert, showConfirm } from '../utils/alerts';
import { extractError } from '../utils/formatters';
import { COLORS } from '../theme/colors';

export default function SettingsScreen() {
  const { currentUser, logout, updateCurrentUser } = useAuth();
  const level = Number(currentUser?.level ?? 0);

  const [activeTab, setActiveTab] = useState('password');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [profileForm, setProfileForm] = useState({
    spiritualName: currentUser?.spiritualName || '',
    materialName: currentUser?.materialName || currentUser?.name || '',
    phone: currentUser?.phone || '',
    spiritualGuide: currentUser?.guideName || currentUser?.spiritualGuide || 'Srila Prabhupada',
  });
  const [submitting, setSubmitting] = useState(false);

  const handlePasswordSubmit = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      showAlert('Validation', 'Please enter current and new passwords.');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showAlert('Validation', 'New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showAlert('Validation', 'New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.put('/auth/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showAlert('Success', res?.data?.message || 'Password updated successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showAlert('Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileSubmit = async () => {
    if (!profileForm.spiritualName.trim()) {
      showAlert('Validation', 'Spiritual name cannot be empty.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        spiritualName: profileForm.spiritualName.trim(),
        materialName: profileForm.materialName.trim(),
        phone: profileForm.phone.trim(),
        spiritualGuide: profileForm.spiritualGuide.trim(),
      };
      const res = await api.put('/auth/profile', payload);
      await updateCurrentUser(payload);
      showAlert('Success', res?.data?.message || 'Profile updated successfully.');
    } catch (err) {
      showAlert('Error', extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const confirmLogout = () => {
    showConfirm({
      title: 'Sign Out Session?',
      message: 'Are you sure you want to end your current session?',
      confirmText: 'Sign Out',
      cancelText: 'Stay Logged In',
      onConfirm: () => logout(),
    });
  };

  return (
    <PortalScreenShell title="Portal Settings" subtitle="Profile, Hierarchy & Session Security">
      <View style={styles.profileCard}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person" size={26} color={COLORS.saffron700} />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{currentUser?.spiritualName || 'Administrator'}</Text>
          <Text style={styles.role}>
            {currentUser?.roleTitle || `Level ${level} Administrator`} •{' '}
            {level === 0 ? 'Super Admin' : currentUser?.temple || currentUser?.location || 'ISKCON'}
          </Text>
          <Text style={styles.meta}>
            {currentUser?.email || '—'} {currentUser?.phone ? `• ${currentUser.phone}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.tabRow}>
        {[
          { key: 'password', label: 'Change Password' },
          { key: 'profile', label: 'Edit Profile' },
        ].map((t) => {
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.tabPill, active && styles.tabPillActive]}
              onPress={() => setActiveTab(t.key)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeTab === 'password' ? (
        <SectionCard title="Update Account Password">
          <FormField
            label="Current Password *"
            value={passwordForm.currentPassword}
            onChangeText={(v) => setPasswordForm({ ...passwordForm, currentPassword: v })}
            secureTextEntry
            placeholder="Enter current password"
          />
          <FormField
            label="New Password *"
            value={passwordForm.newPassword}
            onChangeText={(v) => setPasswordForm({ ...passwordForm, newPassword: v })}
            secureTextEntry
            placeholder="Minimum 6 characters"
          />
          <FormField
            label="Confirm New Password *"
            value={passwordForm.confirmPassword}
            onChangeText={(v) => setPasswordForm({ ...passwordForm, confirmPassword: v })}
            secureTextEntry
            placeholder="Re-enter new password"
          />
          <TouchableOpacity
            style={[styles.saveBtn, submitting && styles.disabled]}
            onPress={handlePasswordSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </SectionCard>
      ) : (
        <SectionCard title="Spiritual & Contact Profile">
          <FormField
            label="Spiritual Name *"
            value={profileForm.spiritualName}
            onChangeText={(v) => setProfileForm({ ...profileForm, spiritualName: v })}
          />
          <FormField
            label="Material Name"
            value={profileForm.materialName}
            onChangeText={(v) => setProfileForm({ ...profileForm, materialName: v })}
          />
          <FormField
            label="Phone Number"
            value={profileForm.phone}
            onChangeText={(v) => setProfileForm({ ...profileForm, phone: v })}
            keyboardType="phone-pad"
          />
          <FormField
            label="Spiritual Guide"
            value={profileForm.spiritualGuide}
            onChangeText={(v) => setProfileForm({ ...profileForm, spiritualGuide: v })}
          />
          <View style={styles.readonlyBox}>
            <Text style={styles.readonlyText}>
              Associated Temple: <Text style={styles.bold}>{level === 0 ? 'Super Admin' : currentUser?.temple || 'ISKCON'}</Text>
            </Text>
            <Text style={styles.readonlyText}>
              Username: <Text style={styles.bold}>{currentUser?.username || '—'}</Text>
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.saveBtn, submitting && styles.disabled]}
            onPress={handleProfileSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Save Profile</Text>
            )}
          </TouchableOpacity>
        </SectionCard>
      )}

      <TouchableOpacity style={styles.logoutBtn} onPress={confirmLogout} activeOpacity={0.85}>
        <Ionicons name="log-out-outline" size={18} color="#FFFFFF" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </PortalScreenShell>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.amber100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.slate900 },
  role: { fontSize: 12, fontWeight: '600', color: COLORS.saffron700 },
  meta: { fontSize: 11.5, color: COLORS.slate500 },
  tabRow: { flexDirection: 'row', gap: 8 },
  tabPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  tabPillActive: { backgroundColor: COLORS.saffron600, borderColor: COLORS.saffron600 },
  tabText: { fontSize: 12.5, fontWeight: '700', color: COLORS.slate700 },
  tabTextActive: { color: '#FFFFFF' },
  readonlyBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  readonlyText: { fontSize: 12, color: COLORS.slate600 },
  bold: { fontWeight: '700', color: COLORS.slate900 },
  saveBtn: {
    backgroundColor: COLORS.saffron600,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.6 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.red600,
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
