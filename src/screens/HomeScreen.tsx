// ============================================================
// CODE TO WAKE — Home Screen (Stitch Cybernetic Velocity Style)
// ============================================================
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
  Alert,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppStore } from '../store/AppContext';
import { AlarmCard } from '../components/AlarmCard';
import {
  Colors,
  Spacing,
  FontSize,
  FontFamily,
  Shadows,
  BorderRadius,
  ChallengeTypeLabels,
  DifficultyLabels,
} from '../theme';
import { formatTime, getTimeUntilAlarm } from '../utils/helpers';
import { Alarm } from '../types';

export function HomeScreen({ navigation }: any) {
  const { state, toggleAlarm, deleteAlarm } = useAppStore();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;
  const fabAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(fabAnim, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleDeleteAlarm = (id: string, label: string) => {
    Alert.alert(
      'Delete Alarm',
      `Are you sure you want to delete "${label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAlarm(id),
        },
      ]
    );
  };

  const enabledAlarms = state.alarms.filter((a) => a.isEnabled);
  const enabledCount = enabledAlarms.length;

  // Find next upcoming alarm among enabled alarms
  const nextAlarm: Alarm | undefined = enabledAlarms.sort((a, b) => a.time.localeCompare(b.time))[0];

  const nextAlarmTime = nextAlarm ? formatTime(nextAlarm.time) : null;
  const nextAlarmUntil = nextAlarm ? getTimeUntilAlarm(nextAlarm.time, nextAlarm.repeatDays) : '';

  const languageExtensions: Record<string, string> = {
    python: 'wake_routine.py',
    javascript: 'wake_routine.js',
    java: 'WakeRoutine.java',
    cpp: 'wake_routine.cpp',
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.headerLeft}>
          {/* App Logo Avatar with Live Dot */}
          <View style={styles.avatarContainer}>
            <Image
              source={require('../assets/logo.png')}
              style={styles.avatarImage}
              resizeMode="cover"
            />
            <View style={styles.liveIndicatorDot} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Code to Wake</Text>
            <Text style={styles.greeting}>Good {getGreeting()}, Dev 👋</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Streak Badge */}
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>
              🔥 {state.userStats.currentStreak || 1} {state.userStats.currentStreak === 1 ? 'Day' : 'Days'}
            </Text>
          </View>

          {/* Focus Shield Button */}
          <TouchableOpacity
            style={styles.statsButton}
            onPress={() => navigation.navigate('FocusShield')}
            activeOpacity={0.8}
            accessibilityLabel="Focus Shield"
          >
            <Text style={styles.statsIcon}>🛡️</Text>
          </TouchableOpacity>

          {/* Stats Button */}
          <TouchableOpacity
            style={styles.statsButton}
            onPress={() => navigation.navigate('Stats')}
            activeOpacity={0.8}
            accessibilityLabel="View Stats"
          >
            <Text style={styles.statsIcon}>📊</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Next Alarm Hero Widget */}
        {nextAlarm && nextAlarmTime ? (
          <Animated.View
            style={[
              styles.heroContainer,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => navigation.navigate('AddAlarm', { alarmId: nextAlarm.id })}
            >
              <LinearGradient
                colors={['#1E1E34', '#14142B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroCard}
              >
                {/* Terminal Header Bar */}
                <View style={styles.terminalHeader}>
                  <View style={styles.terminalDots}>
                    <View style={[styles.terminalDot, { backgroundColor: '#FF5252' }]} />
                    <View style={[styles.terminalDot, { backgroundColor: '#FFD740' }]} />
                    <View style={[styles.terminalDot, { backgroundColor: '#00E475' }]} />
                    <Text style={styles.terminalFilename}>
                      {languageExtensions[nextAlarm.preferredLanguage] || 'wake_routine.py'}
                    </Text>
                  </View>

                  <View style={styles.activePill}>
                    <View style={styles.pulseDot} />
                    <Text style={styles.activePillText}>
                      ACTIVE IN {nextAlarmUntil.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Subtitle / Next Alarm Text */}
                <Text style={styles.heroPreTitle}>NEXT ALARM</Text>

                {/* Big Time Display */}
                <View style={styles.heroTimeContainer}>
                  <Text style={styles.heroTime}>
                    {nextAlarmTime.hours}:{nextAlarmTime.minutes}
                  </Text>
                  {nextAlarmTime.period && (
                    <Text style={styles.heroPeriod}>{nextAlarmTime.period}</Text>
                  )}
                </View>

                <Text style={styles.heroLabel} numberOfLines={1}>
                  {nextAlarm.label || 'Daily Coding Wake-up'}
                </Text>

                {/* Tags Row */}
                <View style={styles.heroTagsRow}>
                  {nextAlarm.preferredLanguage && (
                    <View style={styles.heroTag}>
                      <Text style={styles.heroTagText}>
                        {nextAlarm.preferredLanguage.toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={[styles.heroTag, styles.heroTagAccent]}>
                    <Text style={[styles.heroTagText, { color: Colors.secondaryContainer }]}>
                      {ChallengeTypeLabels[nextAlarm.challengeType]} • {DifficultyLabels[nextAlarm.difficulty]}
                    </Text>
                  </View>
                  <View style={styles.heroTag}>
                    <Text style={styles.heroTagText}>
                      🔔 {nextAlarm.volume}% vol
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        ) : null}

        {/* Focus Shield Banner */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => navigation.navigate('FocusShield')}
          style={styles.focusBanner}
        >
          <LinearGradient
            colors={['#181834', '#101026']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.focusBannerGradient}
          >
            <View style={styles.focusBannerLeft}>
              <View style={styles.focusBannerIconContainer}>
                <Text style={styles.focusBannerIcon}>🛡️</Text>
              </View>
              <View style={styles.focusBannerTextContainer}>
                <View style={styles.focusBannerTitleRow}>
                  <Text style={styles.focusBannerTitle}>Focus Shield Active</Text>
                  <View style={styles.focusBannerBadge}>
                    <Text style={styles.focusBannerBadgeText}>LeetCode Toll</Text>
                  </View>
                </View>
                <Text style={styles.focusBannerSubtitle} numberOfLines={1}>
                  Instagram & addictive apps locked past 30m • Solve to unlock
                </Text>
              </View>
            </View>
            <Text style={styles.focusBannerArrow}>→</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Your Alarms</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{enabledCount} Active</Text>
            </View>
          </View>
        </View>

        {/* Alarm Cards List */}
        {state.alarms.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>⚡</Text>
            <Text style={styles.emptyTitle}>No Alarms Created Yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the glowing + button below to set your first challenge alarm and code your way awake!
            </Text>
          </View>
        ) : (
          state.alarms
            .slice()
            .sort((a, b) => {
              if (a.isEnabled !== b.isEnabled) return a.isEnabled ? -1 : 1;
              return a.time.localeCompare(b.time);
            })
            .map((alarm, index) => (
              <Animated.View
                key={alarm.id}
                style={{
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 24],
                        outputRange: [0, 24 + index * 6],
                      }),
                    },
                  ],
                }}
              >
                <AlarmCard
                  alarm={alarm}
                  onPress={() => navigation.navigate('AddAlarm', { alarmId: alarm.id })}
                  onToggle={() => toggleAlarm(alarm.id)}
                  onDelete={() => handleDeleteAlarm(alarm.id, alarm.label)}
                />
              </Animated.View>
            ))
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* Floating Action Button (+) with Stitch Gradient Glow */}
      <Animated.View
        style={[
          styles.fabContainer,
          {
            transform: [{ scale: fabAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddAlarm', {})}
          activeOpacity={0.85}
          accessibilityLabel="Create New Alarm"
        >
          <LinearGradient
            colors={['#8781FF', '#00D9FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fabGradient}
          >
            <Text style={styles.fabText}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingTop: 54,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(70, 69, 85, 0.3)',
    backgroundColor: Colors.surfaceContainerLow,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: BorderRadius.md,
  },
  avatarIcon: {
    fontFamily: FontFamily.monoBold,
    fontSize: FontSize.base,
    color: Colors.secondaryContainer,
  },
  liveIndicatorDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.tertiary,
    borderWidth: 2,
    borderColor: Colors.surfaceContainerLow,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  greeting: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  streakBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(255, 215, 64, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 64, 0.4)',
  },
  streakText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.monoBold,
    color: Colors.warning,
    letterSpacing: 0.2,
  },
  statsButton: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsIcon: {
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  heroContainer: {
    marginBottom: Spacing.lg,
  },
  heroCard: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(135, 129, 255, 0.35)',
    padding: Spacing.lg,
    ...Shadows.glow,
  },
  terminalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(70, 69, 85, 0.4)',
  },
  terminalDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  terminalDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  terminalFilename: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(0, 228, 117, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(0, 228, 117, 0.3)',
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.tertiary,
  },
  activePillText: {
    fontSize: 10,
    fontFamily: FontFamily.monoBold,
    color: Colors.tertiary,
    letterSpacing: 0.5,
  },
  heroPreTitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.monoBold,
    color: Colors.primaryLight,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  heroTimeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroTime: {
    fontSize: FontSize.hero - 12,
    fontFamily: FontFamily.monoBold,
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  heroPeriod: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.secondaryContainer,
  },
  heroLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textPrimary,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  heroTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  heroTag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surfaceContainerHighest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  heroTagAccent: {
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderColor: 'rgba(0, 217, 255, 0.3)',
  },
  heroTagText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 2,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  countBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.primaryLight,
    fontWeight: '600',
  },
  emptyState: {
    padding: Spacing.xxxl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    marginTop: Spacing.md,
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    zIndex: 99,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    ...Shadows.glow,
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    fontSize: 32,
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
    marginTop: -2,
  },

  // Focus Shield Banner
  focusBanner: {
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.25)',
  },
  focusBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  focusBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  focusBannerIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 217, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
  },
  focusBannerIcon: {
    fontSize: 18,
  },
  focusBannerTextContainer: {
    flex: 1,
  },
  focusBannerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 2,
  },
  focusBannerTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  focusBannerBadge: {
    backgroundColor: `${Colors.primary}25`,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  focusBannerBadgeText: {
    fontSize: 9,
    fontFamily: FontFamily.bold,
    color: Colors.primaryLight,
  },
  focusBannerSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  focusBannerArrow: {
    fontSize: FontSize.lg,
    color: Colors.accent,
    fontFamily: FontFamily.bold,
    marginLeft: Spacing.sm,
  },
});
