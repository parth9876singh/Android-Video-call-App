import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { VybeColors, VybeShadows } from '@/constants/vybe-theme';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  online?: boolean;
  showRing?: boolean;
  style?: ViewStyle;
}

export function Avatar({
  uri,
  name,
  size = 52,
  online = false,
  showRing = true,
  style,
}: AvatarProps) {
  const indicatorSize = Math.max(12, Math.round(size * 0.24));
  const innerSize = showRing ? size - 4 : size;
  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2 },
        showRing && styles.ring,
        style,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
          }}
          contentFit="cover"
          transition={200}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
            },
          ]}
        >
          {initials ? (
            <Text style={[styles.initials, { fontSize: Math.round(size * 0.34) }]}>
              {initials}
            </Text>
          ) : (
            <Ionicons
              name="person"
              size={Math.round(size * 0.45)}
              color={VybeColors.primary}
            />
          )}
        </View>
      )}
      {online && (
        <View
          style={[
            styles.onlineDot,
            {
              width: indicatorSize,
              height: indicatorSize,
              borderRadius: indicatorSize / 2,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: VybeColors.bgSecondary,
    ...VybeShadows.neumorphic,
  },
  ring: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  fallback: {
    backgroundColor: VybeColors.bgLavenderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '700',
    color: VybeColors.primary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: VybeColors.online,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
});
