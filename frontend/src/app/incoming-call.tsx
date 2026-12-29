import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/vybe/Avatar';
import { useAuth } from '@/context/AuthContext';
import { useCallSound } from '@/hooks/use-ringtone';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

export default function IncomingCallScreen() {
  const insets = useSafeAreaInsets();
  const { acceptIncomingCall, declineIncomingCall } = useAuth();
  const params = useLocalSearchParams<{ callId?: string; name?: string; avatar?: string }>();

  useCallSound('incoming', true);

  const callerName = params.name || 'Incoming Caller';
  const callerAvatar = params.avatar || undefined;

  const handleAccept = () => {
    if (params.callId) {
      acceptIncomingCall(params.callId, callerName, callerAvatar);
    }
  };

  const handleDecline = () => {
    declineIncomingCall(params.callId);
  };

  return (
    <LinearGradient
      colors={['#F8F9FF', '#EFEAFF', '#E3EFFF']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top + 24, 48),
          paddingBottom: Math.max(insets.bottom + 28, 44),
        },
      ]}
    >
      {/* Top Badge */}
      <View style={styles.topPill}>
        <Ionicons name="videocam" size={16} color={VybeColors.primary} />
        <Text style={styles.topPillText}>VYBE Video Call</Text>
      </View>

      {/* Center Caller Info */}
      <View style={styles.centerSection}>
        <View style={styles.pulseOuter}>
          <View style={styles.pulseInner}>
            <Avatar uri={callerAvatar} name={callerName} size={136} showRing />
          </View>
        </View>

        <Text style={styles.callerName}>{callerName}</Text>
        <Text style={styles.callStatus}>Incoming video call...</Text>
      </View>

      {/* Bottom Floating Translucent Action Buttons */}
      <View style={styles.actionsRow}>
        <View style={styles.actionGroup}>
          <Pressable
            onPress={handleDecline}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.declineBtn,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityLabel="Decline call"
          >
            <Ionicons
              name="close"
              size={32}
              color="#FFFFFF"
            />
          </Pressable>
          <Text style={styles.actionLabel}>Decline</Text>
        </View>

        <View style={styles.actionGroup}>
          <Pressable
            onPress={handleAccept}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.acceptBtn,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityLabel="Accept call"
          >
            <Ionicons name="videocam" size={30} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.actionLabel}>Accept</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: VybeRadii.full,
    backgroundColor: VybeColors.glassSurfaceStrong,
    borderWidth: 1.5,
    borderColor: VybeColors.glassBorder,
    ...VybeShadows.glass,
  },
  topPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: VybeColors.textPrimary,
  },
  centerSection: {
    alignItems: 'center',
  },
  pulseOuter: {
    width: 196,
    height: 196,
    borderRadius: 98,
    backgroundColor: 'rgba(118, 87, 246, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  pulseInner: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: 'rgba(120, 183, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callerName: {
    fontSize: 30,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  callStatus: {
    fontSize: 16,
    fontWeight: '500',
    color: VybeColors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 18,
  },
  actionGroup: {
    alignItems: 'center',
    gap: 10,
  },
  actionBtn: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    ...VybeShadows.softButton,
  },
  declineBtn: {
    backgroundColor: VybeColors.danger,
  },
  acceptBtn: {
    backgroundColor: VybeColors.online,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: VybeColors.textPrimary,
  },
});
