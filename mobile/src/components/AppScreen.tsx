import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, type ReactNode } from 'react';
import { Animated, ScrollView, StyleSheet, View, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useSettings } from '@/store/SettingsProvider';
import { spacing } from '@/theme';

interface AppScreenProps {
  children: ReactNode;
  header?: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: Edge[];
  backgroundColor?: string;
  bottomPadding?: number;
}

export function AppScreen({
  children,
  header,
  scroll = true,
  contentStyle,
  edges = ['top', 'bottom'],
  backgroundColor,
  bottomPadding = 120,
}: AppScreenProps) {
  const { settings } = useSettings();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const opacityRef = useRef(new Animated.Value(0));
  const translateYRef = useRef(new Animated.Value(8));

  useFocusEffect(useCallback(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (settings.reduceMotion) {
      opacityRef.current.setValue(1);
      translateYRef.current.setValue(0);
    } else {
      opacityRef.current.setValue(0);
      translateYRef.current.setValue(8);
      Animated.parallel([
        Animated.timing(opacityRef.current, { toValue: 1, duration: 220, useNativeDriver: false }),
        Animated.timing(translateYRef.current, { toValue: 0, duration: 260, useNativeDriver: false }),
      ]).start();
    }
    return () => {
      opacityRef.current.setValue(0);
      translateYRef.current.setValue(8);
    };
  }, [opacityRef, translateYRef, settings.reduceMotion]));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor }]} edges={edges}>
      <StatusBar style="dark" />
      {header}
      <Animated.View style={[styles.flex, { opacity: opacityRef.current, transform: [{ translateY: translateYRef.current }] }]}>
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              { paddingBottom: bottomPadding },
              contentStyle,
            ]}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={styles.flex}>{children}</View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
});
