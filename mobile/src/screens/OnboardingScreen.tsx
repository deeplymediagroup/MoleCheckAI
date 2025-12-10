// Onboarding Screen

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Button } from '../components';
import { COLORS, SPACING, ONBOARDING_SCREENS } from '../constants';

const { width } = Dimensions.get('window');

export const OnboardingScreen = ({ navigation }: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SCREENS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.navigate('Register');
    }
  };

  const handleSkip = () => {
    navigation.navigate('Login');
  };

  const screen = ONBOARDING_SCREENS[currentIndex];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Image placeholder */}
        <View style={styles.imageContainer}>
          <Text style={styles.emoji}>{screen.image}</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{screen.title}</Text>

        {/* Description */}
        <Text style={styles.description}>{screen.description}</Text>

        {/* Page indicators */}
        <View style={styles.indicators}>
          {ONBOARDING_SCREENS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                index === currentIndex && styles.indicatorActive,
              ]}
            />
          ))}
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title={
            currentIndex === ONBOARDING_SCREENS.length - 1
              ? 'Get Started'
              : 'Next'
          }
          onPress={handleNext}
          variant="primary"
          size="large"
          style={styles.button}
        />

        <Button
          title={currentIndex === 0 ? 'Already have an account?' : 'Skip'}
          onPress={handleSkip}
          variant="ghost"
          size="medium"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING['2xl'],
  },
  imageContainer: {
    width: width * 0.6,
    height: width * 0.6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  emoji: {
    fontSize: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  description: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  indicators: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gray[300],
  },
  indicatorActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  actions: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  button: {
    width: '100%',
  },
});
