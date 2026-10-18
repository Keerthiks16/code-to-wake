// ============================================================
// CODE TO WAKE — System Design Challenge Screen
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
import { SystemDesignQuestion } from '../../types';
import { PrimaryButton } from '../PrimaryButton';
import { evaluateSystemDesign } from '../../utils/helpers';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius } from '../../theme';

interface SystemDesignChallengeProps {
  question: SystemDesignQuestion;
  onSolved: (timeTaken: number) => void;
  onFailed: () => void;
}

export function SystemDesignChallenge({
  question,
  onSolved,
  onFailed,
}: SystemDesignChallengeProps) {
  const [answer, setAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    matched: string[];
    missed: string[];
  } | null>(null);
  const [startTime] = useState(Date.now());

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSubmit = () => {
    const evalResult = evaluateSystemDesign(answer, question.requiredConcepts);
    setResult(evalResult);
    setIsSubmitted(true);

    // Need at least 40% of concepts to pass
    if (evalResult.score >= 40) {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      setTimeout(() => onSolved(timeTaken), 3000);
    }
  };

  const handleRetry = () => {
    setIsSubmitted(false);
    setResult(null);
  };

  const passThreshold = 40;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>🏗️ System Design</Text>
          </View>
          <View style={[styles.diffBadge, { backgroundColor: `${Colors[question.difficulty]}20` }]}>
            <Text style={[styles.diffBadgeText, { color: Colors[question.difficulty] }]}>
              {question.difficulty.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Question */}
        <Text style={styles.question}>{question.question}</Text>

        {/* Scenario */}
        <View style={styles.scenarioCard}>
          <Text style={styles.scenarioTitle}>📋 Scenario</Text>
          <Text style={styles.scenarioText}>{question.scenario}</Text>
        </View>

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Tip</Text>
          <Text style={styles.tipsText}>
            Mention key concepts like databases, caching, load balancing, 
            APIs, scaling strategies, etc. The more relevant concepts you 
            include, the higher your score!
          </Text>
        </View>

        {/* Answer Input */}
        {!isSubmitted && (
          <>
            <Text style={styles.inputLabel}>
              Describe your design approach:
            </Text>
            <TextInput
              style={styles.answerInput}
              value={answer}
              onChangeText={setAnswer}
              placeholder="I would design this system by..."
              placeholderTextColor={Colors.textMuted}
              multiline
              numberOfLines={8}
              textAlignVertical="top"
            />

            <Text style={styles.charCount}>
              {answer.length} characters
            </Text>

            <PrimaryButton
              title="Submit Design"
              onPress={handleSubmit}
              disabled={answer.trim().length < 20}
              variant="primary"
              size="lg"
              fullWidth
            />
          </>
        )}

        {/* Results */}
        {isSubmitted && result && (
          <View style={styles.resultSection}>
            {/* Score */}
            <View
              style={[
                styles.scoreCard,
                result.score >= passThreshold
                  ? styles.scorePass
                  : styles.scoreFail,
              ]}
            >
              <Text style={styles.scoreNumber}>{result.score}%</Text>
              <Text style={styles.scoreLabel}>
                {result.score >= passThreshold
                  ? '✅ Challenge Passed!'
                  : '❌ Need more concepts'}
              </Text>
              <Text style={styles.scoreHint}>
                ({passThreshold}% needed to pass)
              </Text>
            </View>

            {/* Matched Concepts */}
            {result.matched.length > 0 && (
              <View style={styles.conceptsCard}>
                <Text style={styles.conceptsTitle}>
                  ✅ Concepts you mentioned ({result.matched.length})
                </Text>
                <View style={styles.conceptsList}>
                  {result.matched.map((concept, i) => (
                    <View key={i} style={styles.conceptBadgeCorrect}>
                      <Text style={styles.conceptTextCorrect}>{concept}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Missed Concepts */}
            {result.missed.length > 0 && (
              <View style={styles.conceptsCard}>
                <Text style={styles.conceptsTitle}>
                  ❌ Concepts you missed ({result.missed.length})
                </Text>
                <View style={styles.conceptsList}>
                  {result.missed.map((concept, i) => (
                    <View key={i} style={styles.conceptBadgeMissed}>
                      <Text style={styles.conceptTextMissed}>{concept}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Sample Answer */}
            <View style={styles.sampleCard}>
              <Text style={styles.sampleTitle}>📖 Sample Answer</Text>
              <Text style={styles.sampleText}>{question.sampleAnswer}</Text>
            </View>

            {/* Retry if failed */}
            {result.score < passThreshold && (
              <PrimaryButton
                title="Try Again"
                onPress={handleRetry}
                variant="accent"
                size="lg"
                fullWidth
              />
            )}
          </View>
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
    backgroundColor: `${Colors.success}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.success}40`,
  },
  typeBadgeText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.success,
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
  question: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    lineHeight: 30,
    marginBottom: Spacing.lg,
  },
  scenarioCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  scenarioTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  scenarioText: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  tipsCard: {
    backgroundColor: `${Colors.accent}08`,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: `${Colors.accent}30`,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  tipsTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.accent,
    marginBottom: Spacing.xs,
  },
  tipsText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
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
    fontFamily: FontFamily.regular,
    color: Colors.textPrimary,
    minHeight: 160,
    marginBottom: Spacing.sm,
    lineHeight: 22,
  },
  charCount: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'right',
    marginBottom: Spacing.lg,
  },
  resultSection: {
    gap: Spacing.md,
  },
  scoreCard: {
    alignItems: 'center',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
  },
  scorePass: {
    backgroundColor: `${Colors.success}10`,
    borderColor: `${Colors.success}40`,
  },
  scoreFail: {
    backgroundColor: `${Colors.error}10`,
    borderColor: `${Colors.error}40`,
  },
  scoreNumber: {
    fontSize: FontSize.display,
    fontFamily: FontFamily.black,
    color: Colors.textPrimary,
  },
  scoreLabel: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginTop: Spacing.xs,
  },
  scoreHint: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  conceptsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  conceptsTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  conceptsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  conceptBadgeCorrect: {
    backgroundColor: `${Colors.success}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.success}40`,
  },
  conceptTextCorrect: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.success,
  },
  conceptBadgeMissed: {
    backgroundColor: `${Colors.error}15`,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: `${Colors.error}40`,
  },
  conceptTextMissed: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.error,
  },
  sampleCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.lg,
  },
  sampleTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sampleText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
