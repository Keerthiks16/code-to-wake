// ============================================================
// CODE TO WAKE — Alarm Ringing Screen (Stitch Cybernetic Lockdown Style)
// ============================================================
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  BackHandler,
  TouchableOpacity,
  StatusBar,
  Image,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppStore } from '../store/AppContext';
import { SoundPlayer } from '../utils/audio';
import {
  Colors,
  Spacing,
  FontSize,
  FontFamily,
  BorderRadius,
  Shadows,
  ChallengeTypeLabels,
  ChallengeTypeIcons,
  DifficultyLabels,
} from '../theme';

const { width } = Dimensions.get('window');

export function AlarmRingingScreen({ route, navigation }: any) {
  const { alarmId } = route.params;
  const { state, setActiveAlarm } = useAppStore();
  const alarm = state.alarms.find((a) => a.id === alarmId);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const ringAnim1 = useRef(new Animated.Value(1)).current;
  const ringAnim2 = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [snoozeCount, setSnoozeCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Sound and Vibration Effect
  useEffect(() => {
    if (alarm) {
      SoundPlayer.playAlarmSound(alarm.sound, alarm.volume, alarm.vibrationEnabled);
    }
    return () => {
      SoundPlayer.stopAlarmSound();
    };
  }, [alarm]);

  // Block hardware back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => backHandler.remove();
  }, []);

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Pulsing and radar animations
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();

    // Pulse core
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.12,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Radar rings
    Animated.loop(
      Animated.timing(ringAnim1, {
        toValue: 1.8,
        duration: 1800,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.delay(400),
        Animated.timing(ringAnim2, {
          toValue: 2.2,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.9,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.35,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleStartChallenge = async () => {
    if (!alarm) return;
    await SoundPlayer.stopAlarmSound();
    navigation.replace('Challenge', {
      alarmId: alarm.id,
      challengeType: alarm.challengeType,
      difficulty: alarm.difficulty,
      dsaTopic: alarm.dsaTopic,
      timeLimitMinutes: alarm.timeLimitMinutes,
    });
  };

  const handleSnooze = async () => {
    if (!alarm) return;
    if (snoozeCount >= alarm.maxSnoozes) return;

    setSnoozeCount((prev) => prev + 1);
    await SoundPlayer.stopAlarmSound();
    setActiveAlarm(null);
    navigation.goBack();
  };

  if (!alarm) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Alarm not found</Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.errorButtonText}>Go Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;

  const formattedHours = displayHours.toString().padStart(2, '0');
  const formattedMinutes = minutes.toString().padStart(2, '0');
  const formattedSeconds = `:${seconds.toString().padStart(2, '0')}`;

  const dateStr = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const canSnooze = snoozeCount < alarm.maxSnoozes;
  const difficultyColor =
    alarm.difficulty === 'easy'
      ? Colors.easy
      : alarm.difficulty === 'medium'
      ? Colors.medium
      : Colors.hard;

  const languageExtensions: Record<string, string> = {
    python: 'wake_routine.py',
    javascript: 'wake_routine.js',
    java: 'WakeRoutine.java',
    cpp: 'wake_routine.cpp',
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070714" />

      {/* Atmospheric Background Radial Glow */}
      <Animated.View
        style={[
          styles.ambientGlow,
          {
            opacity: glowAnim,
            transform: [{ scale: pulseAnim }],
          },
        ]}
      />

      <Animated.View style={[styles.contentWrapper, { opacity: fadeAnim }]}>
        {/* Incident Alert Pill */}
        <View style={styles.incidentBanner}>
          <View style={styles.beaconDot} />
          <Text style={styles.incidentText}>
            CODE INCIDENT DETECTED — LOCKDOWN ACTIVE
          </Text>
        </View>

        {/* Pulsating Holographic Alarm Bell / Terminal Orb */}
        <View style={styles.orbWrapper}>
          <Animated.View
            style={[
              styles.radarRing,
              {
                borderColor: 'rgba(255, 82, 82, 0.4)',
                transform: [{ scale: ringAnim1 }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.radarRing,
              {
                borderColor: 'rgba(0, 217, 255, 0.3)',
                transform: [{ scale: ringAnim2 }],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.coreOrb,
              {
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            <View style={styles.coreOrbGradient}>
              <Image
                source={require('../assets/logo.png')}
                style={styles.orbLogoImage}
                resizeMode="cover"
              />
            </View>
            <View style={styles.orbStatusFire}>
              <Text style={styles.orbStatusFireText}>🔥</Text>
            </View>
          </Animated.View>
        </View>

        {/* Massive Digital Clock with Red Seconds Ticker */}
        <View style={styles.clockContainer}>
          <View style={styles.clockRow}>
            <Text style={styles.clockDigits}>
              {formattedHours}:{formattedMinutes}
            </Text>
            <View style={styles.clockSubCol}>
              <Text style={styles.periodText}>{period}</Text>
              <Text style={styles.secondsTicker}>{formattedSeconds}</Text>
            </View>
          </View>
          <Text style={styles.dateText}>{dateStr}</Text>
        </View>

        {/* Glassmorphic Challenge Incident Card */}
        <View style={styles.incidentCard}>
          <View style={styles.cardTerminalHeader}>
            <View style={styles.dotsRow}>
              <View style={[styles.terminalDot, { backgroundColor: '#FF5252' }]} />
              <View style={[styles.terminalDot, { backgroundColor: '#FFD740' }]} />
              <View style={[styles.terminalDot, { backgroundColor: '#00E475' }]} />
              <Text style={styles.cardFilename}>
                {languageExtensions[alarm.preferredLanguage] || 'wake_routine.py'}
              </Text>
            </View>
            <View style={styles.liveAudioPill}>
              <View style={styles.liveAudioDot} />
              <Text style={styles.liveAudioText}>LIVE AUDIO</Text>
            </View>
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardTitle}>{alarm.label}</Text>
            <Text style={styles.cardSubtitle}>
              Severity: <Text style={{ color: Colors.error, fontWeight: '700' }}>P0 Incident</Text> • Solver Required
            </Text>

            <View style={styles.tagsContainer}>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>
                  {ChallengeTypeIcons[alarm.challengeType]} {ChallengeTypeLabels[alarm.challengeType]}
                </Text>
              </View>

              <View
                style={[
                  styles.badgePill,
                  {
                    backgroundColor: `${difficultyColor}15`,
                    borderColor: `${difficultyColor}40`,
                  },
                ]}
              >
                <Text style={[styles.badgePillText, { color: difficultyColor, fontWeight: '700' }]}>
                  {DifficultyLabels[alarm.difficulty]}
                </Text>
              </View>

              {alarm.preferredLanguage && (
                <View style={styles.badgePill}>
                  <Text style={styles.badgePillText}>
                    {alarm.preferredLanguage.toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsArea}>
          <TouchableOpacity
            style={styles.primaryActionButton}
            onPress={handleStartChallenge}
            activeOpacity={0.88}
          >
            <LinearGradient
              colors={['#8781FF', '#00D9FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.primaryButtonGradient}
            >
              <Text style={styles.primaryButtonText}>
                START CODING CHALLENGE TO DISMISS ⚡
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {canSnooze ? (
            <TouchableOpacity
              style={styles.snoozeButton}
              onPress={handleSnooze}
              activeOpacity={0.8}
            >
              <Text style={styles.snoozeButtonText}>
                Snooze ({alarm.snoozeInterval}m) • {alarm.maxSnoozes - snoozeCount} left
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.noSnoozeNotice}>
              <Text style={styles.noSnoozeText}>
                ⚠️ Max snoozes reached. You must solve to wake.
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070714',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ambientGlow: {
    position: 'absolute',
    top: 60,
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    backgroundColor: 'rgba(108, 99, 255, 0.16)',
  },
  contentWrapper: {
    width: '100%',
    paddingHorizontal: Spacing.xl,
    paddingTop: 50,
    paddingBottom: 36,
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incidentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(255, 82, 82, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.45)',
  },
  beaconDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  incidentText: {
    fontSize: 10,
    fontFamily: FontFamily.monoBold,
    color: Colors.error,
    letterSpacing: 0.8,
  },
  orbWrapper: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: Spacing.sm,
  },
  radarRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1.5,
  },
  coreOrb: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surfaceContainer,
    borderWidth: 2,
    borderColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.glow,
  },
  coreOrbGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  orbLogoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  coreOrbIcon: {
    fontFamily: FontFamily.monoBold,
    fontSize: 28,
    color: '#070714',
  },
  orbStatusFire: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.bg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbStatusFireText: {
    fontSize: 12,
  },
  clockContainer: {
    alignItems: 'center',
  },
  clockRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  clockDigits: {
    fontSize: 66,
    fontFamily: FontFamily.monoBold,
    color: '#FFFFFF',
    letterSpacing: -1.5,
  },
  clockSubCol: {
    marginLeft: 8,
  },
  periodText: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.secondaryContainer,
    letterSpacing: 0.5,
  },
  secondsTicker: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.monoBold,
    color: Colors.error,
  },
  dateText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  incidentCard: {
    width: '100%',
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(26, 26, 43, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.35)',
    overflow: 'hidden',
    ...Shadows.small,
  },
  cardTerminalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    backgroundColor: 'rgba(12, 12, 29, 0.8)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(70, 69, 85, 0.4)',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  terminalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardFilename: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  liveAudioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveAudioDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.tertiary,
  },
  liveAudioText: {
    fontSize: 10,
    fontFamily: FontFamily.monoBold,
    color: Colors.tertiary,
    letterSpacing: 0.5,
  },
  cardBody: {
    padding: Spacing.md + 2,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  badgePill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surfaceContainerHighest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  badgePillText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.textSecondary,
  },
  actionsArea: {
    width: '100%',
    gap: Spacing.sm,
  },
  primaryActionButton: {
    width: '100%',
    borderRadius: BorderRadius.pill,
    ...Shadows.glow,
  },
  primaryButtonGradient: {
    paddingVertical: Spacing.lg - 2,
    borderRadius: BorderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: FontSize.base - 1,
    fontFamily: FontFamily.bold,
    color: '#070714',
    letterSpacing: 0.5,
  },
  snoozeButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(26, 26, 43, 0.7)',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
  },
  snoozeButtonText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  noSnoozeNotice: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  noSnoozeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.warning,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  errorButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.pill,
  },
  errorButtonText: {
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
  },
});
