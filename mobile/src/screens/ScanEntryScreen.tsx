// Scan Entry Screen - Choose what to scan

import React, { useState, useEffect } from 'react';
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
import { COLORS, SPACING, FREE_TIER } from '../constants';
import { Lesion } from '../types';

export const ScanEntryScreen = ({ navigation }: any) => {
  const { user, currentProfile } = useStore();
  const [lesions, setLesions] = useState<Lesion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLesions();
  }, [currentProfile]);

  const loadLesions = async () => {
    if (!currentProfile) return;

    try {
      const data = await api.getLesions(currentProfile.id);
      setLesions(data);
    } catch (error) {
      console.error('Failed to load lesions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSingleMole = async () => {
    if (!currentProfile) return;

    // Check if user has reached free tier limit
    if (user?.subscriptionStatus === 'FREE' && lesions.length >= FREE_TIER.maxLesions) {
      // Show paywall
      navigation.navigate('Paywall');
      return;
    }

    // Check if user already has a lesion, go to camera for that lesion
    if (lesions.length > 0) {
      navigation.navigate('Camera', { lesionId: lesions[0].id });
      return;
    }

    // Create new lesion first
    try {
      const lesion = await api.createLesion({
        profileId: currentProfile.id,
        label: 'My tracked mole',
        isSingleMole: true,
      });

      navigation.navigate('Camera', { lesionId: lesion.id });
    } catch (error: any) {
      if (error.message.includes('PREMIUM_REQUIRED')) {
        navigation.navigate('Paywall');
      } else {
        Alert.alert('Error', error.message || 'Failed to create tracking');
      }
    }
  };

  const handleTrackMultiple = () => {
    if (user?.subscriptionStatus !== 'PREMIUM') {
      navigation.navigate('Paywall');
      return;
    }

    // Go to create new lesion flow
    Alert.alert('Create New Mole', 'Enter details for the mole you want to track', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Continue',
        onPress: () => {
          // In a real app, show a form to create lesion
          // For now, just create with default values
          handleCreateLesion();
        },
      },
    ]);
  };

  const handleCreateLesion = async () => {
    if (!currentProfile) return;

    try {
      const lesion = await api.createLesion({
        profileId: currentProfile.id,
        label: `Mole ${lesions.length + 1}`,
        isSingleMole: false,
      });

      navigation.navigate('Camera', { lesionId: lesion.id });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create mole tracking');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Choose Tracking Method</Text>
        <Text style={styles.subtitle}>Select how you want to scan</Text>

        {/* Single Mole Tracking (Free) */}
        <TouchableOpacity onPress={handleTrackSingleMole}>
          <Card style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionIcon}>📍</Text>
              <View style={styles.optionContent}>
                <View style={styles.optionTitleRow}>
                  <Text style={styles.optionTitle}>Track a Single Mole</Text>
                  <View style={styles.freeBadge}>
                    <Text style={styles.freeBadgeText}>FREE</Text>
                  </View>
                </View>
                <Text style={styles.optionDescription}>
                  Monitor one specific mole over time. Perfect for keeping an eye
                  on a particular spot.
                </Text>
                {lesions.length > 0 && (
                  <Text style={styles.optionNote}>
                    Currently tracking: {lesions[0]?.label}
                  </Text>
                )}
              </View>
            </View>
          </Card>
        </TouchableOpacity>

        {/* Multiple Moles / Body Areas (Premium) */}
        <TouchableOpacity onPress={handleTrackMultiple}>
          <Card style={styles.optionCard}>
            <View style={styles.optionHeader}>
              <Text style={styles.optionIcon}>🗺️</Text>
              <View style={styles.optionContent}>
                <View style={styles.optionTitleRow}>
                  <Text style={styles.optionTitle}>Track Multiple Moles</Text>
                  {user?.subscriptionStatus !== 'PREMIUM' && (
                    <View style={styles.premiumBadge}>
                      <Text style={styles.premiumBadgeText}>PREMIUM</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.optionDescription}>
                  Track unlimited moles and body areas. Compare photos side-by-side
                  over time.
                </Text>
              </View>
            </View>
            {user?.subscriptionStatus !== 'PREMIUM' && (
              <View style={styles.lockOverlay}>
                <Text style={styles.lockIcon}>🔒</Text>
              </View>
            )}
          </Card>
        </TouchableOpacity>

        {/* Existing Lesions */}
        {lesions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Tracked Moles</Text>
            {lesions.map((lesion) => (
              <TouchableOpacity
                key={lesion.id}
                onPress={() => navigation.navigate('LesionDetail', { lesionId: lesion.id })}
              >
                <Card style={styles.lesionCard}>
                  <View style={styles.lesionContent}>
                    <Text style={styles.lesionLabel}>{lesion.label}</Text>
                    <Text style={styles.lesionLocation}>
                      {lesion.locationHint || 'No location'}
                    </Text>
                    <Text style={styles.lesionPhotos}>
                      {lesion.photos?.length || 0} photo
                      {lesion.photos?.length !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Button
                    title="Add Photo"
                    onPress={() => navigation.navigate('Camera', { lesionId: lesion.id })}
                    variant="outline"
                    size="small"
                  />
                </Card>
              </TouchableOpacity>
            ))}
          </View>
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginBottom: SPACING.lg,
  },
  optionCard: {
    marginBottom: SPACING.md,
    position: 'relative',
  },
  optionHeader: {
    flexDirection: 'row',
  },
  optionIcon: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  optionContent: {
    flex: 1,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    gap: SPACING.sm,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.black,
  },
  freeBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  premiumBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  optionDescription: {
    fontSize: 14,
    color: COLORS.gray[600],
    lineHeight: 20,
  },
  optionNote: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: SPACING.xs,
    fontWeight: '600',
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.white,
    opacity: 0.7,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SPACING.xl,
  },
  lockIcon: {
    fontSize: 32,
  },
  section: {
    marginTop: SPACING.xl,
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
});
