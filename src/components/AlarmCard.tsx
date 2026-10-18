// ============================================================
// CODE TO WAKE — AlarmCard Component (Stitch Cybernetic Velocity Style)
// ============================================================
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Animated,
} from 'react-native';
import { Alarm, DayOfWeek } from '../types';
import {
  Colors,
  BorderRadius,
  Spacing,
  FontSize,
  FontFamily,
  Shadows,
  ChallengeTypeLabels,
  ChallengeTypeIcons,
  DifficultyLabels,
} from '../theme';
import { formatTime, getTimeUntilAlarm } from '../utils/helpers';

interface AlarmCardProps {
  alarm: Alarm;
  onPress: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

const WEEK_DAYS: { key: DayOfWeek; label: string }[] = [
  { key: 'Mon', label: 'M' },
  { key: 'Tue', label: 'T' },
  { key: 'Wed', label: 'W' },
  { key: 'Thu', label: 'T' },
  { key: 'Fri', label: 'F' },
  { key: 'Sat', label: 'S' },
  { key: 'Sun', label: 'S' },
];

const LANGUAGE_ICONS: Record<string, string> = {
  javascript: 'JS 🟨',
  python: 'Python 🐍',
  java: 'Java ☕',
  cpp: 'C++ ⚙️',
};

export function AlarmCard({ alarm, onPress, onToggle, onDelete }: AlarmCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (alarm.isEnabled) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2500,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      glowAnim.setValue(0);
    }
  }, [alarm.isEnabled]);

  const { hours, minutes, period } = formatTime(alarm.time);
  const timeUntil = alarm.isEnabled ? getTimeUntilAlarm(alarm.time, alarm.repeatDays) : '';

  const difficultyColor =
    alarm.difficulty === 'easy'
      ? Colors.easy
      : alarm.difficulty === 'medium'
      ? Colors.medium
      : Colors.hard;

  const challengeColor = Colors[alarm.challengeType as keyof typeof Colors] || Colors.primary;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={onDelete}
        activeOpacity={0.92}
        delayLongPress={800}
      >
        <View
          style={[
            styles.card,
            alarm.isEnabled ? styles.cardActive : styles.cardDisabled,
          ]}
        >
          {/* Top Row: Time + Switch */}
          <View style={styles.topRow}>
            <View style={styles.timeContainer}>
              <Text style={[styles.time, !alarm.isEnabled && styles.textDisabled]}>
                {hours}:{minutes}
              </Text>
              {period ? (
                <Text
                  style={[
                    styles.period,
                    alarm.isEnabled ? styles.periodActive : styles.textDisabled,
                  ]}
                >
                  {period}
                </Text>
              ) : null}
            </View>

            <Switch
              value={alarm.isEnabled}
              onValueChange={onToggle}
              trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.primaryContainer }}
              thumbColor={alarm.isEnabled ? '#FFFFFF' : Colors.outline}
              ios_backgroundColor={Colors.surfaceContainerHighest}
            />
          </View>

          {/* Alarm Label */}
          <Text
            style={[styles.label, !alarm.isEnabled && styles.textDisabled]}
            numberOfLines={1}
          >
            {alarm.label || 'Alarm'}
          </Text>

          {/* Repeat Days Chips (M T W T F S S) */}
          <View style={styles.daysRow}>
            {WEEK_DAYS.map((day, idx) => {
              const isSelected = alarm.repeatDays.includes(day.key);
              return (
                <View
                  key={idx}
                  style={[
                    styles.dayChip,
                    isSelected && alarm.isEnabled && styles.dayChipActive,
                    isSelected && !alarm.isEnabled && styles.dayChipActiveDisabled,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      isSelected && alarm.isEnabled && styles.dayChipTextActive,
                      isSelected && !alarm.isEnabled && styles.dayChipTextDisabled,
                    ]}
                  >
                    {day.label}
                  </Text>
                </View>
              );
            })}

            {alarm.isEnabled && timeUntil ? (
              <View style={styles.timeUntilContainer}>
                <Text style={styles.timeUntilText}>in {timeUntil}</Text>
              </View>
            ) : null}
          </View>

          {/* Bottom Tags Row */}
          <View style={styles.bottomTags}>
            {/* Preferred Language Chip */}
            {alarm.preferredLanguage && (
              <View style={styles.tagChip}>
                <Text style={styles.tagChipText}>
                  {LANGUAGE_ICONS[alarm.preferredLanguage] || alarm.preferredLanguage}
                </Text>
              </View>
            )}

            {/* Challenge Type Badge */}
            <View
              style={[
                styles.tagChip,
                {
                  backgroundColor: `${challengeColor}15`,
                  borderColor: `${challengeColor}35`,
                },
              ]}
            >
              <Text style={[styles.tagChipText, { color: challengeColor as string }]}>
                {ChallengeTypeIcons[alarm.challengeType]} {ChallengeTypeLabels[alarm.challengeType]}
              </Text>
            </View>

            {/* Difficulty Badge */}
            <View
              style={[
                styles.tagChip,
                {
                  backgroundColor: `${difficultyColor}15`,
                  borderColor: `${difficultyColor}35`,
                },
              ]}
            >
              <Text style={[styles.tagChipText, { color: difficultyColor, fontWeight: '700' }]}>
                {DifficultyLabels[alarm.difficulty]}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.small,
  },
  cardActive: {
    borderColor: 'rgba(108, 99, 255, 0.45)',
    backgroundColor: Colors.surfaceContainer,
  },
  cardDisabled: {
    opacity: 0.65,
    borderColor: Colors.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  time: {
    fontSize: FontSize.xxxl + 4,
    fontFamily: FontFamily.monoBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  period: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    marginLeft: Spacing.sm,
    letterSpacing: 0.5,
  },
  periodActive: {
    color: Colors.secondaryContainer,
  },
  label: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  textDisabled: {
    color: Colors.outline,
  },
  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.md,
  },
  dayChip: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryContainer,
  },
  dayChipActiveDisabled: {
    backgroundColor: Colors.surfaceContainerHighest,
    borderColor: Colors.outline,
  },
  dayChipText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.outline,
  },
  dayChipTextActive: {
    color: '#FFFFFF',
  },
  dayChipTextDisabled: {
    color: Colors.textSecondary,
  },
  timeUntilContainer: {
    marginLeft: 'auto',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
  },
  timeUntilText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.accent,
    fontWeight: '600',
  },
  bottomTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(70, 69, 85, 0.4)',
  },
  tagChip: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.surfaceContainerHighest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagChipText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: Colors.textSecondary,
    letterSpacing: 0.2,
  },
});
