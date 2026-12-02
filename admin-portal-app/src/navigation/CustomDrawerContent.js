import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getAllDrawerItemsForLevel } from './navigationConfig';
import { showConfirm } from '../utils/alerts';
import { COLORS } from '../theme/colors';

export default function CustomDrawerContent({ state, navigation }) {
  const { currentUser, logout } = useAuth();
  const level = Number(currentUser?.level ?? 0);
  const drawerItems = getAllDrawerItemsForLevel(level);

  const activeRoute = state?.routes?.[state.index];
  const activeNestedTab =
    activeRoute?.name === 'RoleTabs' && activeRoute?.state?.routes
      ? activeRoute.state.routes[activeRoute.state.index]?.name
      : null;
  const activeRouteName = activeNestedTab || activeRoute?.name;

  const zoneLabel = level === 0 ? 'All India' : currentUser?.location || 'All India';
  const templeLabel = level === 0 ? 'Super Admin' : currentUser?.temple || 'ISKCON';

  const handleNavigate = (item) => {
    navigation.closeDrawer();
    navigation.navigate('RoleTabs', { screen: item.routeName });
  };

  const handleLogout = () => {
    showConfirm({
      title: 'Sign Out Session?',
      message: 'Are you sure you want to end your current session?',
      confirmText: 'Sign Out',
      cancelText: 'Stay Logged In',
      onConfirm: () => {
        navigation.closeDrawer();
        logout();
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.brandHeader}>
        <View style={styles.brandIcon}>
          <Image
            source={require('../../assets/iskcon-logo.jpg')}
            style={styles.brandLogoImg}
            resizeMode="contain"
          />
        </View>
        <View style={styles.brandTextWrap}>
          <Text style={styles.brandTitle}>ISKCON Sankirtan</Text>
          <Text style={styles.brandSub}>Book Distribution Portal</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.roleCard}>
          <View style={styles.roleTopRow}>
            <View style={styles.levelPill}>
              <Text style={styles.levelPillText}>LEVEL {level}</Text>
            </View>
            <View style={styles.authPill}>
              <Text style={styles.authPillText}>Authorized</Text>
            </View>
          </View>

          <Text style={styles.roleTitle}>
            {currentUser?.roleTitle?.split('(')[0]?.trim() || 'Super Admin'}
          </Text>

          <View style={styles.roleMetaList}>
            <View style={styles.roleMetaRow}>
              <Ionicons name="location-outline" size={14} color={COLORS.saffron600} />
              <Text style={styles.roleMetaLabel}>
                Zone: <Text style={styles.roleMetaValue}>{zoneLabel}</Text>
              </Text>
            </View>
            <View style={styles.roleMetaRow}>
              <Ionicons name="business-outline" size={14} color={COLORS.amber700} />
              <Text style={styles.roleMetaLabel}>
                Temple: <Text style={styles.roleMetaValue}>{templeLabel}</Text>
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Hierarchy Navigation</Text>

        <View style={styles.navList}>
          {drawerItems.map((item) => {
            const isActive = activeRouteName === item.routeName;
            return (
              <TouchableOpacity
                key={item.routeName}
                style={[styles.navItem, isActive && styles.navItemActive]}
                onPress={() => handleNavigate(item)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isActive ? item.activeIcon || item.icon : item.icon}
                  size={19}
                  color={isActive ? '#FFFFFF' : COLORS.slate600}
                />
                <Text
                  style={[styles.navLabel, isActive && styles.navLabelActive]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.quoteBox}>
          <Text style={styles.quoteText}>
            "Our printing of books is our life. Go on printing and distributing as much as possible."
          </Text>
          <Text style={styles.quoteAuthor}>— Srila Prabhupada</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Ionicons name="log-out-outline" size={18} color={COLORS.red600} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.card,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.amberBorder,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.amber300,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  brandLogoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  brandTextWrap: {
    flex: 1,
  },
  brandTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.slate900,
  },
  brandSub: {
    fontSize: 11,
    color: COLORS.saffron800,
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    gap: 12,
  },
  roleCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    gap: 8,
  },
  roleTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelPill: {
    backgroundColor: COLORS.saffron600,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  levelPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  authPill: {
    backgroundColor: COLORS.emerald50,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  authPillText: {
    color: COLORS.emerald700,
    fontSize: 10,
    fontWeight: '700',
  },
  roleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  roleMetaList: {
    borderTopWidth: 1,
    borderTopColor: COLORS.amberBorder,
    paddingTop: 8,
    gap: 4,
  },
  roleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  roleMetaLabel: {
    fontSize: 11,
    color: COLORS.slate600,
    fontWeight: '500',
  },
  roleMetaValue: {
    color: COLORS.slate900,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.slate400,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
    marginTop: 2,
  },
  navList: {
    gap: 4,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: COLORS.saffron600,
  },
  navLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.slate700,
  },
  navLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  footer: {
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  quoteBox: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  quoteText: {
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.slate700,
    lineHeight: 16,
  },
  quoteAuthor: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.saffron800,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.red50,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.red600,
  },
});
