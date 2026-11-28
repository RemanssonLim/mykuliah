import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useProfileStore } from '@/store/ProfileProvider';
import { colors, fonts } from '@/theme';

export default function TabsLayout() {
  const { profile } = useProfileStore();
  const role = profile.role ?? 'mahasiswa';
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedLight,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: 7,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.medium,
          fontSize: 10.5,
        },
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
