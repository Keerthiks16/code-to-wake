// ============================================================
// CODE TO WAKE — App Lock Challenge (Unlock via LeetCode)
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  StatusBar,
  BackHandler,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { DSAChallenge } from '../components/challenges/DSAChallenge';
import { PrimaryButton } from '../components/PrimaryButton';
import { GlassCard } from '../components/GlassCard';
import { BlockedApp, DSAQuestion, Difficulty } from '../types';
import { AppBlockerService } from '../services/appBlockerService';
import {
  fetchLeetCodeQuestion,
  DSA_TOPICS,
  getActiveLeetCodeProblem,
  saveActiveLeetCodeProblem,
  clearActiveLeetCodeProblem,
} from '../services/leetcodeService';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius } from '../theme';

const DIFFICULTIES: { key: Difficulty; label: string; color: string }[] = [
  { key: 'easy', label: 'Easy', color: Colors.easy },
  { key: 'medium', label: 'Medium', color: Colors.medium },
  { key: 'hard', label: 'Hard', color: Colors.hard },
];

export function AppLockChallengeScreen({ route, navigation }: any) {
  const { appId } = route.params;

  const [app, setApp] = useState<BlockedApp | null>(null);
  const [question, setQuestion] = useState<DSAQuestion | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string>('two-pointers');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [isLoadingQuestion, setIsLoadingQuestion] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [earnedMinutes, setEarnedMinutes] = useState(20);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const successScaleAnim = useRef(new Animated.Value(0.8)).current;

  // Prevent accidental dismissal until solved
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!isUnlocked) {
        navigation.goBack();
        return true;
      }
      return false;
    });
    return () => backHandler.remove();
  }, [isUnlocked]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    init();
  }, []);

  const init = async () => {
    const apps = await AppBlockerService.loadBlockedApps();
    const target = apps.find((a) => a.id === appId) || apps[0];
    setApp(target);
    setEarnedMinutes(target?.earnedTimeMinutes || 20);

    const initialTopic = target?.dsaTopic || 'two-pointers';
    const initialDiff = target?.dsaDifficulty || 'medium';

    // 1. Check if an active unsolved problem was already stored in AsyncStorage
    const stored = await getActiveLeetCodeProblem();
    if (stored && stored.question) {
      setQuestion(stored.question);
      setSelectedTopic(stored.topic || initialTopic);
      setSelectedDifficulty(stored.difficulty || initialDiff);
      return;
    }

    // 2. Otherwise fetch fresh problem for this app's configuration and store in AsyncStorage
    setSelectedTopic(initialTopic);
    setSelectedDifficulty(initialDiff);
    fetchAndStoreProblem(initialTopic, initialDiff);
  };

  const fetchAndStoreProblem = async (topic: string, diff: Difficulty) => {
    setIsLoadingQuestion(true);
    try {
      const { question: dsaQ } = await fetchLeetCodeQuestion(topic, diff, 25);
      setQuestion(dsaQ);
      // Persist the problem so leaving the app to code keeps the exact same sum
      await saveActiveLeetCodeProblem({
        question: dsaQ,
        topic,
        difficulty: diff,
      });
    } catch (err) {
      console.warn('Failed to fetch LeetCode question:', err);
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const handleSelectTopic = (topicSlug: string) => {
    if (topicSlug === selectedTopic && !isLoadingQuestion) return;
    setSelectedTopic(topicSlug);
    fetchAndStoreProblem(topicSlug, selectedDifficulty);
  };

  const handleSelectDifficulty = (diff: Difficulty) => {
    if (diff === selectedDifficulty && !isLoadingQuestion) return;
    setSelectedDifficulty(diff);
    fetchAndStoreProblem(selectedTopic, diff);
  };

  const handleRefreshQuestion = () => {
    fetchAndStoreProblem(selectedTopic, selectedDifficulty);
  };

  const handleSolved = async (_timeTaken: number) => {
    if (!app) return;

    // Clear the active problem from AsyncStorage as it is now completed
    await clearActiveLeetCodeProblem();

    const apps = await AppBlockerService.loadBlockedApps();
    await AppBlockerService.grantTemporaryPass(apps, app.id, app.earnedTimeMinutes);

    setIsUnlocked(true);

    Animated.spring(successScaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handleLaunchTargetApp = async () => {
    if (app) {
      await AppBlockerService.launchApp(app.packageName);
    }
    navigation.goBack();
  };

  if (!app) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Initializing Challenge...</Text>
      </View>
    );
  }

  // Success view once solved
  if (isUnlocked) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />
        <Animated.View style={[styles.successContainer, { transform: [{ scale: successScaleAnim }] }]}>
          <Text style={styles.successEmoji}>🔓</Text>
          <Text style={styles.successTitle}>{app.appName} Unlocked!</Text>
          <Text style={styles.successSubtitle}>
            Toll paid in DSA! You've earned an extra <Text style={styles.highlightText}>+{earnedMinutes} minutes</Text> of screen time.
          </Text>

          <GlassCard style={styles.passCard} variant="elevated">
            <Text style={styles.passLabel}>TEMPORARY ACCESS PASS</Text>
            <Text style={styles.passAppName}>{app.icon} {app.appName}</Text>
            <Text style={styles.passTime}>Expires in {earnedMinutes} minutes</Text>
          </GlassCard>

          <View style={styles.buttonGroup}>
            <PrimaryButton
              title={`🚀 Launch ${app.appName}`}
              onPress={handleLaunchTargetApp}
              variant="success"
              size="lg"
              fullWidth
            />
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Text style={styles.doneBtnText}>Return to App</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    );
  }

  // Challenge active view
  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      {/* Header Banner */}
      <View style={styles.lockHeader}>
        <View style={styles.lockHeaderLeft}>
          <Text style={styles.lockAppIcon}>{app.icon}</Text>
          <View style={styles.lockHeaderInfo}>
            <Text style={styles.lockTitle}>{app.appName} Locked</Text>
            <Text style={styles.lockSubtitle}>
              Daily limit reached ({app.dailyLimitMinutes}m). Solve to earn +{app.earnedTimeMinutes}m!
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Topic Selector Section */}
      <View style={styles.topicSelectorContainer}>
        <View style={styles.topicSelectorHeader}>
          <Text style={styles.topicSelectorTitle}>CHOOSE PROBLEM TYPE</Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={handleRefreshQuestion}
            disabled={isLoadingQuestion}
          >
            <Text style={styles.refreshBtnText}>🔀 Another Problem</Text>
          </TouchableOpacity>
        </View>

        {/* Horizontal Topic Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicChipsScroll}
        >
          {DSA_TOPICS.map((topic) => {
            const isSelected = selectedTopic === topic.slug;
            return (
              <TouchableOpacity
                key={topic.slug}
                onPress={() => handleSelectTopic(topic.slug)}
                style={[
                  styles.topicChip,
                  isSelected && styles.topicChipSelected,
                ]}
                activeOpacity={0.7}
              >
                <Text style={styles.topicChipIcon}>{topic.icon}</Text>
                <Text
                  style={[
                    styles.topicChipText,
                    isSelected && styles.topicChipTextSelected,
                  ]}
                >
                  {topic.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Difficulty Selector Row */}
        <View style={styles.diffSelectorRow}>
          {DIFFICULTIES.map((diff) => {
            const isSelected = selectedDifficulty === diff.key;
            return (
              <TouchableOpacity
                key={diff.key}
                onPress={() => handleSelectDifficulty(diff.key)}
                style={[
                  styles.diffChip,
                  isSelected && {
                    backgroundColor: `${diff.color}20`,
                    borderColor: diff.color,
                  },
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.diffChipText,
                    isSelected && { color: diff.color, fontFamily: FontFamily.bold },
                  ]}
                >
                  {diff.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Problem Content or Loading */}
      {isLoadingQuestion ? (
        <View style={styles.fetchingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.fetchingText}>
            Fetching LeetCode problem for{' '}
            <Text style={styles.fetchingHighlight}>
              {DSA_TOPICS.find((t) => t.slug === selectedTopic)?.name || 'DSA'} ({selectedDifficulty})
            </Text>
            ...
          </Text>
        </View>
      ) : question ? (
        <DSAChallenge
          question={question}
          showTimer={false}
          onSolved={handleSolved}
          onFailed={() => {}}
        />
      ) : (
        <View style={styles.fetchingContainer}>
          <Text style={styles.fetchingText}>Failed to load problem. Please tap Another Problem.</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  lockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
    backgroundColor: 'rgba(255, 82, 82, 0.08)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 82, 82, 0.2)',
  },
  lockHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  lockAppIcon: {
    fontSize: 26,
    marginRight: Spacing.sm,
  },
  lockHeaderInfo: {
    flex: 1,
  },
  lockTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
    color: Colors.error,
  },
  lockSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  closeBtn: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  closeBtnText: {
    fontSize: FontSize.lg,
    color: Colors.textMuted,
    fontFamily: FontFamily.bold,
  },

  // Topic Selector Styles
  topicSelectorContainer: {
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  topicSelectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  topicSelectorTitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  refreshBtn: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  refreshBtnText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.accent,
  },
  topicChipsScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
    paddingVertical: 4,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgInput,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topicChipSelected: {
    backgroundColor: `${Colors.accent}20`,
    borderColor: Colors.accent,
  },
  topicChipIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  topicChipText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  topicChipTextSelected: {
    color: Colors.accentLight,
    fontFamily: FontFamily.bold,
  },
  diffSelectorRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  diffChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  diffChipText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },

  // Fetching state
  fetchingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  fetchingText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.md,
    lineHeight: 20,
  },
  fetchingHighlight: {
    color: Colors.accent,
    fontFamily: FontFamily.bold,
  },

  // Success view
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  successEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  successTitle: {
    fontSize: FontSize.xxl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  successSubtitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  highlightText: {
    color: Colors.tertiary,
    fontFamily: FontFamily.bold,
  },
  passCard: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 228, 117, 0.08)',
    borderColor: 'rgba(0, 228, 117, 0.3)',
    marginBottom: Spacing.xxl,
  },
  passLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.tertiary,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  passAppName: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  passTime: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  buttonGroup: {
    width: '100%',
    gap: Spacing.sm,
  },
  doneBtn: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },
});
