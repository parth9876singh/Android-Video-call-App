import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { VybeColors } from '@/constants/vybe-theme';

interface AmbientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function AmbientBackground({ children, style }: AmbientBackgroundProps) {
  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={[VybeColors.bgMain, VybeColors.bgSecondary, '#EAF2FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Soft ambient pastel orbs for light glassmorphism depth */}
      <View style={[styles.orb, styles.orbTopRight]} pointerEvents="none" />
      <View style={[styles.orb, styles.orbBottomLeft]} pointerEvents="none" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: VybeColors.bgMain,
  },
  orb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  orbTopRight: {
    width: 260,
    height: 260,
    top: -60,
    right: -70,
    backgroundColor: 'rgba(118, 87, 246, 0.10)',
  },
  orbBottomLeft: {
    width: 240,
    height: 240,
    bottom: 60,
    left: -80,
    backgroundColor: 'rgba(120, 183, 255, 0.14)',
  },
});
