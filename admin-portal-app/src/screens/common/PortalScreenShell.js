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
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme/colors';

/**
 * Common mobile layout shell for all Admin Portal screens.
 * Includes a drawer toggle button, top role/hierarchy context strip, and safe areas.
 */
export default function PortalScreenShell({ title, subtitle, children, rightAction }) {
  const navigation = useNavigation();
  const { currentUser } = useAuth();
  const level = Number(currentUser?.level ?? 0);
  const zoneLabel = level === 0 ? 'All India' : currentUser?.location || 'National';
  const templeLabel = level === 0 ? 'Super Admin' : currentUser?.temple || 'ISKCON';

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.topBanner}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.menuBtn}
            onPress={openDrawer}
            activeOpacity={0.75}
            accessibilityLabel="Open navigation drawer"
          >
            <Ionicons name="menu" size={22} color={COLORS.slate900} />
          </TouchableOpacity>

          <View style={styles.logoBadge}>
            <Image
              source={require('../../../assets/iskcon-logo.jpg')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {rightAction ? rightAction : null}
        </View>

        <View style={styles.contextStrip}>
          <View style={styles.badge}>
            <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.saffron700} />
            <Text style={styles.badgeText}>Level {level}</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="location-outline" size={13} color={COLORS.saffron600} />
            <Text style={styles.badgeText}>{zoneLabel}</Text>
          </View>
          <View style={styles.badge}>
            <Ionicons name="business-outline" size={13} color={COLORS.amber700} />
            <Text style={styles.badgeText}>{templeLabel}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBanner: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.amberBorder,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.amber300,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.slate500,
    marginTop: 2,
  },
  contextStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.slate800,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
});

export function ActionCard({ icon, title, description, onPress }) {
  return (
    <TouchableOpacity style={cardStyles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={cardStyles.iconBox}>
        <Ionicons name={icon} size={20} color={COLORS.saffron700} />
      </View>
      <View style={cardStyles.textWrap}>
        <Text style={cardStyles.title}>{title}</Text>
        <Text style={cardStyles.desc}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.slate400} />
    </TouchableOpacity>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.amber50,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.slate900,
  },
  desc: {
    fontSize: 12,
    color: COLORS.slate500,
    marginTop: 2,
  },
});
