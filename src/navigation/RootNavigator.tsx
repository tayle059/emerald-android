import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from 'src/screens/OnboardingScreen';
import OnboardingGoalsScreen from 'src/screens/OnboardingGoalsScreen';
import OnboardingNotificationsScreen from 'src/screens/OnboardingNotificationsScreen';
import OnboardingAccountScreen from 'src/screens/OnboardingAccountScreen';
import PaywallScreen from 'src/screens/PaywallScreen';
import MainTabs from './MainTabs';
import FullPlayerScreen from 'src/screens/FullPlayerScreen';
import useReducedMotion from 'src/hooks/useReducedMotion';
import { isCompleted as onboardingIsCompleted } from 'src/storage/OnboardingStore';
import DownloadsScreen from 'src/screens/DownloadsScreen';

export type RootStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingGoals: undefined;
  OnboardingNotifications: undefined;
  OnboardingAccount: undefined;
  Paywall: undefined;
  MainTabs: undefined;
  FullPlayer: undefined;
  Downloads: undefined;
  JournalLibrary: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const reduced = useReducedMotion();
  const [ready, setReady] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      const c = await onboardingIsCompleted();
      if (mounted) { setCompleted(c); setReady(true); }
    })();
    return () => { mounted = false; };
  }, []);

  if (!ready) return null;

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: reduced ? 'none' : 'fade' }}
      initialRouteName={completed ? 'MainTabs' : 'OnboardingWelcome'}
    >
      <Stack.Screen name="OnboardingWelcome" component={OnboardingScreen} />
      <Stack.Screen name="OnboardingGoals" component={OnboardingGoalsScreen} />
      <Stack.Screen name="OnboardingNotifications" component={OnboardingNotificationsScreen} />
      <Stack.Screen name="OnboardingAccount" component={OnboardingAccountScreen} />
      <Stack.Screen name="Paywall" component={PaywallScreen} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Downloads" component={DownloadsScreen} options={{ headerShown: true, title: 'Downloads' }} />
      <Stack.Screen name="JournalLibrary" component={require('src/screens/JournalLibraryScreen').default} options={{ headerShown: true, title: 'Journal Library' }} />
      <Stack.Screen name="FullPlayer" component={FullPlayerScreen} options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack.Navigator>
  );
}
