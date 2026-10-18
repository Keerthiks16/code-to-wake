// ============================================================
// CODE TO WAKE — Stats Screen
// ============================================================
import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppStore } from '../store/AppContext';
import { GlassCard } from '../components/GlassCard';
import {
  Colors,
  Spacing,
  FontSize,
  FontFamily,
  BorderRadius,
  Shadows,
  ChallengeTypeLabels,
  ChallengeTypeIcons,
} from '../theme';

const { width } = Dimensions.get('window');

export function StatsScreen({ navigation }: any) {
  const { state } = useAppStore();
  const { userStats } = state;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const categoryEntries = Object.entries(userStats.categoryStats);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Progress</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* ===== Hero Stats ===== */}
          <View style={styles.heroStatsGrid}>
            <LinearGradient
              colors={Colors.gradientPrimary as unknown as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <Text style={styles.heroEmoji}>🔥</Text>
              <Text style={styles.heroNumber}>
                {userStats.currentStreak}
              </Text>
              <Text style={styles.heroLabel}>Current Streak</Text>
            </LinearGradient>

            <LinearGradient
              colors={Colors.gradientAccent as unknown as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <Text style={styles.heroEmoji}>🏆</Text>
              <Text style={styles.heroNumber}>
                {userStats.longestStreak}
              </Text>
              <Text style={styles.heroLabel}>Best Streak</Text>
            </LinearGradient>
          </View>

          {/* ===== Summary Stats ===== */}
          <GlassCard variant="elevated">
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>
                  {userStats.totalAlarmsDismissed}
                </Text>
                <Text style={styles.summaryLabel}>Alarms{'\n'}Dismissed</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>
                  {userStats.totalChallengesSolved}
                </Text>
                <Text style={styles.summaryLabel}>Challenges{'\n'}Solved</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryNumber}>
                  {userStats.challengeHistory.length}
                </Text>
                <Text style={styles.summaryLabel}>Total{'\n'}Attempts</Text>
              </View>
            </View>
          </GlassCard>

          {/* ===== Category Breakdown ===== */}
          <Text style={styles.sectionTitle}>📊 By Challenge Type</Text>
          {categoryEntries.length === 0 ? (
            <GlassCard>
              <View style={styles.emptyCategory}>
                <Text style={styles.emptyCategoryIcon}>📈</Text>
                <Text style={styles.emptyCategoryText}>
                  No challenges solved yet.{'\n'}Start your first alarm to see stats here!
                </Text>
              </View>
            </GlassCard>
          ) : (
            categoryEntries.map(([category, stats]) => {
              const successRate =
                stats.totalAttempted > 0
                  ? Math.round((stats.totalSolved / stats.totalAttempted) * 100)
                  : 0;
              const icon = ChallengeTypeIcons[category] || '📝';
              const label = ChallengeTypeLabels[category] || category;
              const barWidth = successRate;

              return (
                <GlassCard key={category}>
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryIcon}>{icon}</Text>
                    <Text style={styles.categoryName}>{label}</Text>
                    <Text style={styles.categoryRate}>{successRate}%</Text>
                  </View>

                  {/* Progress Bar */}
                  <View style={styles.progressBarBg}>
                    <LinearGradient
                      colors={
                        successRate >= 70
                          ? (Colors.gradientSuccess as unknown as [string, string])
                          : successRate >= 40
                          ? ([Colors.warning, Colors.warningDark] as [string, string])
                          : (Colors.gradientDanger as unknown as [string, string])
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.max(barWidth, 3)}%` },
                      ]}
                    />
                  </View>

                  <View style={styles.categoryStats}>
                    <Text style={styles.catStatText}>
                      {stats.totalSolved}/{stats.totalAttempted} solved
                    </Text>
                    <Text style={styles.catStatText}>
                      Avg: {Math.round(stats.averageTime)}s
                    </Text>
                  </View>
                </GlassCard>
              );
            })
          )}

          {/* ===== Recent History ===== */}
          <Text style={styles.sectionTitle}>🕐 Recent Activity</Text>
          {userStats.challengeHistory.length === 0 ? (
            <GlassCard>
              <Text style={styles.emptyHistoryText}>
                No activity yet. Set an alarm and solve your first challenge!
              </Text>
            </GlassCard>
          ) : (
            userStats.challengeHistory.slice(0, 10).map((attempt, index) => {
              const icon = ChallengeTypeIcons[attempt.challengeType] || '📝';
              const date = new Date(attempt.attemptedAt);
              const timeAgo = getTimeAgo(date);

              return (
                <View key={index} style={styles.historyItem}>
                  <View style={styles.historyLeft}>
                    <Text style={styles.historyIcon}>{icon}</Text>
                    <View>
                      <Text style={styles.historyType}>
                        {ChallengeTypeLabels[attempt.challengeType] ||
                          attempt.challengeType}
                      </Text>
                      <Text style={styles.historyTime}>{timeAgo}</Text>
                    </View>
                  </View>
                  <View style={styles.historyRight}>
                    <Text
                      style={[
                        styles.historyResult,
                        { color: attempt.solved ? Colors.success : Colors.error },
                      ]}
                    >
                      {attempt.solved ? '✓ Solved' : '✗ Failed'}
                    </Text>
                    <Text style={styles.historyDuration}>
                      {attempt.timeTaken}s
                    </Text>
                  </View>
                </View>
              );
            })
          )}

          <View style={{ height: 40 }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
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

  // Hero Stats
  heroStatsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  heroCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.xl,
    ...Shadows.medium,
  },
  heroEmoji: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  heroNumber: {
    fontSize: FontSize.xxxl + 8,
    fontFamily: FontFamily.black,
    color: Colors.textPrimary,
  },
  heroLabel: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: 'rgba(255,255,255,0.8)',
  },

  // Summary
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryNumber: {
    fontSize: FontSize.xxl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },

  // Section Title
  sectionTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },

  // Category
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  categoryName: {
    flex: 1,
    fontSize: FontSize.md,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
  },
  categoryRate: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.accent,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.bgInput,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  catStatText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  emptyCategory: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyCategoryIcon: {
    fontSize: 40,
    marginBottom: Spacing.md,
  },
  emptyCategoryText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },

  // History
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  historyIcon: {
    fontSize: 20,
  },
  historyType: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
  },
  historyTime: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyResult: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
  },
  historyDuration: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  emptyHistoryText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
