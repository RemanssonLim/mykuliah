import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/ToastProvider';
import { TaskProvider } from '@/store/TaskProvider';
import { ProfileProvider } from '@/store/ProfileProvider';
import { AnnouncementProvider } from '@/store/AnnouncementProvider';
import { CourseProvider } from '@/store/CourseProvider';
import { ActivityProvider } from '@/store/ActivityProvider';
import { CategoryProvider } from '@/store/CategoryProvider';
import { SettingsProvider, useSettings } from '@/store/SettingsProvider';
import { SubmissionProvider } from '@/store/SubmissionProvider';
import { ScheduleProvider } from '@/store/ScheduleProvider';
import { getColors } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ActivityProvider>
      <ProfileProvider>
        <AnnouncementProvider>
          <CategoryProvider>
            <SubmissionProvider>
              <CourseProvider>
                <ScheduleProvider>
                  <TaskProvider>
                    <ToastProvider>{children}</ToastProvider>
                  </TaskProvider>
                </ScheduleProvider>
              </CourseProvider>
            </SubmissionProvider>
          </CategoryProvider>
        </AnnouncementProvider>
      </ProfileProvider>
    </ActivityProvider>
  );
}

function RootContent() {
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  return (
    <AppProviders>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="daftar" />
        <Stack.Screen
          name="task/new"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="task/[id]/edit"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack>
    </AppProviders>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (loaded || error) {
      void SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <RootContent />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
