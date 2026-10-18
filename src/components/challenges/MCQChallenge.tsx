// ============================================================
// CODE TO WAKE — MCQ Challenge Screen
// ============================================================
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { MCQQuestion } from '../../types';
import { GlassCard } from '../GlassCard';
import { PrimaryButton } from '../PrimaryButton';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius, Shadows } from '../../theme';

const { width } = Dimensions.get('window');

interface MCQChallengeProps {
  question: MCQQuestion;
  onSolved: (timeTaken: number) => void;
  onFailed: () => void;
}

export function MCQChallenge({ question, onSolved, onFailed }: MCQChallengeProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [startTime] = useState(Date.now());
  const [attempts, setAttempts] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedIndex(index);
  };

  const handleSubmit = () => {
    if (selectedIndex === null) return;

    const correct = selectedIndex === question.correctIndex;
    setIsAnswered(true);
    setIsCorrect(correct);
    setAttempts((prev) => prev + 1);

    if (correct) {
      // Success animation
      Animated.spring(resultAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }).start(() => {
        const timeTaken = Math.floor((Date.now() - startTime) / 1000);
        setTimeout(() => onSolved(timeTaken), 1500);
      });
    } else {
      // Shake animation
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start(() => {
        // Allow retry after wrong answer
        setTimeout(() => {
          setIsAnswered(false);
          setSelectedIndex(null);
        }, 2000);
      });
    }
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
      {/* Question Header */}
      <View style={styles.questionHeader}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>📝 MCQ</Text>
        </View>
        <View style={[styles.diffBadge, { backgroundColor: `${Colors[question.difficulty]}20` }]}>
          <Text style={[styles.diffBadgeText, { color: Colors[question.difficulty] }]}>
            {question.difficulty.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Category */}
      <Text style={styles.category}>{question.category}</Text>

      {/* Question */}
      <Text style={styles.question}>{question.question}</Text>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {question.options.map((option: string, index: number) => {
          const isSelected = selectedIndex === index;
          const isCorrectOption = index === question.correctIndex;
          const showCorrect = isAnswered && isCorrectOption;
          const showWrong = isAnswered && isSelected && !isCorrect;

          return (
            <TouchableOpacity
              key={index}
              onPress={() => handleSelect(index)}
              disabled={isAnswered && isCorrect}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.option,
                  isSelected && !isAnswered && styles.optionSelected,
                  showCorrect && styles.optionCorrect,
                  showWrong && styles.optionWrong,
                ]}
              >
                <View
                  style={[
                    styles.optionIndex,
                    isSelected && !isAnswered && styles.optionIndexSelected,
                    showCorrect && styles.optionIndexCorrect,
                    showWrong && styles.optionIndexWrong,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionIndexText,
                      (isSelected || showCorrect || showWrong) &&
                        styles.optionIndexTextActive,
                    ]}
                  >
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.optionText,
                    isSelected && !isAnswered && styles.optionTextSelected,
                    showCorrect && styles.optionTextCorrect,
                    showWrong && styles.optionTextWrong,
                  ]}
                >
                  {option}
                </Text>
                {showCorrect && <Text style={styles.checkMark}>✓</Text>}
                {showWrong && <Text style={styles.crossMark}>✗</Text>}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Explanation (shown after answering) */}
      {isAnswered && (
        <Animated.View
          style={[
            styles.explanationCard,
            {
              opacity: resultAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1],
              }),
            },
          ]}
        >
          <Text style={styles.explanationTitle}>
            {isCorrect ? '🎉 Correct!' : '❌ Not quite...'}
          </Text>
          <Text style={styles.explanationText}>{question.explanation}</Text>
        </Animated.View>
      )}

      {/* Submit Button */}
      {!isAnswered && (
        <PrimaryButton
          title="Submit Answer"
          onPress={handleSubmit}
          disabled={selectedIndex === null}
          variant="primary"
          size="lg"
          fullWidth
        />
      )}

      {/* Attempt counter */}
      {attempts > 1 && (
        <Text style={styles.attemptText}>Attempt #{attempts}</Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: Spacing.xl,
  },
  questionHeader: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  typeBadge: {
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.primary}40`,
  },
  typeBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.primary,
  },
  diffBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
  },
  diffBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
  },
  category: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  question: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    lineHeight: 28,
    marginBottom: Spacing.xl,
  },
  optionsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  optionSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}08`,
  },
  optionCorrect: {
    borderColor: Colors.success,
    backgroundColor: `${Colors.success}10`,
  },
  optionWrong: {
    borderColor: Colors.error,
    backgroundColor: `${Colors.error}10`,
  },
  optionIndex: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  optionIndexSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionIndexCorrect: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  optionIndexWrong: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
  },
  optionIndexText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
    color: Colors.textMuted,
  },
  optionIndexTextActive: {
    color: Colors.textPrimary,
  },
  optionText: {
    flex: 1,
    fontSize: FontSize.md,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  optionTextSelected: {
    color: Colors.textPrimary,
  },
  optionTextCorrect: {
    color: Colors.success,
  },
  optionTextWrong: {
    color: Colors.error,
  },
  checkMark: {
    fontSize: FontSize.xl,
    color: Colors.success,
    fontFamily: FontFamily.bold,
  },
  crossMark: {
    fontSize: FontSize.xl,
    color: Colors.error,
    fontFamily: FontFamily.bold,
  },
  explanationCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  explanationTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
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
