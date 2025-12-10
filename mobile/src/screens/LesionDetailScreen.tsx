// Lesion Detail Screen - View photo timeline

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Card, Button } from '../components';
import { api } from '../services/api.service';
import { COLORS, SPACING } from '../constants';
import { Lesion, LesionPhoto } from '../types';

export const LesionDetailScreen = ({ navigation, route }: any) => {
  const { lesionId } = route.params;
  const [lesion, setLesion] = useState<Lesion | null>(null);
  const [photos, setPhotos] = useState<LesionPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLesion();
  }, [lesionId]);

  const loadLesion = async () => {
    try {
      const [lesionData, photosData] = await Promise.all([
        api.getLesion(lesionId),
        api.getPhotos(lesionId),
      ]);

      setLesion(lesionData);
      setPhotos(photosData);
    } catch (error) {
      console.error('Failed to load lesion:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLesion();
    setRefreshing(false);
  };

  const getRiskColor = (riskLevel?: string) => {
    if (!riskLevel) return COLORS.gray[400];

    switch (riskLevel.toLowerCase()) {
      case 'low':
        return COLORS.risk.low;
      case 'monitor':
        return COLORS.risk.monitor;
      case 'see_dermatologist':
        return COLORS.risk.high;
      default:
        return COLORS.gray[500];
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!lesion) {
    return (
      <View style={styles.container}>
        <Text>Lesion not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        {/* Lesion Info */}
        <Card style={styles.infoCard}>
          <Text style={styles.label}>{lesion.label}</Text>
          {lesion.locationHint && (
            <Text style={styles.location}>📍 {lesion.locationHint}</Text>
          )}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{photos.length}</Text>
              <Text style={styles.statLabel}>Photos</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>
                {new Date(lesion.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })}
              </Text>
              <Text style={styles.statLabel}>First tracked</Text>
            </View>
          </View>
        </Card>

        {/* Add Photo Button */}
        <Button
          title="Add New Photo"
          onPress={() => navigation.navigate('Camera', { lesionId })}
          variant="primary"
          size="large"
          style={styles.addButton}
        />

        {/* Photo Timeline */}
        <View style={styles.timeline}>
          <Text style={styles.timelineTitle}>Photo Timeline</Text>

          {photos.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>No photos yet</Text>
              <Text style={styles.emptySubtext}>
                Take your first photo to start tracking
              </Text>
            </Card>
          ) : (
            photos.map((photo, index) => (
              <TouchableOpacity key={photo.id}>
                <Card style={styles.photoCard}>
                  <Image
                    source={{ uri: photo.imageUrl }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                  />
                  <View style={styles.photoContent}>
                    <Text style={styles.photoDate}>
                      {new Date(photo.takenAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </Text>
                    {photo.aiSummaryTitle && (
                      <View
                        style={[
                          styles.riskBadge,
                          {
                            backgroundColor:
                              getRiskColor(photo.aiRiskLevel) + '20',
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.riskBadgeText,
                            { color: getRiskColor(photo.aiRiskLevel) },
                          ]}
                        >
                          {photo.aiSummaryTitle}
                        </Text>
                      </View>
                    )}
                    {photo.note && (
                      <Text style={styles.photoNote}>{photo.note}</Text>
                    )}
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Compare Photos (Premium feature hint) */}
        {photos.length >= 2 && (
          <Card style={styles.compareCard}>
            <Text style={styles.compareTitle}>Compare Photos</Text>
            <Text style={styles.compareText}>
              View side-by-side comparisons to spot changes over time
            </Text>
            <Button
              title="Compare Mode"
              onPress={() => {
                // Implement comparison view
              }}
              variant="outline"
              size="medium"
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
  infoCard: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  location: {
    fontSize: 16,
    color: COLORS.gray[600],
    marginBottom: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.xl,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray[600],
  },
  addButton: {
    marginBottom: SPACING.lg,
  },
  timeline: {
    marginBottom: SPACING.xl,
  },
  timelineTitle: {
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
  },
  photoCard: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: SPACING.md,
    marginRight: SPACING.md,
  },
  photoContent: {
    flex: 1,
    justifyContent: 'center',
  },
  photoDate: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  riskBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  photoNote: {
    fontSize: 14,
    color: COLORS.gray[600],
  },
  compareCard: {
    backgroundColor: COLORS.primary + '10',
    marginBottom: SPACING.lg,
  },
  compareTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: SPACING.xs,
  },
  compareText: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginBottom: SPACING.md,
  },
});
