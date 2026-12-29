import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
  intensity?: 'regular' | 'strong';
  radius?: keyof typeof VybeRadii;
}

export function GlassCard({
  children,
  style,
  intensity = 'regular',
  radius = 'lg',
  ...rest
}: GlassCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: VybeRadii[radius],
          backgroundColor:
            intensity === 'strong'
              ? VybeColors.glassSurfaceStrong
              : VybeColors.glassSurface,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: VybeColors.glassBorder,
    ...VybeShadows.glass,
  },
});
