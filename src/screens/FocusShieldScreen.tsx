// ============================================================
// CODE TO WAKE — Focus Shield Screen (App Blocker & LeetCode Toll)
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Animated,
  StatusBar,
  Alert,
  TextInput,
  Modal,
  AppState,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { BlockedApp, Difficulty } from '../types';
import { AppBlockerService } from '../services/appBlockerService';
import { DSA_TOPICS } from '../services/leetcodeService';
import { Colors, Spacing, FontSize, FontFamily, BorderRadius } from '../theme';

export function FocusShieldScreen({ navigation }: any) {
  const [apps, setApps] = useState<BlockedApp[]>([]);
  const [hasUsagePerm, setHasUsagePerm] = useState(false);
  const [hasOverlayPerm, setHasOverlayPerm] = useState(false);
  const [hasAccessibilityPerm, setHasAccessibilityPerm] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Edit App Modal state
  const [editingApp, setEditingApp] = useState<BlockedApp | null>(null);
  const [customPackageName, setCustomPackageName] = useState('');
  const [customAppName, setCustomAppName] = useState('');
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    loadData();

    // Re-check permissions when returning from Settings
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadData();
      }
    });

    return () => subscription.remove();
  }, []);

  const loadData = async () => {
    setIsRefreshing(true);
    const usageOk = await AppBlockerService.hasUsagePermission();
    const overlayOk = await AppBlockerService.hasOverlayPermission();
    const accessOk = await AppBlockerService.hasAccessibilityPermission();
    setHasUsagePerm(usageOk);
    setHasOverlayPerm(overlayOk);
    setHasAccessibilityPerm(accessOk);

    const loaded = await AppBlockerService.loadBlockedApps();
    const synced = await AppBlockerService.syncUsageStats(loaded);
    setApps(synced);
    setIsRefreshing(false);
  };

  const handleToggleApp = async (appId: string) => {
    const updated = apps.map((a) => (a.id === appId ? { ...a, isEnabled: !a.isEnabled } : a));
    setApps(updated);
    await AppBlockerService.saveBlockedApps(updated);
  };

  const handleSaveAppEdit = async (edited: BlockedApp) => {
    const updated = apps.map((a) => (a.id === edited.id ? edited : a));
    setApps(updated);
    await AppBlockerService.saveBlockedApps(updated);
    setEditingApp(null);
  };

  const handleAddCustomApp = async () => {
    if (!customPackageName.trim() || !customAppName.trim()) {
      Alert.alert('Required', 'Please enter both an App Name and Android Package Name.');
      return;
    }

    const newApp: BlockedApp = {
      id: `app-${Date.now()}`,
      packageName: customPackageName.trim(),
      appName: customAppName.trim(),
      icon: '📱',
      isEnabled: true,
      dailyLimitMinutes: 30,
      cooldownHours: 4,
      earnedTimeMinutes: 20,
      currentUsageMinutes: 0,
      dsaTopic: 'two-pointers',
      dsaDifficulty: 'medium',
    };

    const updated = [...apps, newApp];
    setApps(updated);
    await AppBlockerService.saveBlockedApps(updated);

    setCustomAppName('');
    setCustomPackageName('');
    setIsAddModalVisible(false);
  };

  const activeAppsCount = apps.filter((a) => a.isEnabled).length;
  const totalTrackedToday = apps.reduce((sum, a) => sum + (a.isEnabled ? a.currentUsageMinutes : 0), 0);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🛡️ Focus Shield</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadData}
          activeOpacity={0.7}
        >
          <Text style={styles.refreshButtonText}>🔄 Sync</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner / Explainer */}
        <LinearGradient
          colors={['#1E1E2F', '#141432']}
          style={styles.heroCard}
        >
          <Text style={styles.heroBadge}>⚡ DOOMSCROLL TOLLGATE</Text>
          <Text style={styles.heroTitle}>Pay in LeetCode to Unlock</Text>
          <Text style={styles.heroSubtitle}>
            Set daily allowances for addictive apps. Once your limit is hit, either wait through a cooldown or solve a DSA problem to earn extra screen time!
          </Text>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{activeAppsCount}</Text>
              <Text style={styles.heroStatLabel}>Protected Apps</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{totalTrackedToday}m</Text>
              <Text style={styles.heroStatLabel}>Tracked Today</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Permissions Warning Card if needed */}
        {(!hasUsagePerm || !hasOverlayPerm) && (
          <GlassCard style={styles.permCard} variant="elevated">
            <Text style={styles.permTitle}>⚠️ Android Permissions Needed</Text>
            <Text style={styles.permDesc}>
              To accurately track app screen time and show the LeetCode lock screen when limits are exceeded, please enable:
            </Text>

            <View style={styles.permButtonsRow}>
              {!hasUsagePerm && (
                <TouchableOpacity
                  style={styles.permActionBtn}
                  onPress={AppBlockerService.requestUsagePermission}
                  activeOpacity={0.8}
                >
                  <Text style={styles.permActionText}>Grant Usage Access</Text>
                </TouchableOpacity>
              )}
              {!hasOverlayPerm && (
                <TouchableOpacity
                  style={[styles.permActionBtn, { backgroundColor: `${Colors.accent}20`, borderColor: Colors.accent }]}
                  onPress={AppBlockerService.requestOverlayPermission}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.permActionText, { color: Colors.accent }]}>Allow Draw Over Apps</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        )}

        {/* Real-time Interception Accessibility Card */}
        {!hasAccessibilityPerm && (
          <GlassCard
            style={[
              styles.permCard,
              {
                borderColor: Colors.accent,
                backgroundColor: 'rgba(0, 217, 255, 0.08)',
                marginBottom: Spacing.lg,
              },
            ]}
            variant="elevated"
          >
            <Text style={[styles.permTitle, { color: Colors.accent }]}>⚡ Enable Real-Time App Blocking</Text>
            <Text style={styles.permDesc}>
              To physically intercept and close locked apps (like Instagram) the moment you tap them and show the LeetCode unlock screen, enable the Code to Wake App Blocker service.
            </Text>

            <TouchableOpacity
              style={[
                styles.permActionBtn,
                { backgroundColor: `${Colors.accent}25`, borderColor: Colors.accent },
              ]}
              onPress={AppBlockerService.requestAccessibilityPermission}
              activeOpacity={0.8}
            >
              <Text style={[styles.permActionText, { color: Colors.accentLight }]}>
                Turn ON App Blocker in Accessibility Settings
              </Text>
            </TouchableOpacity>
          </GlassCard>
        )}

        {/* Apps List Header */}
        <View style={styles.listHeaderRow}>
          <Text style={styles.sectionTitle}>Restricted Apps</Text>
          <TouchableOpacity
            onPress={() => setIsAddModalVisible(true)}
            style={styles.addAppBtn}
          >
            <Text style={styles.addAppText}>+ Add Custom App</Text>
          </TouchableOpacity>
        </View>

        {/* Apps Cards */}
        {apps.map((app) => {
          const status = AppBlockerService.getLockStatus(app);
          const percentUsed = Math.min(100, Math.round((app.currentUsageMinutes / app.dailyLimitMinutes) * 100));

          return (
            <GlassCard key={app.id} style={styles.appCard} variant="elevated">
              <View style={styles.appCardTop}>
                <View style={styles.appInfoLeft}>
                  <Text style={styles.appIcon}>{app.icon}</Text>
                  <View>
                    <Text style={styles.appName}>{app.appName}</Text>
                    <Text style={styles.appPackage}>{app.packageName}</Text>
                  </View>
                </View>

                <Switch
                  value={app.isEnabled}
                  onValueChange={() => handleToggleApp(app.id)}
                  trackColor={{ false: '#3A3A6A', true: Colors.primary }}
                  thumbColor={app.isEnabled ? '#FFFFFF' : '#888888'}
                />
              </View>

              {/* Usage Progress Bar */}
              <View style={styles.progressContainer}>
                <View style={styles.progressLabelRow}>
                  <Text style={styles.usageText}>
                    Usage: <Text style={styles.usageHighlight}>{app.currentUsageMinutes}m</Text> / {app.dailyLimitMinutes}m
                  </Text>
                  <Text style={styles.percentText}>{percentUsed}%</Text>
                </View>

                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${percentUsed}%` },
                      percentUsed >= 100 ? styles.progressFillRed : percentUsed >= 75 ? styles.progressFillYellow : null,
                    ]}
                  />
                </View>
              </View>

              {/* Status and Action Buttons */}
              <View style={styles.appFooter}>
                {status.passRemainingMinutes > 0 ? (
                  <View style={styles.passBadge}>
                    <Text style={styles.passBadgeText}>⚡ Pass: {status.passRemainingMinutes}m left</Text>
                  </View>
                ) : status.isLocked ? (
                  <View style={styles.lockedBadge}>
                    <Text style={styles.lockedBadgeText}>
                      🔒 Locked {status.cooldownRemainingMinutes > 0 ? `(${status.cooldownRemainingMinutes}m cooldown)` : ''}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>🟢 Active</Text>
                  </View>
                )}

                <View style={styles.appActionsRow}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => setEditingApp(app)}
                  >
                    <Text style={styles.editBtnText}>⚙️ Settings</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.solveBtn}
                    onPress={() =>
                      navigation.navigate('AppLockChallenge', { appId: app.id })
                    }
                  >
                    <Text style={styles.solveBtnText}>⚡ Solve (+{app.earnedTimeMinutes}m)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </GlassCard>
          );
        })}
      </ScrollView>

      {/* Edit App Modal */}
      {editingApp && (
        <Modal
          visible={!!editingApp}
          transparent
          animationType="fade"
          onRequestClose={() => setEditingApp(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Configure {editingApp.appName}</Text>

              <Text style={styles.modalSubtitle}>Daily Free Quota</Text>
              <View style={styles.modalOptionsRow}>
                {[15, 30, 45, 60].map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => setEditingApp({ ...editingApp, dailyLimitMinutes: mins })}
                    style={[
                      styles.modalOptionChip,
                      editingApp.dailyLimitMinutes === mins && styles.modalOptionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        editingApp.dailyLimitMinutes === mins && styles.modalOptionTextActive,
                      ]}
                    >
                      {mins}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalSubtitle}>Cooldown Duration</Text>
              <View style={styles.modalOptionsRow}>
                {[2, 3, 4, 6].map((hrs) => (
                  <TouchableOpacity
                    key={hrs}
                    onPress={() => setEditingApp({ ...editingApp, cooldownHours: hrs })}
                    style={[
                      styles.modalOptionChip,
                      editingApp.cooldownHours === hrs && styles.modalOptionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        editingApp.cooldownHours === hrs && styles.modalOptionTextActive,
                      ]}
                    >
                      {hrs} hrs
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalSubtitle}>Earned Time per LeetCode Solve</Text>
              <View style={styles.modalOptionsRow}>
                {[15, 20, 30, 45].map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    onPress={() => setEditingApp({ ...editingApp, earnedTimeMinutes: mins })}
                    style={[
                      styles.modalOptionChip,
                      editingApp.earnedTimeMinutes === mins && styles.modalOptionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        editingApp.earnedTimeMinutes === mins && styles.modalOptionTextActive,
                      ]}
                    >
                      +{mins}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalSubtitle}>Default LeetCode Topic</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6, paddingVertical: 4 }}
              >
                {DSA_TOPICS.map((t) => (
                  <TouchableOpacity
                    key={t.slug}
                    onPress={() => setEditingApp({ ...editingApp, dsaTopic: t.slug })}
                    style={[
                      styles.modalOptionChip,
                      editingApp.dsaTopic === t.slug && styles.modalOptionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        editingApp.dsaTopic === t.slug && styles.modalOptionTextActive,
                      ]}
                    >
                      {t.icon} {t.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.modalSubtitle}>Default Difficulty</Text>
              <View style={styles.modalOptionsRow}>
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setEditingApp({ ...editingApp, dsaDifficulty: d })}
                    style={[
                      styles.modalOptionChip,
                      editingApp.dsaDifficulty === d && styles.modalOptionChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalOptionText,
                        editingApp.dsaDifficulty === d && styles.modalOptionTextActive,
                      ]}
                    >
                      {d.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEditingApp(null)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={() => handleSaveAppEdit(editingApp)}
                >
                  <Text style={styles.modalSaveText}>Save Changes</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Add Custom App Modal */}
      {isAddModalVisible && (
        <Modal
          visible={isAddModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsAddModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Custom Protected App</Text>

              <Text style={styles.modalSubtitle}>App Name</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. Threads, TikTok"
                placeholderTextColor={Colors.textMuted}
                value={customAppName}
                onChangeText={setCustomAppName}
              />

              <Text style={styles.modalSubtitle}>Android Package Name</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. com.instagram.barcelona"
                placeholderTextColor={Colors.textMuted}
                value={customPackageName}
                onChangeText={setCustomPackageName}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={styles.modalButtonRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setIsAddModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleAddCustomApp}
                >
                  <Text style={styles.modalSaveText}>Add App</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </Animated.View>
  );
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  backButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
  },
  headerTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
  },
  refreshButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  refreshButtonText: {
    color: Colors.accent,
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  heroCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.3)',
  },
  heroBadge: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  heroTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    marginBottom: Spacing.xs,
  },
  heroSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    lineHeight: 18,
    marginBottom: Spacing.md,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingVertical: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.primaryLight,
  },
  heroStatLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  heroStatDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  permCard: {
    backgroundColor: 'rgba(255, 82, 82, 0.08)',
    borderColor: 'rgba(255, 82, 82, 0.3)',
    marginBottom: Spacing.lg,
  },
  permTitle: {
    color: Colors.error,
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
    marginBottom: 4,
  },
  permDesc: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    lineHeight: 16,
    marginBottom: Spacing.sm,
  },
  permButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  permActionBtn: {
    flex: 1,
    backgroundColor: `${Colors.primary}25`,
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.md,
  },
  permActionText: {
    color: Colors.primaryLight,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
  },
  addAppBtn: {
    paddingVertical: Spacing.xs,
  },
  addAppText: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  appCard: {
    marginBottom: Spacing.md,
  },
  appCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  appInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  appIcon: {
    fontSize: 28,
  },
  appName: {
    color: Colors.textPrimary,
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
  },
  appPackage: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
  },
  progressContainer: {
    marginBottom: Spacing.sm,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  usageText: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
  },
  usageHighlight: {
    color: Colors.textPrimary,
    fontFamily: FontFamily.bold,
  },
  percentText: {
    color: Colors.textMuted,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.tertiary,
    borderRadius: 3,
  },
  progressFillYellow: {
    backgroundColor: Colors.warning,
  },
  progressFillRed: {
    backgroundColor: Colors.error,
  },
  appFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  activeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(0, 228, 117, 0.1)',
  },
  activeBadgeText: {
    color: Colors.tertiary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  lockedBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(255, 82, 82, 0.15)',
  },
  lockedBadgeText: {
    color: Colors.error,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  passBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
  },
  passBadgeText: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  appActionsRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  editBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: BorderRadius.sm,
  },
  editBtnText: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
  },
  solveBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    backgroundColor: `${Colors.primary}25`,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  solveBtnText: {
    color: Colors.primaryLight,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  modalSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  modalOptionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  modalOptionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalOptionChipActive: {
    backgroundColor: `${Colors.primary}20`,
    borderColor: Colors.primary,
  },
  modalOptionText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },
  modalOptionTextActive: {
    color: Colors.primary,
    fontFamily: FontFamily.bold,
  },
  modalInput: {
    backgroundColor: Colors.bgInput,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.sm + 2,
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  modalCancelBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  modalCancelText: {
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
  },
  modalSaveBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
  },
});
