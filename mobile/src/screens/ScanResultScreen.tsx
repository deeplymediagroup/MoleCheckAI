// Scan Result Screen - Show AI risk assessment

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { Card, Button } from '../components';
import { COLORS, SPACING, DISCLAIMER } from '../constants';
import { AIResult } from '../types';

export const ScanResultScreen = ({ navigation, route }: any) => {
  const { lesionId, photo, aiResult } = route.params;

  const getRiskColor = (riskLevel: string) => {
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

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'low':
        return '✅';
      case 'monitor':
        return '⚠️';
      case 'see_dermatologist':
        return '🏥';
      default:
        return 'ℹ️';
    }
  };

  const riskColor = getRiskColor(aiResult.riskLevel);
  const riskIcon = getRiskIcon(aiResult.riskLevel);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Photo */}
        <Card style={styles.photoCard}>
          <Image
            source={{ uri: photo.imageUrl }}
            style={styles.photo}
            resizeMode="cover"
          />
        </Card>

        {/* Risk Assessment */}
        <Card style={[styles.riskCard, { backgroundColor: riskColor + '15' }]}>
          <View style={styles.riskHeader}>
            <Text style={styles.riskIcon}>{riskIcon}</Text>
            <View style={styles.riskContent}>
              <Text style={styles.riskLevel}>Risk Assessment</Text>
              <Text style={[styles.riskTitle, { color: riskColor }]}>
                {aiResult.title}
              </Text>
            </View>
          </View>
          <Text style={styles.riskMessage}>{aiResult.message}</Text>

          {/* ABCDE Flags */}
          {aiResult.abcdeFlags && (
            <View style={styles.abcdeContainer}>
              <Text style={styles.abcdeTitle}>ABCDE Analysis:</Text>
              <View style={styles.abcdeGrid}>
                <ABCDEFlag
                  label="Asymmetry"
                  active={aiResult.abcdeFlags.asymmetry}
                />
                <ABCDEFlag label="Border" active={aiResult.abcdeFlags.border} />
                <ABCDEFlag label="Color" active={aiResult.abcdeFlags.color} />
                <ABCDEFlag
                  label="Diameter"
                  active={aiResult.abcdeFlags.diameter}
                />
                <ABCDEFlag
                  label="Evolving"
                  active={aiResult.abcdeFlags.evolving}
                />
              </View>
            </View>
          )}
        </Card>

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>⚠️ Important Disclaimer</Text>
          <Text style={styles.disclaimerText}>{DISCLAIMER.long}</Text>
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="View Photo History"
            onPress={() => navigation.navigate('LesionDetail', { lesionId })}
            variant="primary"
            size="large"
          />

          <Button
            title="Set Reminder"
            onPress={() => {
              navigation.navigate('Calendar');
            }}
            variant="outline"
            size="medium"
          />

          <Button
            title="Done"
            onPress={() => navigation.navigate('Home')}
            variant="ghost"
            size="medium"
          />
        </View>
      </View>
    </ScrollView>
  );
};

// ABCDE Flag component
const ABCDEFlag = ({ label, active }: { label: string; active: boolean }) => (
  <View style={[styles.abcdeFlag, active && styles.abcdeFlagActive]}>
    <Text style={[styles.abcdeFlagText, active && styles.abcdeFlagTextActive]}>
      {active ? '✓' : '—'} {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  photoCard: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  photo: {
    width: '100%',
    height: 300,
  },
  riskCard: {
    marginBottom: SPACING.lg,
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  riskIcon: {
    fontSize: 40,
    marginRight: SPACING.md,
  },
  riskContent: {
    flex: 1,
  },
  riskLevel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray[600],
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
  },
  riskTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  riskMessage: {
    fontSize: 16,
    color: COLORS.gray[700],
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  abcdeContainer: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[200],
  },
  abcdeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gray[700],
    marginBottom: SPACING.sm,
  },
  abcdeGrid: {
    gap: SPACING.sm,
  },
  abcdeFlag: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: SPACING.sm,
    backgroundColor: COLORS.gray[100],
  },
  abcdeFlagActive: {
    backgroundColor: COLORS.warning + '20',
  },
  abcdeFlagText: {
    fontSize: 14,
    color: COLORS.gray[600],
  },
  abcdeFlagTextActive: {
    color: COLORS.gray[800],
    fontWeight: '600',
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
  actions: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
});
