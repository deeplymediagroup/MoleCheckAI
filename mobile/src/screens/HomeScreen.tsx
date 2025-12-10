// Home Screen - Dashboard

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card, Button } from '../components';
import { useStore } from '../store';
import { api } from '../services/api.service';
import { COLORS, SPACING, SKIN_FACTS } from '../constants';
import { Lesion, Reminder } from '../types';

export const HomeScreen = ({ navigation }: any) => {
  const { user, currentProfile } = useStore();
  const [lesions, setLesions] = useState<Lesion[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [randomFact, setRandomFact] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
    setRandomFact(SKIN_FACTS[Math.floor(Math.random() * SKIN_FACTS.length)]);
  }, [currentProfile]);

  const loadData = async () => {
    if (!currentProfile) return;

    try {
      const [lesionsData, remindersData] = await Promise.all([
        api.getLesions(currentProfile.id),
        api.getReminders(currentProfile.id),
      ]);

      setLesions(lesionsData);
      setReminders(remindersData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getNextReminder = () => {
    if (reminders.length === 0) return null;
    return reminders.sort(
      (a, b) => new Date(a.nextAt).getTime() - new Date(b.nextAt).getTime()
    )[0];
  };

  const nextReminder = getNextReminder();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        {/* Greeting */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </Text>
          <Text style={styles.subgreeting}>
            Tracking for: {currentProfile?.label || 'Me'}
          </Text>
        </View>

        {/* Primary CTA */}
        <Card style={styles.ctaCard}>
          <Text style={styles.ctaTitle}>Ready for a check?</Text>
          <Text style={styles.ctaSubtitle}>
            Take a photo to track changes over time
          </Text>
          <Button
            title="Start a New Scan"
            onPress={() => navigation.navigate('Scan')}
            variant="primary"
            size="large"
            style={styles.ctaButton}
          />
        </Card>

        {/* Stats */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>{lesions.length}</Text>
            <Text style={styles.statLabel}>
              {lesions.length === 1 ? 'Mole' : 'Moles'} Tracked
            </Text>
          </Card>

          <Card style={styles.statCard}>
            <Text style={styles.statNumber}>
              {lesions.reduce((sum, l) => sum + (l.photos?.length || 0), 0)}
            </Text>
            <Text style={styles.statLabel}>Total Photos</Text>
          </Card>
        </View>

        {/* Next Reminder */}
        {nextReminder && (
          <Card style={styles.reminderCard}>
            <View style={styles.reminderHeader}>
              <Text style={styles.reminderIcon}>📅</Text>
              <View style={styles.reminderContent}>
                <Text style={styles.reminderTitle}>Next Check-up</Text>
                <Text style={styles.reminderText}>{nextReminder.title}</Text>
                <Text style={styles.reminderDate}>
                  {new Date(nextReminder.nextAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Did you know? */}
        <Card style={styles.factCard}>
          <Text style={styles.factTitle}>💡 Did you know?</Text>
          <Text style={styles.factText}>{randomFact}</Text>
        </Card>

        {/* Recent Lesions */}
        {lesions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Tracking</Text>
            {lesions.slice(0, 3).map((lesion) => (
              <TouchableOpacity
                key={lesion.id}
                onPress={() =>
                  navigation.navigate('Scan', {
                    screen: 'LesionDetail',
                    params: { lesionId: lesion.id },
                  })
                }
              >
                <Card style={styles.lesionCard}>
                  <View style={styles.lesionContent}>
                    <Text style={styles.lesionLabel}>{lesion.label}</Text>
                    <Text style={styles.lesionLocation}>
                      {lesion.locationHint || 'No location specified'}
                    </Text>
                    <Text style={styles.lesionPhotos}>
                      {lesion.photos?.length || 0} photo
                      {lesion.photos?.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Text style={styles.lesionArrow}>›</Text>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Upgrade CTA for free users */}
        {user?.subscriptionStatus === 'FREE' && (
          <Card
            style={[
              styles.upgradeCard,
              { backgroundColor: COLORS.primary + '10' },
            ]}
          >
            <Text style={styles.upgradeTitle}>Unlock Full Tracking</Text>
            <Text style={styles.upgradeText}>
              Track unlimited moles, compare photos over time, and export reports
              for your doctor.
            </Text>
            <Button
              title="View Premium Features"
              onPress={() => navigation.navigate('Paywall')}
              variant="primary"
              size="medium"
              style={styles.upgradeButton}
            />
          </Card>
        )}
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
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  subgreeting: {
    fontSize: 16,
    color: COLORS.gray[600],
  },
  ctaCard: {
    backgroundColor: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  ctaSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SPACING.md,
  },
  ctaButton: {
    backgroundColor: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray[600],
    textAlign: 'center',
  },
  reminderCard: {
    backgroundColor: COLORS.accent + '15',
    marginBottom: SPACING.lg,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray[600],
    marginBottom: SPACING.xs,
  },
  reminderText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  reminderDate: {
    fontSize: 14,
    color: COLORS.gray[600],
  },
  factCard: {
    marginBottom: SPACING.lg,
  },
  factTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.sm,
  },
  factText: {
    fontSize: 14,
    color: COLORS.gray[700],
    lineHeight: 20,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  lesionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  lesionContent: {
    flex: 1,
  },
  lesionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  lesionLocation: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginBottom: SPACING.xs,
  },
  lesionPhotos: {
    fontSize: 12,
    color: COLORS.gray[500],
  },
  lesionArrow: {
    fontSize: 24,
    color: COLORS.gray[400],
  },
  upgradeCard: {
    marginBottom: SPACING.lg,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  upgradeText: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  upgradeButton: {},
});
