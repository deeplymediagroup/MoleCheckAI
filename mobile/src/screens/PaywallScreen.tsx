// Paywall Screen - Upgrade to Premium

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Button } from '../components';
import { useStore } from '../store';
import { api } from '../services/api.service';
import { COLORS, SPACING, PRICING } from '../constants';

export const PaywallScreen = ({ navigation }: any) => {
  const { user, loadUser } = useStore();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>(
    'yearly'
  );
  const [loading, setLoading] = useState(false);

  const features = [
    {
      icon: '🔓',
      title: 'Unlimited Mole Tracking',
      description: 'Track as many moles and skin areas as you need',
    },
    {
      icon: '📊',
      title: 'Side-by-Side Comparisons',
      description: 'Compare photos over time to spot changes',
    },
    {
      icon: '📄',
      title: 'Doctor Reports',
      description: 'Export summaries to share with your dermatologist',
    },
    {
      icon: '👥',
      title: 'Family Tracking',
      description: 'Monitor skin health for your loved ones',
    },
    {
      icon: '🔔',
      title: 'Smart Reminders',
      description: 'Never miss a regular self-check',
    },
    {
      icon: '☁️',
      title: 'Cloud Backup',
      description: 'Your photos are securely stored and synced',
    },
  ];

  const handleUpgrade = async () => {
    setLoading(true);

    try {
      // In production: initiate actual payment flow (Stripe, Apple IAP, Google Play)
      await api.upgradeSubscription(selectedPlan);

      // Reload user to get updated subscription status
      await loadUser();

      Alert.alert(
        'Success!',
        'You are now a Premium member. Enjoy unlimited tracking!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Upgrade Failed', error.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    Alert.alert(
      'Restore Purchases',
      'This will restore your previous purchases (mock)'
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Upgrade to Premium</Text>
          <Text style={styles.subtitle}>
            Unlock full tracking and peace of mind
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {features.map((feature, index) => (
            <View key={index} style={styles.feature}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Pricing Plans */}
        <View style={styles.plans}>
          {/* Yearly Plan */}
          <TouchableOpacity
            onPress={() => setSelectedPlan('yearly')}
            style={[
              styles.planCard,
              selectedPlan === 'yearly' && styles.planCardSelected,
            ]}
          >
            <View style={styles.planHeader}>
              <View style={styles.planRadio}>
                {selectedPlan === 'yearly' && <View style={styles.planRadioInner} />}
              </View>
              <View style={styles.planContent}>
                <View style={styles.planTitleRow}>
                  <Text style={styles.planTitle}>Yearly</Text>
                  <View style={styles.savingsBadge}>
                    <Text style={styles.savingsBadgeText}>
                      {PRICING.yearly.savings}
                    </Text>
                  </View>
                </View>
                <Text style={styles.planPrice}>{PRICING.yearly.label}</Text>
                <Text style={styles.planDetail}>
                  ${(PRICING.yearly.price / 12).toFixed(2)}/month
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Monthly Plan */}
          <TouchableOpacity
            onPress={() => setSelectedPlan('monthly')}
            style={[
              styles.planCard,
              selectedPlan === 'monthly' && styles.planCardSelected,
            ]}
          >
            <View style={styles.planHeader}>
              <View style={styles.planRadio}>
                {selectedPlan === 'monthly' && <View style={styles.planRadioInner} />}
              </View>
              <View style={styles.planContent}>
                <Text style={styles.planTitle}>Monthly</Text>
                <Text style={styles.planPrice}>{PRICING.monthly.label}</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* CTA Button */}
        <Button
          title={`Subscribe - ${
            selectedPlan === 'yearly'
              ? PRICING.yearly.label
              : PRICING.monthly.label
          }`}
          onPress={handleUpgrade}
          loading={loading}
          variant="primary"
          size="large"
          style={styles.subscribeButton}
        />

        {/* Restore Purchases */}
        <TouchableOpacity onPress={handleRestore} style={styles.restoreButton}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Text style={styles.disclaimerText}>
            ⚠️ This is a MOCK payment implementation for prototype purposes.
            {'\n\n'}
            In production, integrate with:
            {'\n'}• Apple In-App Purchase (iOS)
            {'\n'}• Google Play Billing (Android)
            {'\n'}• Stripe for web payments
            {'\n\n'}
            Subscriptions auto-renew unless cancelled. Cancel anytime in your
            account settings.
          </Text>
        </Card>

        {/* Legal Links */}
        <View style={styles.legal}>
          <TouchableOpacity>
            <Text style={styles.legalLink}>Terms of Service</Text>
          </TouchableOpacity>
          <Text style={styles.legalSeparator}>•</Text>
          <TouchableOpacity>
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  header: {
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
  },
  features: {
    marginBottom: SPACING.xl,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  featureIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  featureDescription: {
    fontSize: 14,
    color: COLORS.gray[600],
    lineHeight: 20,
  },
  plans: {
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  planCard: {
    backgroundColor: COLORS.white,
    borderRadius: SPACING.xl,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: COLORS.gray[200],
  },
  planCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginRight: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planRadioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  planContent: {
    flex: 1,
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
  },
  savingsBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  savingsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  planPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 2,
  },
  planDetail: {
    fontSize: 13,
    color: COLORS.gray[600],
  },
  subscribeButton: {
    marginBottom: SPACING.md,
  },
  restoreButton: {
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  restoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  disclaimerCard: {
    backgroundColor: COLORS.info + '10',
    marginBottom: SPACING.lg,
  },
  disclaimerText: {
    fontSize: 11,
    color: COLORS.gray[700],
    lineHeight: 16,
  },
  legal: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  legalLink: {
    fontSize: 12,
    color: COLORS.primary,
  },
  legalSeparator: {
    fontSize: 12,
    color: COLORS.gray[400],
  },
});
