// ============================================================
// CODE TO WAKE — GlassCard Component
// ============================================================
import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'elevated' | 'accent' | 'danger';
  onPress?: () => void;
}

export function GlassCard({ children, style, variant = 'default' }: GlassCardProps) {
  const variantStyles: Record<string, ViewStyle> = {
    default: {
      backgroundColor: Colors.bgCard,
      borderColor: Colors.border,
    },
    elevated: {
      backgroundColor: Colors.bgElevated,
      borderColor: Colors.borderLight,
      ...Shadows.medium,
    },
    accent: {
      backgroundColor: 'rgba(108, 99, 255, 0.08)',
      borderColor: Colors.borderAccent,
    },
    danger: {
      backgroundColor: 'rgba(255, 82, 82, 0.08)',
      borderColor: 'rgba(255, 82, 82, 0.3)',
    },
  };

  return (
    <View style={[styles.card, variantStyles[variant], style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
});
