/**
 * PassScreen
 * Displays active digital pass with QR code and countdown timer
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Screen, Button, StatusBadge, Loading, Card } from '../../../components';
import { PassService } from '../../../services';
import { Pass } from '../../../types';
import { getTimeRemaining, formatDate } from '../../../utils/dateUtils';
import { colors, typography, spacing } from '../../../theme';

import { RouteProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../../../navigation/MainTabs';

type PassScreenRouteProp = RouteProp<{ params: { passId?: string } }, 'params'>;
type PassScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Pass'>;

interface PassScreenProps {
  navigation: PassScreenNavigationProp;
  route: PassScreenRouteProp;
}

export function PassScreen({ navigation, route }: PassScreenProps) {
  const [pass, setPass] = useState<Pass | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0,
  });

  /**
   * Load pass data
   */
  const loadPass = async () => {
    try {
      // Get pass from route params or get active pass
      const passId = route?.params?.passId;

      if (passId) {
        // For now, we'll just get the active pass
        // In a real app, you'd load by ID
        const activePass = await PassService.getActivePass();
        setPass(activePass);
      } else {
        const activePass = await PassService.getActivePass();
        setPass(activePass);
      }
    } catch (error) {
      console.error('Error loading pass:', error);
      Alert.alert('Error', 'Failed to load pass');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update countdown timer every second
   */
  useEffect(() => {
    if (!pass) return;

    const updateTimer = () => {
      const remaining = getTimeRemaining(pass.expiresAt);
      setTimeRemaining(remaining);

      // If expired, update pass status
      if (remaining.total <= 0 && pass.status === 'active') {
        handlePassExpired();
      }
    };

    // Initial update
    updateTimer();

    // Update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [pass]);

  /**
   * Handle pass expiration
   */
  const handlePassExpired = async () => {
    if (!pass) return;

    try {
      await PassService.updatePassStatus(pass.id, 'expired');
      setPass({ ...pass, status: 'expired' });

      Alert.alert(
        'Pass Expired',
        'Your digital pass has expired. Please create a new one if needed.',
        [
          {
            text: 'Back to Dashboard',
            onPress: () => navigation?.navigate('Dashboard'),
          },
        ]
      );
    } catch (error) {
      console.error('Error updating pass status:', error);
    }
  };

  /**
   * Handle back to dashboard
   */
  const handleBackToDashboard = () => {
    navigation?.navigate('Dashboard');
  };

  /**
   * Load pass on mount
   */
  useEffect(() => {
    loadPass();
  }, []);

  // Loading state
  if (loading) {
    return (
      <Screen>
        <Loading message="Loading your pass..." fullScreen />
      </Screen>
    );
  }

  // No active pass
  if (!pass) {
    return (
      <Screen>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Active Pass</Text>
          <Text style={styles.emptyText}>
            You don't have an active pass. Create one from your dashboard.
          </Text>
          <Button
            title="Go to Dashboard"
            onPress={handleBackToDashboard}
            style={styles.emptyButton}
          />
        </View>
      </Screen>
    );
  }

  const isExpired = pass.status === 'expired' || timeRemaining.total <= 0;
  const isActive = pass.status === 'active' && timeRemaining.total > 0;

  return (
    <Screen scroll padding="large">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Digital Pass</Text>
          <StatusBadge
            status={isActive ? 'active' : 'expired'}
            label={isActive ? 'Active' : 'Expired'}
            size="medium"
          />
        </View>

        {/* Company Info */}
        <Card style={styles.infoCard}>
          <Text style={styles.companyName}>{pass.companyName}</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created:</Text>
            <Text style={styles.infoValue}>{formatDate(new Date(pass.createdAt))}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expires:</Text>
            <Text style={styles.infoValue}>{formatDate(new Date(pass.expiresAt))}</Text>
          </View>
        </Card>

        {/* QR Code */}
        <View style={styles.qrContainer}>
          <Card style={styles.qrCard}>
            {isActive ? (
              <QRCode
                value={pass.qrCodeData}
                size={300}
                backgroundColor="white"
                color="black"
              />
            ) : (
              <View style={[styles.qrPlaceholder, styles.expiredQR]}>
                <Text style={styles.expiredText}>EXPIRED</Text>
                <Text style={styles.expiredSubtext}>
                  This pass is no longer valid
                </Text>
              </View>
            )}
          </Card>
        </View>

        {/* Countdown Timer */}
        {isActive && (
          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>Time Remaining</Text>
            <View style={styles.timerDisplay}>
              <View style={styles.timerUnit}>
                <Text style={styles.timerNumber}>
                  {String(timeRemaining.hours).padStart(2, '0')}
                </Text>
                <Text style={styles.timerText}>hours</Text>
              </View>
              <Text style={styles.timerColon}>:</Text>
              <View style={styles.timerUnit}>
                <Text style={styles.timerNumber}>
                  {String(timeRemaining.minutes).padStart(2, '0')}
                </Text>
                <Text style={styles.timerText}>minutes</Text>
              </View>
              <Text style={styles.timerColon}>:</Text>
              <View style={styles.timerUnit}>
                <Text style={styles.timerNumber}>
                  {String(timeRemaining.seconds).padStart(2, '0')}
                </Text>
                <Text style={styles.timerText}>seconds</Text>
              </View>
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="Back to Dashboard"
            variant="outline"
            onPress={handleBackToDashboard}
            fullWidth
          />
        </View>

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>How to Use Your Pass</Text>
          <Text style={styles.instructionsText}>
            1. Present this QR code at the venue entrance{'\n'}
            2. Staff will scan your code for verification{'\n'}
            3. This pass is valid for 7 hours from creation{'\n'}
            4. Do not share your pass with others
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },

  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },

  infoCard: {
    marginBottom: spacing.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  companyName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },

  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
  },

  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text,
    fontWeight: typography.fontWeight.medium,
  },

  qrContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },

  qrCard: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white, // QR code needs white background
    borderRadius: spacing.xl,
  },

  qrPlaceholder: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },

  expiredQR: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: spacing.md,
  },

  expiredText: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.error,
    marginBottom: spacing.sm,
  },

  expiredSubtext: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  timerContainer: {
    backgroundColor: colors.surface,
    borderRadius: spacing.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },

  timerLabel: {
    fontSize: typography.fontSize.base,
    color: colors.primary,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
    marginBottom: spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  timerDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  timerUnit: {
    alignItems: 'center',
    minWidth: 80,
  },

  timerNumber: {
    fontSize: typography.fontSize['4xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text, // White text for timer numbers
    fontVariant: ['tabular-nums'],
  },

  timerText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textTransform: 'uppercase',
  },

  timerColon: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    marginHorizontal: spacing.xs,
    marginBottom: 20, // Align with numbers
  },

  actions: {
    marginBottom: spacing.xl,
  },

  instructionsCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },

  instructionsTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },

  instructionsText: {
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.sm,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  emptyTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },

  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },

  emptyButton: {
    minWidth: 200,
  },
});
