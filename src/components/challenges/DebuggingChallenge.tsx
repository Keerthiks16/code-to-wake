// ============================================================
// CODE TO WAKE — Debugging Challenge Screen
// ============================================================
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Animated,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { DebuggingQuestion } from '../../types';
import { PrimaryButton } from '../PrimaryButton';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius } from '../../theme';

interface DebuggingChallengeProps {
  question: DebuggingQuestion;
  onSolved: (timeTaken: number) => void;
  onFailed: () => void;
}

export function DebuggingChallenge({
  question,
  onSolved,
  onFailed,
}: DebuggingChallengeProps) {
  const [userCode, setUserCode] = useState(question.buggyCode);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showBugDesc, setShowBugDesc] = useState(false);
  const [startTime] = useState(Date.now());
  const [attempts, setAttempts] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSubmit = () => {
    // Normalize both codes for comparison
    const normalize = (code: string) =>
      code
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}()[\];,])\s*/g, '$1')
        .trim();

    const normalizedUser = normalize(userCode);
    const normalizedFixed = normalize(question.fixedCode);

    const correct = normalizedUser === normalizedFixed;
    setIsSubmitted(true);
    setIsCorrect(correct);
    setAttempts((prev) => prev + 1);

    if (correct) {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      setTimeout(() => onSolved(timeTaken), 2000);
    } else {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(() => {
          setIsSubmitted(false);
        }, 2000);
      });
    }
  };

  const handleReset = () => {
    setUserCode(question.buggyCode);
    setIsSubmitted(false);
  };

  const langColors: Record<string, string> = {
    javascript: '#F7DF1E',
    python: '#3776AB',
    java: '#B07219',
    cpp: '#00599C',
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: fadeAnim, transform: [{ translateX: shakeAnim }] },
      ]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>🐛 Debug Challenge</Text>
          </View>
          <View style={[styles.langBadge, { borderColor: langColors[question.language] || Colors.accent }]}>
            <Text style={[styles.langBadgeText, { color: langColors[question.language] || Colors.accent }]}>
              {question.language.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Question */}
        <Text style={styles.question}>{question.question}</Text>

        {/* Expected Behavior */}
        <View style={styles.expectedCard}>
          <Text style={styles.expectedTitle}>✅ Expected Behavior</Text>
          <View style={styles.testCaseList}>
            {question.testCases.map((tc: { input: string; expectedOutput: string }, i: number) => (
              <View key={i} style={styles.testCase}>
                <Text style={styles.testCaseLabel}>Input: </Text>
                <Text style={styles.testCaseValue}>{tc.input}</Text>
                <Text style={styles.testCaseLabel}> → </Text>
                <Text style={styles.testCaseValue}>{tc.expectedOutput}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Code Editor Area */}
        <View style={styles.editorContainer}>
          <View style={styles.editorHeader}>
            <View style={styles.codeDots}>
              <View style={[styles.dot, { backgroundColor: '#FF5F57' }]} />
              <View style={[styles.dot, { backgroundColor: '#FEBC2E' }]} />
              <View style={[styles.dot, { backgroundColor: '#28C840' }]} />
            </View>
            <Text style={styles.editorTitle}>Fix the code below 👇</Text>
            <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
              <Text style={styles.resetText}>↻ Reset</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.codeEditor}
            value={userCode}
            onChangeText={setUserCode}
            multiline
            numberOfLines={15}
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            autoComplete="off"
          />
        </View>

        {/* Hint Button */}
        {!showHint && question.hints.length > 0 && (
          <TouchableOpacity
            onPress={() => setShowHint(true)}
            style={styles.hintButton}
          >
            <Text style={styles.hintButtonText}>💡 Show Hint</Text>
          </TouchableOpacity>
        )}

        {/* Hint */}
        {showHint && (
          <View style={styles.hintCard}>
            <Text style={styles.hintTitle}>💡 Hint</Text>
            <Text style={styles.hintText}>{question.hints[0]}</Text>
          </View>
        )}

        {/* Result */}
        {isSubmitted && (
          <View
            style={[
              styles.resultCard,
              isCorrect ? styles.resultCorrect : styles.resultWrong,
            ]}
          >
            <Text style={styles.resultTitle}>
              {isCorrect ? '🎉 Bug Fixed!' : '🐛 Bug still present...'}
            </Text>
            {isCorrect && (
              <Text style={styles.resultDesc}>
                {question.bugDescription}
              </Text>
            )}
            {!isCorrect && !showBugDesc && attempts >= 3 && (
              <TouchableOpacity onPress={() => setShowBugDesc(true)}>
                <Text style={styles.showSolutionText}>
                  Show what the bug was
                </Text>
              </TouchableOpacity>
            )}
            {showBugDesc && (
              <Text style={styles.resultDesc}>{question.bugDescription}</Text>
            )}
          </View>
        )}

        {/* Submit */}
        <PrimaryButton
          title={isSubmitted && !isCorrect ? 'Try Again' : 'Submit Fix'}
          onPress={handleSubmit}
          variant={isSubmitted && !isCorrect ? 'accent' : 'primary'}
          size="lg"
          fullWidth
        />

        {attempts > 0 && (
          <Text style={styles.attemptText}>Attempt #{attempts}</Text>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  typeBadge: {
    backgroundColor: `${Colors.error}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.error}40`,
  },
  typeBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.error,
  },
  langBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
  },
  langBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
  },
  question: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    lineHeight: 28,
    marginBottom: Spacing.lg,
  },
  expectedCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  expectedTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.success,
    marginBottom: Spacing.sm,
  },
  testCaseList: {
    gap: Spacing.xs,
  },
  testCase: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  testCaseLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  testCaseValue: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.mono,
    color: Colors.accent,
  },
  editorContainer: {
    backgroundColor: '#0D1117',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#30363D',
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#161B22',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#30363D',
  },
  codeDots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  editorTitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: '#8B949E',
  },
  resetBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  resetText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },
  codeEditor: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.sm,
    color: '#E6EDF3',
    padding: Spacing.lg,
    lineHeight: 22,
    minHeight: 200,
  },
  hintButton: {
    alignSelf: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.pill,
    backgroundColor: `${Colors.warning}15`,
    borderWidth: 1,
    borderColor: `${Colors.warning}40`,
    marginBottom: Spacing.lg,
  },
  hintButtonText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.warning,
  },
  hintCard: {
    backgroundColor: `${Colors.warning}08`,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  hintTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.warning,
    marginBottom: Spacing.xs,
  },
  hintText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  resultCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  resultCorrect: {
    backgroundColor: `${Colors.success}08`,
    borderColor: `${Colors.success}40`,
  },
  resultWrong: {
    backgroundColor: `${Colors.error}08`,
    borderColor: `${Colors.error}40`,
  },
  resultTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  resultDesc: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  showSolutionText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.accent,
    textDecorationLine: 'underline',
  },
  attemptText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
