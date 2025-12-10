// Calendar Screen - Reminders

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Card, Button } from '../components';
import { useStore } from '../store';
import { api } from '../services/api.service';
import { COLORS, SPACING, REMINDER_PRESETS } from '../constants';
import { Reminder } from '../types';

export const CalendarScreen = () => {
  const { currentProfile } = useStore();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReminders();
  }, [currentProfile]);

  const loadReminders = async () => {
    if (!currentProfile) return;

    try {
      const data = await api.getReminders(currentProfile.id);
      setReminders(data);
    } catch (error) {
      console.error('Failed to load reminders:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  const handleCreateReminder = () => {
    Alert.alert(
      'Create Reminder',
      'Choose reminder frequency',
      REMINDER_PRESETS.map((preset) => ({
        text: preset.label,
        onPress: () => createReminder(preset.frequency, preset.label),
      })).concat([{ text: 'Cancel', style: 'cancel' }])
    );
  };

  const createReminder = async (frequency: string, title: string) => {
    if (!currentProfile) return;

    try {
      // Calculate next reminder date (1 month from now for MONTHLY, 3 months for QUARTERLY)
      const nextAt = new Date();
      if (frequency === 'MONTHLY') {
        nextAt.setMonth(nextAt.getMonth() + 1);
      } else if (frequency === 'QUARTERLY') {
        nextAt.setMonth(nextAt.getMonth() + 3);
      }

      await api.createReminder({
        profileId: currentProfile.id,
        title,
        frequency,
        nextAt: nextAt.toISOString(),
      });

      await loadReminders();
      Alert.alert('Success', 'Reminder created successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create reminder');
    }
  };

  const handleDeleteReminder = (id: string) => {
    Alert.alert('Delete Reminder', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteReminder(id);
            await loadReminders();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete reminder');
          }
        },
      },
    ]);
  };

  const getUpcomingReminders = () => {
    return reminders
      .filter((r) => new Date(r.nextAt) >= new Date())
      .sort((a, b) => new Date(a.nextAt).getTime() - new Date(b.nextAt).getTime());
  };

  const getPastReminders = () => {
    return reminders
      .filter((r) => new Date(r.nextAt) < new Date())
      .sort((a, b) => new Date(b.nextAt).getTime() - new Date(a.nextAt).getTime());
  };

  const upcomingReminders = getUpcomingReminders();
  const pastReminders = getPastReminders();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Reminders</Text>
          <Text style={styles.subtitle}>
            Stay on track with regular skin checks
          </Text>
        </View>

        {/* Add Reminder Button */}
        <Button
          title="+ Add Reminder"
          onPress={handleCreateReminder}
          variant="primary"
          size="large"
          style={styles.addButton}
        />

        {/* Upcoming Reminders */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming</Text>

          {upcomingReminders.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No upcoming reminders</Text>
              <Text style={styles.emptySubtext}>
                Create a reminder to stay on top of your skin health
              </Text>
            </Card>
          ) : (
            upcomingReminders.map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onDelete={handleDeleteReminder}
              />
            ))
          )}
        </View>

        {/* Past Reminders */}
        {pastReminders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Past</Text>
            {pastReminders.slice(0, 5).map((reminder) => (
              <ReminderCard
                key={reminder.id}
                reminder={reminder}
                onDelete={handleDeleteReminder}
                isPast
              />
            ))}
          </View>
        )}

        {/* Info Card */}
        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 Why set reminders?</Text>
          <Text style={styles.infoText}>
            Regular self-examinations help you notice changes early. Most
            dermatologists recommend checking your skin monthly.
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
};

// Reminder Card Component
const ReminderCard = ({
  reminder,
  onDelete,
  isPast = false,
}: {
  reminder: Reminder;
  onDelete: (id: string) => void;
  isPast?: boolean;
}) => {
  const date = new Date(reminder.nextAt);
  const isToday =
    date.toDateString() === new Date().toDateString();
  const isUpcoming = date > new Date();

  return (
    <Card style={[styles.reminderCard, isPast && styles.reminderCardPast]}>
      <View style={styles.reminderContent}>
        <View style={styles.reminderHeader}>
          <Text style={styles.reminderIcon}>
            {isToday ? '🔔' : isUpcoming ? '📅' : '✓'}
          </Text>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderTitle}>{reminder.title}</Text>
            <Text style={styles.reminderDate}>
              {date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
            <Text style={styles.reminderFrequency}>
              {reminder.frequency.toLowerCase()}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => onDelete(reminder.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteIcon}>🗑️</Text>
      </TouchableOpacity>
    </Card>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
  },
  addButton: {
    marginBottom: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.gray[600],
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.gray[500],
    textAlign: 'center',
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  reminderCardPast: {
    opacity: 0.6,
  },
  reminderContent: {
    flex: 1,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  reminderDate: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginBottom: 2,
  },
  reminderFrequency: {
    fontSize: 12,
    color: COLORS.gray[500],
    textTransform: 'capitalize',
  },
  deleteButton: {
    padding: SPACING.sm,
  },
  deleteIcon: {
    fontSize: 20,
  },
  infoCard: {
    backgroundColor: COLORS.info + '10',
    marginBottom: SPACING.lg,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.gray[700],
    lineHeight: 20,
  },
});
