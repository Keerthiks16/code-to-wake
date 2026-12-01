// ============================================================
// CODE TO WAKE — Challenge Screen (Orchestrator)
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  BackHandler,
} from 'react-native';
import { useAppStore } from '../store/AppContext';
import { getRandomQuestion, getOfflineFallbackQuestion } from '../data';
import { MCQChallenge } from '../components/challenges/MCQChallenge';
import { OutputPredictionChallenge } from '../components/challenges/OutputPredictionChallenge';
import { SystemDesignChallenge } from '../components/challenges/SystemDesignChallenge';
import { DebuggingChallenge } from '../components/challenges/DebuggingChallenge';
import { DSAChallenge } from '../components/challenges/DSAChallenge';
import { PrimaryButton } from '../components/PrimaryButton';
import { getMotivationalQuote, requiresInternet } from '../utils/helpers';
import { fetchLeetCodeQuestion } from '../services/leetcodeService';
import {
  Question,
  MCQQuestion,
  OutputPredictionQuestion,
  SystemDesignQuestion,
  DebuggingQuestion,
  DSAQuestion,
  ChallengeType,
  Difficulty,
  ChallengeAttempt,
} from '../types';
import {
  Colors,
  Spacing,
  FontSize,
  FontFamily,
  BorderRadius,
  Shadows,
} from '../theme';

export function ChallengeScreen({ route, navigation }: any) {
  const { challengeType, difficulty, alarmId, dsaTopic, timeLimitMinutes } = route.params;
  const { state, recordAttempt, dismissAlarm } = useAppStore();
  const alarm = state.alarms.find((a) => a.id === alarmId);

  const targetTopic = dsaTopic || alarm?.dsaTopic || 'two-pointers';
  const targetTimeLimit = timeLimitMinutes || alarm?.timeLimitMinutes || 20;

  const [question, setQuestion] = useState<Question | null>(null);
  const [isSolved, setIsSolved] = useState(false);
  const [motivationalQuote, setMotivationalQuote] = useState('');
  const [timeTaken, setTimeTaken] = useState(0);
  const [usedFallback, setUsedFallback] = useState(false);

  const successAnim = useRef(new Animated.Value(0)).current;

  // Prevent back button from dismissing alarm without solving
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!isSolved) {
        return true; // Block back button
      }
      return false;
    });
    return () => backHandler.remove();
  }, [isSolved]);

  useEffect(() => {
    loadQuestion();
  }, []);

  const loadQuestion = async () => {
    if (challengeType === 'dsa') {
      try {
        const { question: dsaQ, isOffline } = await fetchLeetCodeQuestion(
          targetTopic,
          difficulty as Difficulty,
          targetTimeLimit
        );
        setQuestion(dsaQ);
        setUsedFallback(isOffline);
      } catch (err) {
        const fallback = getOfflineFallbackQuestion(difficulty as Difficulty);
        setQuestion(fallback);
        setUsedFallback(true);
      }
      return;
    }

    let q = getRandomQuestion(challengeType as ChallengeType, difficulty as Difficulty);

    // If the challenge type needs internet and we're in offline mode (for now, treat everything as offline-first)
    // Use the offline fallback for types that need code execution
    if (!q || requiresInternet(challengeType)) {
      q = getOfflineFallbackQuestion(difficulty as Difficulty);
      setUsedFallback(true);
    }

    setQuestion(q);
  };

  const handleSolved = async (time: number) => {
    setIsSolved(true);
    setTimeTaken(time);
    setMotivationalQuote(getMotivationalQuote());

    // Record the attempt
    const attempt: ChallengeAttempt = {
      questionId: question?.id || 'unknown',
      challengeType: question?.type as ChallengeType || challengeType,
      difficulty: question?.difficulty as Difficulty || difficulty,
      solved: true,
      timeTaken: time,
      attemptedAt: new Date().toISOString(),
      usedFallback,
    };
    await recordAttempt(attempt);

    // Animate success
    Animated.spring(successAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handleDismiss = async () => {
    await dismissAlarm();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  const handleFailed = () => {
    // Load a new (easier) question
    const fallback = getOfflineFallbackQuestion('easy');
    setQuestion(fallback);
    setUsedFallback(true);
  };

  if (!question) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading challenge...</Text>
      </View>
    );
  }

  // Success State
  if (isSolved) {
    return (
      <View style={styles.successContainer}>
        <Animated.View
          style={[
            styles.successContent,
            {
              transform: [{ scale: successAnim }],
              opacity: successAnim,
            },
          ]}
        >
          <Text style={styles.successEmoji}>🎉</Text>
          <Text style={styles.successTitle}>Challenge Complete!</Text>
          <Text style={styles.successQuote}>{motivationalQuote}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{timeTaken}s</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                {question.difficulty === 'easy'
                  ? '⭐'
                  : question.difficulty === 'medium'
                  ? '⭐⭐'
                  : '⭐⭐⭐'}
              </Text>
              <Text style={styles.statLabel}>Difficulty</Text>
            </View>
          </View>

          <PrimaryButton
            title="🌅 Good Morning!"
            onPress={handleDismiss}
            variant="success"
            size="lg"
            fullWidth
          />
        </Animated.View>
      </View>
    );
  }

  // Challenge Render
  return (
    <View style={styles.container}>
      {/* Timer / Header */}
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeHeaderText}>
          ⏰ Solve to Dismiss Alarm
        </Text>
        {usedFallback && (
          <View style={styles.fallbackBadge}>
            <Text style={styles.fallbackText}>Offline Fallback</Text>
          </View>
        )}
      </View>

      {/* Render the appropriate challenge */}
      {question.type === 'mcq' && (
        <MCQChallenge
          question={question as MCQQuestion}
          onSolved={handleSolved}
          onFailed={handleFailed}
        />
      )}
      {question.type === 'output_prediction' && (
        <OutputPredictionChallenge
          question={question as OutputPredictionQuestion}
          onSolved={handleSolved}
          onFailed={handleFailed}
        />
      )}
      {question.type === 'system_design' && (
        <SystemDesignChallenge
          question={question as SystemDesignQuestion}
          onSolved={handleSolved}
          onFailed={handleFailed}
        />
      )}
      {question.type === 'debugging' && (
        <DebuggingChallenge
          question={question as DebuggingQuestion}
          onSolved={handleSolved}
          onFailed={handleFailed}
        />
      )}
      {question.type === 'dsa' && (
        <DSAChallenge
          question={question as DSAQuestion}
          timeLimitMinutes={targetTimeLimit}
          onSolved={handleSolved}
          onFailed={handleFailed}
        />
      )}
    </View>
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
    fontSize: FontSize.lg,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.bgElevated,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  challengeHeaderText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.error,
  },
  fallbackBadge: {
    backgroundColor: `${Colors.warning}20`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
  },
  fallbackText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.warning,
  },

  // Success
  successContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  successContent: {
    alignItems: 'center',
    width: '100%',
  },
  successEmoji: {
    fontSize: 72,
    marginBottom: Spacing.lg,
  },
  successTitle: {
    fontSize: FontSize.xxl,
    fontFamily: FontFamily.black,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  successQuote: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.medium,
    color: Colors.accent,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    lineHeight: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  statBox: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});
