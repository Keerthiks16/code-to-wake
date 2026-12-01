// ============================================================
// CODE TO WAKE — LeetCode / DSA Challenge Screen
// ============================================================
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  Linking,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { DSAQuestion } from '../../types';
import { GlassCard } from '../GlassCard';
import { PrimaryButton } from '../PrimaryButton';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius, Shadows } from '../../theme';

interface DSAChallengeProps {
  question: DSAQuestion;
  timeLimitMinutes?: number;
  showTimer?: boolean;
  onSolved: (timeTaken: number) => void;
  onFailed: () => void;
}

export function DSAChallenge({
  question,
  timeLimitMinutes = 20,
  showTimer = true,
  onSolved,
  onFailed,
}: DSAChallengeProps) {
  const [solutionCode, setSolutionCode] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [startTime] = useState(Date.now());
  const [remainingSeconds, setRemainingSeconds] = useState(timeLimitMinutes * 60);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseTimerAnim = useRef(new Animated.Value(1)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  // Fade-in animation on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Countdown timer (only active if showTimer is enabled)
  useEffect(() => {
    if (!showTimer || isSubmitted) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [showTimer, isSubmitted]);

  // Pulse timer when under 3 minutes
  useEffect(() => {
    if (showTimer && remainingSeconds <= 180 && remainingSeconds > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseTimerAnim, {
            toValue: 1.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseTimerAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [showTimer, remainingSeconds <= 180]);

  // Open problem directly in LeetCode
  const handleOpenLeetCode = async () => {
    const url = question.leetcodeUrl || `https://leetcode.com/problemset/all/?search=${encodeURIComponent(question.title)}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(`https://leetcode.com/problems/${question.titleSlug || ''}`);
      }
    } catch (err) {
      Alert.alert('Error', 'Could not open LeetCode. Please check your browser or network.');
    }
  };

  const handleVerifyAndDismiss = () => {
    setErrorMsg('');
    const trimmed = solutionCode.trim();

    if (!trimmed) {
      setErrorMsg('Please paste your accepted LeetCode solution to dismiss the alarm.');
      return;
    }

    if (trimmed.length < 20) {
      setErrorMsg('Solution seems too short. Make sure you paste your full solution code.');
      return;
    }

    setIsSubmitted(true);

    // Trigger success animation and resolve
    Animated.spring(successAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start(() => {
      const timeTaken = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
      setTimeout(() => onSolved(timeTaken), 1200);
    });
  };

  // Format time MM:SS
  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isTimeCritical = remainingSeconds < 180;
  const isTimeExpired = remainingSeconds === 0;

  const difficultyColor =
    question.difficulty === 'easy'
      ? Colors.easy
      : question.difficulty === 'medium'
      ? Colors.medium
      : Colors.hard;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Timer Bar (Only shown when showTimer is true) */}
        {showTimer && (
          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>SOLVE TIME LIMIT</Text>
            <Animated.View style={{ transform: [{ scale: pulseTimerAnim }] }}>
              <Text
                style={[
                  styles.timerText,
                  isTimeCritical && styles.timerTextWarning,
                  isTimeExpired && styles.timerTextExpired,
                ]}
              >
                ⏱️ {formatTimer(remainingSeconds)}
              </Text>
            </Animated.View>
          </View>
        )}

        {/* Problem Card */}
        <GlassCard style={styles.problemCard} variant="elevated">
          <View style={styles.badgeRow}>
            {question.frontendQuestionId ? (
              <View style={styles.idBadge}>
                <Text style={styles.idBadgeText}>LeetCode #{question.frontendQuestionId}</Text>
              </View>
            ) : null}

            <View style={[styles.diffBadge, { borderColor: difficultyColor }]}>
              <Text style={[styles.diffBadgeText, { color: difficultyColor }]}>
                {question.difficulty.toUpperCase()}
              </Text>
            </View>

            {question.category ? (
              <View style={styles.tagBadge}>
                <Text style={styles.tagBadgeText}>{question.category}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.problemTitle}>{question.title}</Text>

          {question.description ? (
            <Text style={styles.descriptionText} numberOfLines={4}>
              {question.description}
            </Text>
          ) : null}

          {/* Action Row */}
          <TouchableOpacity
            style={styles.openLeetcodeButton}
            onPress={handleOpenLeetCode}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#FFA116', '#FF7F00']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.openGradient}
            >
              <Text style={styles.openButtonText}>⚡ Open Problem in LeetCode</Text>
            </LinearGradient>
          </TouchableOpacity>
        </GlassCard>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionStep}>1. Tap above to solve & submit on LeetCode</Text>
          <Text style={styles.instructionStep}>2. Copy your accepted solution</Text>
          <Text style={styles.instructionStep}>3. Paste below to disarm the alarm</Text>
        </View>

        {/* Code Input Area */}
        <View style={styles.editorContainer}>
          <View style={styles.editorHeader}>
            <Text style={styles.editorTitle}>PASTE SOLUTION CODE</Text>
            <Text style={styles.charCount}>{solutionCode.length} chars</Text>
          </View>

          <TextInput
            style={styles.codeInput}
            placeholder={`// Paste your accepted LeetCode code here...\nclass Solution {\n  // ...\n}`}
            placeholderTextColor={Colors.textMuted}
            multiline
            value={solutionCode}
            onChangeText={(txt) => {
              setSolutionCode(txt);
              if (errorMsg) setErrorMsg('');
            }}
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
          />

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
        </View>

        {/* Action Button */}
        <View style={styles.submitContainer}>
          <PrimaryButton
            title={isSubmitted ? 'Verifying...' : 'Disarm Alarm & Wake Up'}
            onPress={handleVerifyAndDismiss}
            variant="success"
            size="lg"
            fullWidth
            loading={isSubmitted}
            disabled={isSubmitted}
          />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  timerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  timerLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },
  timerText: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.primary,
  },
  timerTextWarning: {
    color: Colors.warning,
  },
  timerTextExpired: {
    color: Colors.error,
  },
  problemCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  idBadge: {
    backgroundColor: 'rgba(255, 161, 22, 0.2)',
    borderWidth: 1,
    borderColor: '#FFA116',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  idBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: '#FFA116',
  },
  diffBadge: {
    borderWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  diffBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  tagBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  tagBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  problemTitle: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  descriptionText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  openLeetcodeButton: {
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
  openGradient: {
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openButtonText: {
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(0, 240, 255, 0.04)',
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  instructionStep: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    marginVertical: 2,
  },
  editorContainer: {
    marginBottom: Spacing.lg,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  editorTitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.textSecondary,
    letterSpacing: 1,
  },
  charCount: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  codeInput: {
    backgroundColor: '#0F131C',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
    padding: Spacing.md,
    color: '#00F0FF',
    fontFamily: 'monospace',
    fontSize: FontSize.sm,
    minHeight: 180,
    lineHeight: 20,
  },
  errorText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    marginTop: Spacing.xs,
  },
  submitContainer: {
    marginTop: Spacing.xs,
  },
});
