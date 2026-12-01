// ============================================================
// CODE TO WAKE — Add/Edit Alarm Screen
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Animated,
  Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppStore } from '../store/AppContext';
import { PrimaryButton } from '../components/PrimaryButton';
import { GlassCard } from '../components/GlassCard';
import {
  Alarm,
  DayOfWeek,
  ChallengeType,
  Difficulty,
  ProgrammingLanguage,
} from '../types';
import { createDefaultAlarm } from '../utils/helpers';
import {
  Colors,
  Spacing,
  FontSize,
  FontFamily,
  BorderRadius,
  ChallengeTypeLabels,
  ChallengeTypeIcons,
  DifficultyLabels,
} from '../theme';
import { DSA_TOPICS, TIME_LIMIT_OPTIONS } from '../services/leetcodeService';

const ALL_DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CHALLENGE_TYPES: { key: ChallengeType; label: string; icon: string; desc: string }[] = [
  { key: 'mcq', label: 'MCQ', icon: '📝', desc: 'Answer multiple choice questions' },
  { key: 'output_prediction', label: 'Output', icon: '🔍', desc: 'Predict what the code prints' },
  { key: 'code_puzzle', label: 'Puzzle', icon: '🧩', desc: 'Complete the missing code' },
  { key: 'dsa', label: 'LeetCode', icon: '⚡', desc: 'Solve a LeetCode problem' },
  { key: 'debugging', label: 'Debug', icon: '🐛', desc: 'Find and fix the bug' },
  { key: 'system_design', label: 'Design', icon: '🏗️', desc: 'Describe system architecture' },
];

const DIFFICULTIES: { key: Difficulty; label: string; color: string }[] = [
  { key: 'easy', label: 'Easy', color: Colors.easy },
  { key: 'medium', label: 'Medium', color: Colors.medium },
  { key: 'hard', label: 'Hard', color: Colors.hard },
];

const LANGUAGES: { key: ProgrammingLanguage; label: string; icon: string }[] = [
  { key: 'javascript', label: 'JavaScript', icon: '🟨' },
  { key: 'python', label: 'Python', icon: '🐍' },
  { key: 'java', label: 'Java', icon: '☕' },
  { key: 'cpp', label: 'C++', icon: '⚙️' },
];

export function AddAlarmScreen({ route, navigation }: any) {
  const { state, addAlarm, updateAlarm, setActiveAlarm } = useAppStore();
  const editId = route?.params?.alarmId;
  const isEditing = !!editId;
  const existingAlarm = isEditing
    ? state.alarms.find((a) => a.id === editId)
    : null;

  const [alarm, setAlarm] = useState<Alarm>(
    existingAlarm || createDefaultAlarm()
  );

  // Time picker state (hours and minutes as strings)
  const [hourStr, setHourStr] = useState(() => {
    const [h] = alarm.time.split(':');
    return h;
  });
  const [minuteStr, setMinuteStr] = useState(() => {
    const [, m] = alarm.time.split(':');
    return m;
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  // Update alarm time when hour/minute changes
  useEffect(() => {
    const h = parseInt(hourStr) || 0;
    const m = parseInt(minuteStr) || 0;
    const clampedH = Math.min(23, Math.max(0, h));
    const clampedM = Math.min(59, Math.max(0, m));
    setAlarm((prev) => ({
      ...prev,
      time: `${clampedH.toString().padStart(2, '0')}:${clampedM.toString().padStart(2, '0')}`,
    }));
  }, [hourStr, minuteStr]);

  const toggleDay = (day: DayOfWeek) => {
    setAlarm((prev) => ({
      ...prev,
      repeatDays: prev.repeatDays.includes(day)
        ? prev.repeatDays.filter((d) => d !== day)
        : [...prev.repeatDays, day],
    }));
  };

  const handleSave = async () => {
    if (isEditing) {
      await updateAlarm(alarm);
    } else {
      await addAlarm(alarm);
    }
    navigation.goBack();
  };

  const handleTestTrigger = async () => {
    if (isEditing) {
      await updateAlarm(alarm);
    } else {
      await addAlarm(alarm);
    }
    setActiveAlarm(alarm.id);
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.inner, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEditing ? 'Edit Alarm' : 'New Alarm'}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ===== TIME PICKER ===== */}
          <GlassCard variant="accent">
            <Text style={styles.sectionTitle}>⏰ Time</Text>
            <View style={styles.timePickerRow}>
              <View style={styles.timeInputGroup}>
                <TextInput
                  style={styles.timeInput}
                  value={hourStr}
                  onChangeText={setHourStr}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                  placeholder="HH"
                  placeholderTextColor={Colors.textMuted}
                />
                <Text style={styles.timeLabel}>Hours</Text>
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              <View style={styles.timeInputGroup}>
                <TextInput
                  style={styles.timeInput}
                  value={minuteStr}
                  onChangeText={setMinuteStr}
                  keyboardType="number-pad"
                  maxLength={2}
                  selectTextOnFocus
                  placeholder="MM"
                  placeholderTextColor={Colors.textMuted}
                />
                <Text style={styles.timeLabel}>Minutes</Text>
              </View>
            </View>
          </GlassCard>

          {/* ===== LABEL ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>🏷️ Label</Text>
            <TextInput
              style={styles.labelInput}
              value={alarm.label}
              onChangeText={(text) => setAlarm((prev) => ({ ...prev, label: text }))}
              placeholder="Wake Up & Code"
              placeholderTextColor={Colors.textMuted}
              maxLength={50}
            />
          </GlassCard>

          {/* ===== REPEAT DAYS ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>📅 Repeat</Text>
            <View style={styles.daysRow}>
              {ALL_DAYS.map((day) => {
                const isSelected = alarm.repeatDays.includes(day);
                return (
                  <TouchableOpacity
                    key={day}
                    onPress={() => toggleDay(day)}
                    style={[
                      styles.dayChip,
                      isSelected && styles.dayChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayChipText,
                        isSelected && styles.dayChipTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {/* Quick select buttons */}
            <View style={styles.quickDays}>
              <TouchableOpacity
                onPress={() =>
                  setAlarm((prev) => ({
                    ...prev,
                    repeatDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                  }))
                }
                style={styles.quickDayBtn}
              >
                <Text style={styles.quickDayText}>Weekdays</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setAlarm((prev) => ({
                    ...prev,
                    repeatDays: ['Sat', 'Sun'],
                  }))
                }
                style={styles.quickDayBtn}
              >
                <Text style={styles.quickDayText}>Weekends</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setAlarm((prev) => ({ ...prev, repeatDays: [...ALL_DAYS] }))
                }
                style={styles.quickDayBtn}
              >
                <Text style={styles.quickDayText}>Every day</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  setAlarm((prev) => ({ ...prev, repeatDays: [] }))
                }
                style={styles.quickDayBtn}
              >
                <Text style={styles.quickDayText}>Once</Text>
              </TouchableOpacity>
            </View>
          </GlassCard>

          {/* ===== CHALLENGE TYPE ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>🧠 Challenge Type</Text>
            <Text style={styles.sectionSubtitle}>
              What will you solve to dismiss the alarm?
            </Text>
            <View style={styles.challengeGrid}>
              {CHALLENGE_TYPES.map((ct) => {
                const isSelected = alarm.challengeType === ct.key;
                const ctColor = Colors[ct.key as keyof typeof Colors] || Colors.primary;
                return (
                  <TouchableOpacity
                    key={ct.key}
                    onPress={() =>
                      setAlarm((prev) => ({ ...prev, challengeType: ct.key }))
                    }
                    style={[
                      styles.challengeCard,
                      isSelected && {
                        borderColor: ctColor as string,
                        backgroundColor: `${ctColor}10`,
                      },
                    ]}
                  >
                    <Text style={styles.challengeIcon}>{ct.icon}</Text>
                    <Text
                      style={[
                        styles.challengeLabel,
                        isSelected && { color: ctColor as string },
                      ]}
                    >
                      {ct.label}
                    </Text>
                    <Text style={styles.challengeDesc} numberOfLines={2}>
                      {ct.desc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>

          {/* ===== DIFFICULTY ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>📊 Difficulty</Text>
            <View style={styles.difficultyRow}>
              {DIFFICULTIES.map((d) => {
                const isSelected = alarm.difficulty === d.key;
                return (
                  <TouchableOpacity
                    key={d.key}
                    onPress={() =>
                      setAlarm((prev) => ({ ...prev, difficulty: d.key }))
                    }
                    style={[
                      styles.difficultyChip,
                      isSelected && {
                        backgroundColor: `${d.color}20`,
                        borderColor: d.color,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.difficultyText,
                        isSelected && { color: d.color },
                      ]}
                    >
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>

          {/* ===== LEETCODE / DSA TOPIC & TIMER (if DSA selected) ===== */}
          {alarm.challengeType === 'dsa' && (
            <GlassCard>
              <Text style={styles.sectionTitle}>🎯 LeetCode Learning Topic</Text>
              <Text style={styles.sectionSubtitle}>
                Select the topic you are currently learning
              </Text>

              <View style={styles.topicGrid}>
                {DSA_TOPICS.map((topic) => {
                  const isSelected = (alarm.dsaTopic || 'two-pointers') === topic.slug;
                  return (
                    <TouchableOpacity
                      key={topic.slug}
                      onPress={() =>
                        setAlarm((prev) => ({ ...prev, dsaTopic: topic.slug }))
                      }
                      style={[
                        styles.topicChip,
                        isSelected && styles.topicChipSelected,
                      ]}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.topicIcon}>{topic.icon}</Text>
                      <Text
                        style={[
                          styles.topicName,
                          isSelected && styles.topicNameSelected,
                        ]}
                        numberOfLines={1}
                      >
                        {topic.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.timerLimitSection}>
                <Text style={styles.subSectionTitle}>⏱️ Wake-Up Solve Time Limit</Text>
                <View style={styles.timeLimitRow}>
                  {TIME_LIMIT_OPTIONS.map((mins) => {
                    const isSelected = (alarm.timeLimitMinutes || 20) === mins;
                    return (
                      <TouchableOpacity
                        key={mins}
                        onPress={() =>
                          setAlarm((prev) => ({ ...prev, timeLimitMinutes: mins }))
                        }
                        style={[
                          styles.timeLimitChip,
                          isSelected && styles.timeLimitChipSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeLimitText,
                            isSelected && styles.timeLimitTextSelected,
                          ]}
                        >
                          {mins}m
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.dsaNoticeBox}>
                <Text style={styles.dsaNoticeText}>
                  💡 When the alarm rings, you will receive a problem from this topic. Solve and submit on LeetCode, then paste the solution code to turn off the alarm!
                </Text>
              </View>
            </GlassCard>
          )}

          {/* ===== PREFERRED LANGUAGE ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>💻 Preferred Language</Text>
            <View style={styles.languageRow}>
              {LANGUAGES.map((lang) => {
                const isSelected = alarm.preferredLanguage === lang.key;
                return (
                  <TouchableOpacity
                    key={lang.key}
                    onPress={() =>
                      setAlarm((prev) => ({ ...prev, preferredLanguage: lang.key }))
                    }
                    style={[
                      styles.langChip,
                      isSelected && styles.langChipSelected,
                    ]}
                  >
                    <Text style={styles.langIcon}>{lang.icon}</Text>
                    <Text
                      style={[
                        styles.langText,
                        isSelected && styles.langTextSelected,
                      ]}
                    >
                      {lang.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>

          {/* ===== SNOOZE SETTINGS ===== */}
          <GlassCard>
            <Text style={styles.sectionTitle}>😴 Snooze Settings</Text>
            <View style={styles.snoozeRow}>
              <Text style={styles.snoozeLabel}>Snooze interval</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={() =>
                    setAlarm((prev) => ({
                      ...prev,
                      snoozeInterval: Math.max(1, prev.snoozeInterval - 1),
                    }))
                  }
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepperValue}>
                  {alarm.snoozeInterval} min
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setAlarm((prev) => ({
                      ...prev,
                      snoozeInterval: Math.min(30, prev.snoozeInterval + 1),
                    }))
                  }
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.snoozeRow}>
              <Text style={styles.snoozeLabel}>Max snoozes</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={() =>
                    setAlarm((prev) => ({
                      ...prev,
                      maxSnoozes: Math.max(0, prev.maxSnoozes - 1),
                    }))
                  }
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepperValue}>
                  {alarm.maxSnoozes === 0 ? 'None' : alarm.maxSnoozes}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setAlarm((prev) => ({
                      ...prev,
                      maxSnoozes: Math.min(10, prev.maxSnoozes + 1),
                    }))
                  }
                  style={styles.stepperBtn}
                >
                  <Text style={styles.stepperText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>

          {/* ===== SAVE & TEST BUTTONS ===== */}
          <PrimaryButton
            title={isEditing ? '💾 Save Changes' : '🔔 Create Alarm'}
            onPress={handleSave}
            variant="primary"
            size="lg"
            fullWidth
          />

          <TouchableOpacity
            onPress={handleTestTrigger}
            style={styles.testTriggerBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.testTriggerText}>⚡ Test Ringing & Challenge Now</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  inner: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  backButton: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.medium,
    color: Colors.primary,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sectionSubtitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },

  // Time Picker
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  timeInputGroup: {
    alignItems: 'center',
  },
  timeInput: {
    fontSize: FontSize.display,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    textAlign: 'center',
    width: 120,
    letterSpacing: 2,
  },
  timeLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  timeSeparator: {
    fontSize: FontSize.display,
    fontFamily: FontFamily.bold,
    color: Colors.primary,
    marginBottom: 20,
  },

  // Label
  labelInput: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textPrimary,
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },

  // Days
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  dayChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dayChipSelected: {
    backgroundColor: `${Colors.primary}20`,
    borderColor: Colors.primary,
  },
  dayChipText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.textMuted,
  },
  dayChipTextSelected: {
    color: Colors.primary,
  },
  quickDays: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  quickDayBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickDayText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },

  // Challenge Type
  challengeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  challengeCard: {
    width: '48%',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    minWidth: 140,
    flexGrow: 1,
  },
  challengeIcon: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  challengeLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  challengeDesc: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'center',
  },

  // Difficulty
  difficultyRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  difficultyChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  difficultyText: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.semiBold,
    color: Colors.textSecondary,
  },

  // Language
  languageRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  langChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  langChipSelected: {
    backgroundColor: `${Colors.primary}15`,
    borderColor: Colors.primary,
  },
  langIcon: {
    fontSize: 20,
    marginBottom: Spacing.xs,
  },
  langText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.textMuted,
  },
  langTextSelected: {
    color: Colors.primary,
  },

  // Snooze
  snoozeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  snoozeLabel: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  stepperValue: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    minWidth: 60,
    textAlign: 'center',
  },
  testTriggerBtn: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: `${Colors.accent}15`,
    borderWidth: 1,
    borderColor: Colors.accent,
    alignItems: 'center',
  },
  testTriggerText: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
    color: Colors.accent,
  },

  // LeetCode DSA Topics
  topicGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  topicChip: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topicChipSelected: {
    backgroundColor: `${Colors.primary}20`,
    borderColor: Colors.primary,
  },
  topicIcon: {
    fontSize: 16,
    marginRight: Spacing.xs,
  },
  topicName: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    flexShrink: 1,
  },
  topicNameSelected: {
    color: Colors.primary,
    fontFamily: FontFamily.bold,
  },
  timerLimitSection: {
    marginTop: Spacing.lg,
  },
  subSectionTitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
  },
  timeLimitRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  timeLimitChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeLimitChipSelected: {
    backgroundColor: `${Colors.accent}20`,
    borderColor: Colors.accent,
  },
  timeLimitText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.textSecondary,
  },
  timeLimitTextSelected: {
    color: Colors.accent,
    fontFamily: FontFamily.bold,
  },
  dsaNoticeBox: {
    marginTop: Spacing.md,
    padding: Spacing.sm + 2,
    backgroundColor: 'rgba(255, 161, 22, 0.08)',
    borderRadius: BorderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: '#FFA116',
  },
  dsaNoticeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
