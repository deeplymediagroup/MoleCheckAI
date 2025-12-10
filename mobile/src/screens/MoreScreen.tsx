// More Screen - Settings and Profile

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card } from '../components';
import { useStore } from '../store';
import { COLORS, SPACING } from '../constants';

export const MoreScreen = ({ navigation }: any) => {
  const { user, logout } = useStore();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleUpgrade = () => {
    navigation.navigate('Paywall');
  };

  const menuItems = [
    {
      section: 'Account',
      items: [
        {
          icon: '👤',
          title: 'Profile',
          subtitle: user?.email || '',
          onPress: () => {},
        },
        {
          icon: user?.subscriptionStatus === 'PREMIUM' ? '⭐' : '🔒',
          title: 'Subscription',
          subtitle:
            user?.subscriptionStatus === 'PREMIUM'
              ? 'Premium Active'
              : 'Free Plan',
          onPress: handleUpgrade,
        },
      ],
    },
    {
      section: 'Information',
      items: [
        {
          icon: '📚',
          title: 'Educational Resources',
          subtitle: 'Learn about skin health',
          onPress: () => {},
        },
        {
          icon: '❓',
          title: 'FAQ',
          subtitle: 'Common questions',
          onPress: () => {},
        },
        {
          icon: '🔒',
          title: 'Privacy Policy',
          subtitle: 'How we protect your data',
          onPress: () => {},
        },
        {
          icon: '📄',
          title: 'Terms of Service',
          subtitle: 'Usage terms',
          onPress: () => {},
        },
      ],
    },
    {
      section: 'Support',
      items: [
        {
          icon: '💬',
          title: 'Contact Support',
          subtitle: 'Get help',
          onPress: () => {},
        },
        {
          icon: '⭐',
          title: 'Rate the App',
          subtitle: 'Share your feedback',
          onPress: () => {},
        },
      ],
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {user?.name || user?.email?.split('@')[0] || 'User'}
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  user?.subscriptionStatus === 'PREMIUM'
                    ? COLORS.primary
                    : COLORS.gray[300],
              },
            ]}
          >
            <Text style={styles.badgeText}>
              {user?.subscriptionStatus === 'PREMIUM' ? 'Premium' : 'Free'}
            </Text>
          </View>
        </View>

        {/* Upgrade CTA for free users */}
        {user?.subscriptionStatus !== 'PREMIUM' && (
          <TouchableOpacity onPress={handleUpgrade}>
            <Card
              style={[
                styles.upgradeCard,
                { backgroundColor: COLORS.primary + '15' },
              ]}
            >
              <Text style={styles.upgradeIcon}>⭐</Text>
              <View style={styles.upgradeContent}>
                <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
                <Text style={styles.upgradeText}>
                  Unlimited tracking • Doctor reports • Priority support
                </Text>
              </View>
              <Text style={styles.upgradeArrow}>›</Text>
            </Card>
          </TouchableOpacity>
        )}

        {/* Menu Sections */}
        {menuItems.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.section}</Text>
            <Card style={styles.menuCard}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  onPress={item.onPress}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 && styles.menuItemBorder,
                  ]}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                  </View>
                  <Text style={styles.menuArrow}>›</Text>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>⚠️ Medical Disclaimer</Text>
          <Text style={styles.disclaimerText}>
            MoleCheck AI is not a medical device and does not provide diagnosis.
            Always consult a healthcare professional for medical advice.
          </Text>
        </Card>

        {/* Logout Button */}
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.version}>Version 1.0.0</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.black,
  },
  badge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: SPACING.md,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  upgradeIcon: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  upgradeContent: {
    flex: 1,
  },
  upgradeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  upgradeText: {
    fontSize: 13,
    color: COLORS.gray[700],
  },
  upgradeArrow: {
    fontSize: 24,
    color: COLORS.primary,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gray[600],
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuCard: {
    padding: 0,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  menuIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: COLORS.gray[600],
  },
  menuArrow: {
    fontSize: 20,
    color: COLORS.gray[400],
  },
  disclaimerCard: {
    backgroundColor: COLORS.warning + '15',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
    marginBottom: SPACING.lg,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gray[800],
    marginBottom: SPACING.sm,
  },
  disclaimerText: {
    fontSize: 12,
    color: COLORS.gray[700],
    lineHeight: 18,
  },
  logoutButton: {
    padding: SPACING.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.error,
  },
  version: {
    fontSize: 12,
    color: COLORS.gray[500],
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
});
