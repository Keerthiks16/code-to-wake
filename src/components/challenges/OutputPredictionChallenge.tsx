// ============================================================
// CODE TO WAKE — Output Prediction Challenge Screen
// ============================================================
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Animated,
  ScrollView,
} from 'react-native';
import { OutputPredictionQuestion } from '../../types';
import { PrimaryButton } from '../PrimaryButton';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius } from '../../theme';

interface OutputPredictionChallengeProps {
  question: OutputPredictionQuestion;
  onSolved: (timeTaken: number) => void;
  onFailed: () => void;
}

export function OutputPredictionChallenge({
  question,
  onSolved,
  onFailed,
}: OutputPredictionChallengeProps) {
  const [userAnswer, setUserAnswer] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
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
    const trimmedAnswer = userAnswer.trim();
    const expected = question.expectedOutput.trim();

    // Normalize whitespace for comparison
    const normalizedAnswer = trimmedAnswer.replace(/\s+/g, ' ');
    const normalizedExpected = expected.replace(/\s+/g, ' ');

    const correct =
      normalizedAnswer === normalizedExpected ||
      trimmedAnswer === expected;

    setIsAnswered(true);
    setIsCorrect(correct);
    setAttempts((prev) => prev + 1);

    if (correct) {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      setTimeout(() => onSolved(timeTaken), 2000);
    } else {
      // Shake and allow retry
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(() => {
          setIsAnswered(false);
          setUserAnswer('');
        }, 2500);
      });
    }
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
        {
          opacity: fadeAnim,
          transform: [{ translateX: shakeAnim }],
        },
      ]}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>🔍 Output Prediction</Text>
          </View>
          <View style={[styles.langBadge, { borderColor: langColors[question.language] || Colors.accent }]}>
            <Text style={[styles.langBadgeText, { color: langColors[question.language] || Colors.accent }]}>
              {question.language.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Question */}
        <Text style={styles.question}>{question.question}</Text>

        {/* Code Block */}
        <View style={styles.codeBlock}>
          <View style={styles.codeHeader}>
            <View style={styles.codeDots}>
              <View style={[styles.dot, { backgroundColor: '#FF5F57' }]} />
              <View style={[styles.dot, { backgroundColor: '#FEBC2E' }]} />
              <View style={[styles.dot, { backgroundColor: '#28C840' }]} />
            </View>
            <Text style={styles.codeFileName}>
              {question.language === 'python'
                ? 'main.py'
                : question.language === 'java'
                ? 'Main.java'
                : question.language === 'cpp'
                ? 'main.cpp'
                : 'index.js'}
            </Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.codeText}>{question.code}</Text>
          </ScrollView>
        </View>

        {/* Answer Input */}
        <Text style={styles.inputLabel}>What will the output be?</Text>
        <TextInput
          style={[
            styles.answerInput,
            isAnswered && isCorrect && styles.inputCorrect,
            isAnswered && !isCorrect && styles.inputWrong,
          ]}
          value={userAnswer}
          onChangeText={setUserAnswer}
          placeholder="Type the exact output here..."
          placeholderTextColor={Colors.textMuted}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          editable={!isAnswered || !isCorrect}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Result */}
        {isAnswered && (
          <View style={[styles.resultCard, isCorrect ? styles.resultCorrect : styles.resultWrong]}>
            <Text style={styles.resultTitle}>
              {isCorrect ? '🎉 Correct!' : '❌ Not quite...'}
            </Text>
            {!isCorrect && (
              <View>
                <Text style={styles.resultLabel}>Expected output:</Text>
                <View style={styles.expectedOutput}>
                  <Text style={styles.expectedText}>{question.expectedOutput}</Text>
                </View>
              </View>
            )}
            <Text style={styles.explanationText}>{question.explanation}</Text>
          </View>
        )}

        {/* Submit */}
        {(!isAnswered || !isCorrect) && (
          <PrimaryButton
            title={isAnswered ? 'Try Again' : 'Check Output'}
            onPress={handleSubmit}
            disabled={userAnswer.trim().length === 0}
            variant="primary"
            size="lg"
            fullWidth
          />
        )}

        {attempts > 1 && (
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
    backgroundColor: `${Colors.accent}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.accent}40`,
  },
  typeBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.accent,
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

  // Code Block
  codeBlock: {
    backgroundColor: '#0D1117',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#30363D',
    marginBottom: Spacing.xl,
    overflow: 'hidden',
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161B22',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#30363D',
  },
  codeDots: {
    flexDirection: 'row',
    gap: 6,
    marginRight: Spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  codeFileName: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.mono,
    color: '#8B949E',
  },
  codeText: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.sm,
    color: '#E6EDF3',
    padding: Spacing.lg,
    lineHeight: 22,
  },

  // Answer Input
  inputLabel: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  answerInput: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
    fontSize: FontSize.md,
    fontFamily: FontFamily.mono,
    color: Colors.textPrimary,
    minHeight: 80,
    marginBottom: Spacing.xl,
  },
  inputCorrect: {
    borderColor: Colors.success,
    backgroundColor: `${Colors.success}08`,
  },
  inputWrong: {
    borderColor: Colors.error,
    backgroundColor: `${Colors.error}08`,
  },

  // Result
  resultCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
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
  resultLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  expectedOutput: {
    backgroundColor: '#0D1117',
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  expectedText: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.sm,
    color: Colors.success,
  },
  explanationText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  attemptText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
