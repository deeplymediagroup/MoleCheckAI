// Navigation setup

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useStore } from '../store';
import { COLORS } from '../constants';

// Import screens
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ScanEntryScreen } from '../screens/ScanEntryScreen';
import { CameraScreen } from '../screens/CameraScreen';
import { ScanResultScreen } from '../screens/ScanResultScreen';
import { LesionDetailScreen } from '../screens/LesionDetailScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { PaywallScreen } from '../screens/PaywallScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab icons (using emoji for simplicity - replace with icons in production)
const TabIcon = ({ label, focused }: { label: string; focused: boolean }) => {
  const icons: any = {
    Home: '🏠',
    Scan: '📷',
    Calendar: '📅',
    More: '⚙️',
  };

  return (
    <span style={{ fontSize: 24, opacity: focused ? 1 : 0.6 }}>
      {icons[label] || '•'}
    </span>
  );
};

// Main Tab Navigator
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray[500],
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.gray[200],
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
        headerStyle: {
          backgroundColor: COLORS.white,
        },
        headerTintColor: COLORS.primary,
        headerTitleStyle: {
          fontWeight: '700',
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="Scan"
        component={ScanStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: 'Reminders' }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ title: 'More' }}
      />
    </Tab.Navigator>
  );
}

// Scan Stack Navigator
function ScanStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ScanEntry"
        component={ScanEntryScreen}
        options={{ title: 'Scan' }}
      />
      <Stack.Screen
        name="Camera"
        component={CameraScreen}
        options={{ title: 'Take Photo', headerShown: false }}
      />
      <Stack.Screen
        name="ScanResult"
        component={ScanResultScreen}
        options={{ title: 'Result' }}
      />
      <Stack.Screen
        name="LesionDetail"
        component={LesionDetailScreen}
        options={{ title: 'Details' }}
      />
    </Stack.Navigator>
  );
}

// Auth Stack Navigator
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// Root Navigator
export function RootNavigator() {
  const isAuthenticated = useStore((state) => state.isAuthenticated);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="Paywall"
              component={PaywallScreen}
              options={{
                presentation: 'modal',
                headerShown: true,
                title: 'Upgrade to Premium',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
