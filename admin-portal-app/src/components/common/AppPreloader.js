import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';

const STATUSES = [
  'Invoking Auspiciousness (Mangalacharan)...',
  'Syncing The Brhat Mrdanga & 5-Tier Data...',
  'Connecting 108+ ISKCON Temples & Warriors...',
  'Entering Sankirtan Yajna • Hare Krishna!',
];

export default function AppPreloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);

  const containerOpacity = useRef(new Animated.Value(1)).current;
  const emblemScale = useRef(new Animated.Value(0.85)).current;
  const sparkleFloat = useRef(new Animated.Value(0)).current;
  const finishedRef = useRef(false);

  const useNativeDriver = Platform.OS !== 'web';

  const finishPreloader = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    Animated.timing(containerOpacity, {
      toValue: 0,
      duration: 450,
      useNativeDriver,
    }).start(() => {
      if (onComplete) onComplete();
    });
  };

  useEffect(() => {
    Animated.spring(emblemScale, {
      toValue: 1,
      friction: 6,
      useNativeDriver,
    }).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleFloat, { toValue: -5, duration: 900, useNativeDriver }),
        Animated.timing(sparkleFloat, { toValue: 4, duration: 900, useNativeDriver }),
      ])
    );
    floatLoop.start();

    let step = 0;
    const totalSteps = 100;
    const timer = setInterval(() => {
      step += 1;
      const pct = Math.min(100, Math.round((step / totalSteps) * 100));
      setProgress(pct);

      if (pct < 30) {
        setStatusIndex(0);
      } else if (pct < 65) {
        setStatusIndex(1);
      } else if (pct < 90) {
        setStatusIndex(2);
      } else {
        setStatusIndex(3);
      }

      if (step >= totalSteps) {
        clearInterval(timer);
        setTimeout(() => {
          finishPreloader();
        }, 250);
      }
    }, 30);

    return () => {
      clearInterval(timer);
      floatLoop.stop();
    };
  }, []);

  return (
    <Animated.View style={[styles.overlay, { opacity: containerOpacity }]}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerWrap}>
          {/* Emblem with ISKCON Logo */}
          <Animated.View style={[styles.emblemWrap, { transform: [{ scale: emblemScale }] }]}>
            <View style={styles.logoCard}>
              <Image
                source={require('../../../assets/iskcon-logo.jpg')}
                style={styles.logoImg}
                resizeMode="contain"
              />
            </View>
            <Animated.View
              style={[styles.sparkleBadge, { transform: [{ translateY: sparkleFloat }] }]}
            >
              <Ionicons name="sparkles" size={18} color={COLORS.saffron600} />
            </Animated.View>
          </Animated.View>

          {/* Brand Header */}
          <View style={styles.brandBlock}>
            <View style={styles.brandRow}>
              <Text style={styles.brandTitle}>ISKCON</Text>
              <View style={styles.sankirtanPill}>
                <Text style={styles.sankirtanPillText}>SANKIRTAN</Text>
              </View>
            </View>
            <Text style={styles.brandSub}>
              Book Distribution Admin Portal • 5-Tier System
            </Text>
          </View>

          {/* Progress Bar & Rotating Status */}
          <View style={styles.progressSection}>
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                <View style={styles.pulseDot} />
                <Text style={styles.statusText} numberOfLines={1}>
                  {STATUSES[statusIndex]}
                </Text>
              </View>
              <Text style={styles.pctText}>{progress}%</Text>
            </View>

            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress}%` }]} />
            </View>

            <View style={styles.subRow}>
              <Text style={styles.subLabel}>The Brhat Mrdanga Engine</Text>
              <Text style={styles.subLabel}>Gita Marathon</Text>
            </View>
          </View>

          {/* Sacred Mahamantra Card */}
          <View style={styles.mantraCard}>
            <Text style={styles.mantraText}>
              Hare Krishna Hare Krishna • Krishna Krishna Hare Hare{'\n'}
              Hare Rama Hare Rama • Rama Rama Hare Hare
            </Text>
            <Text style={styles.mantraAuthor}>
              "BOOKS ARE THE BASIS" — SRILA PRABHUPADA
            </Text>
          </View>
        </View>

        {/* Skip to Portal Button */}
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={finishPreloader}
          activeOpacity={0.8}
        >
          <Text style={styles.skipText}>Skip to Portal →</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
    backgroundColor: '#FAF7F2',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  centerWrap: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 22,
  },
  emblemWrap: {
    position: 'relative',
    width: 104,
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCard: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: COLORS.amber300,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.saffron600,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 6,
    overflow: 'hidden',
  },
  logoImg: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  sparkleBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 3,
    color: COLORS.slate900,
  },
  sankirtanPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: COLORS.amber100,
    borderWidth: 1,
    borderColor: COLORS.amber300,
  },
  sankirtanPillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.saffron800,
  },
  brandSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.saffron800,
    textAlign: 'center',
  },
  progressSection: {
    width: '100%',
    gap: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.saffron600,
  },
  statusText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.saffron800,
  },
  pctText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.slate900,
  },
  track: {
    width: '100%',
    height: 10,
    borderRadius: 999,
    backgroundColor: COLORS.amber100,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    padding: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.saffron600,
  },
  subRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subLabel: {
    fontSize: 11,
    color: COLORS.slate500,
    fontWeight: '500',
  },
  mantraCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  mantraText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.slate800,
    textAlign: 'center',
    lineHeight: 18,
    fontWeight: '500',
  },
  mantraAuthor: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.saffron800,
    letterSpacing: 1,
    textAlign: 'center',
  },
  skipBtn: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.saffron700,
  },
});
