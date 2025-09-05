import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from 'src/screens/HomeScreen';
import SleepScreen from 'src/screens/SleepScreen';
import MeditateScreen from 'src/screens/MeditateScreen';
import BreathingScreen from 'src/screens/BreathingScreen';
import MusicScreen from 'src/screens/MusicScreen';
import ProfileScreen from 'src/screens/ProfileScreen';
import { HomeIcon, MoonIcon, LotusIcon, MusicIcon, UserIcon, JournalIcon } from 'src/icons/TabIcons';
import JournalScreen from 'src/screens/JournalScreen';
import { useTokens, useThemeMode } from 'src/theme/ThemeProvider';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const t = useTokens();
  const { mode } = useThemeMode();
  const isLight = mode === 'light';
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: t.color.text,
        tabBarInactiveTintColor: t.color.textDim,
        tabBarStyle: {
          backgroundColor: t.color.surface,
          borderTopColor: isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)',
          borderTopWidth: 1,
        },
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: ({ color, size }) => <HomeIcon color={color} size={size} /> }} />
      <Tab.Screen name="Sleep" component={SleepScreen} options={{ tabBarIcon: ({ color, size }) => <MoonIcon color={color} size={size} /> }} />
      <Tab.Screen name="Breathe" component={BreathingScreen} options={{ tabBarIcon: ({ color, size }) => <LotusIcon color={color} size={size} /> }} />
      <Tab.Screen name="Music" component={MusicScreen} options={{ tabBarIcon: ({ color, size }) => <MusicIcon color={color} size={size} /> }} />
      <Tab.Screen name="Journal" component={JournalScreen} options={{ tabBarIcon: ({ color, size }) => <JournalIcon color={color} size={size} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: ({ color, size }) => <UserIcon color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}
