import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProfileStore } from '@/store/ProfileProvider';
import { useSettings } from '@/store/SettingsProvider';
import { fonts, getColors } from '@/theme';

export default function TabsLayout() {
  const { profile } = useProfileStore();
  const { settings } = useSettings();
  const role = profile.role ?? 'mahasiswa';
  const c = getColors(settings.readingMode);
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: settings.reduceMotion ? 'none' : 'fade',
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.mutedLight,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.border,
          borderTopWidth: 1,
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom + 8, 42),
          minHeight: Math.max(insets.bottom + 56, 90),
        },
        tabBarContainerStyle: {
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 10.5,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: role === 'admin' ? 'Data' : role === 'dosen' ? 'Pengajar' : 'Tugas',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={role === 'admin' ? (focused ? 'settings' : 'settings-outline') : focused ? 'checkbox' : 'checkbox-outline'}
              size={22}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: role === 'admin' ? 'Kelas' : 'Mata Kuliah',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'book' : 'book-outline'} size={22} color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
