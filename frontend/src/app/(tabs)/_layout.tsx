import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

function GlassTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();

  const icons: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
    index: { active: 'home', inactive: 'home-outline', label: 'Home' },
    calls: { active: 'videocam', inactive: 'videocam-outline', label: 'Calls' },
    profile: { active: 'person', inactive: 'person-outline', label: 'Profile' },
  };

  return (
    <View
      style={[
        styles.tabBarWrapper,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const config = icons[route.name] ?? {
            active: 'ellipse',
            inactive: 'ellipse-outline',
            label: route.name,
          };

          const onPress = () => {
            if (navigation?.emit) {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            } else if (!isFocused) {
              const targetPath =
                route.name === 'index' ? '/(tabs)' : `/(tabs)/${route.name}`;
              router.navigate(targetPath as any);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={descriptors[route.key]?.options?.title ?? config.label}
              style={({ pressed }) => [
                styles.tabItem,
                isFocused && styles.tabItemActive,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Ionicons
                name={isFocused ? config.active : config.inactive}
                size={22}
                color={isFocused ? VybeColors.primary : VybeColors.textSecondary}
              />
              <Text
                style={[
                  styles.tabLabel,
                  isFocused && styles.tabLabelActive,
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="calls" options={{ title: 'Calls' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: VybeColors.glassSurfaceStrong,
    borderRadius: VybeRadii.xl,
    borderWidth: 1.5,
    borderColor: VybeColors.glassBorder,
    paddingVertical: 8,
    paddingHorizontal: 10,
    justifyContent: 'space-around',
    alignItems: 'center',
    ...VybeShadows.glass,
    ...Platform.select({
      android: { elevation: 10 },
    }),
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: VybeRadii.lg,
    gap: 6,
  },
  tabItemActive: {
    backgroundColor: 'rgba(118, 87, 246, 0.12)',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: VybeColors.textSecondary,
  },
  tabLabelActive: {
    color: VybeColors.primary,
    fontWeight: '700',
  },
});
