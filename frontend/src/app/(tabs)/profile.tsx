import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { AmbientBackground } from '@/components/vybe/AmbientBackground';
import { GlassCard } from '@/components/vybe/GlassCard';
import { GradientButton } from '@/components/vybe/GradientButton';
import { Avatar } from '@/components/vybe/Avatar';
import { useAuth } from '@/context/AuthContext';
import { VybeColors, VybeRadii } from '@/constants/vybe-theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, isConnected, logout } = useAuth();
  const [hdVideo, setHdVideo] = useState(true);
  const [noiseCancellation, setNoiseCancellation] = useState(true);
  const [autoAnswer, setAutoAnswer] = useState(false);

  const displayName = user?.name || 'Guest User';
  const displayHandle = user?.email || 'Not signed in';
  const displayAvatar = user?.avatar;

  const handleAction = (title: string) => {
    Alert.alert(title, `${title} is ready.`);
  };

  return (
    <AmbientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 12, 24), paddingBottom: 120 },
        ]}
      >
        <Text style={styles.screenTitle}>Profile</Text>

        {/* User Profile Card */}
        <GlassCard intensity="strong" radius="xl" style={styles.profileCard}>
          <Avatar
            uri={displayAvatar}
            name={displayName}
            size={92}
            online={isConnected}
          />
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userHandle}>{displayHandle}</Text>
          <View style={styles.statusPill}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>
              {user
                ? isConnected
                  ? 'Connected to VYBE Server'
                  : 'Signed in (Connecting...)'
                : 'Sign in to sync your profile'}
            </Text>
          </View>

          <GradientButton
            title={user ? 'Edit Profile' : 'Sign In / Create Account'}
            icon={user ? 'create-outline' : 'log-in-outline'}
            onPress={() =>
              user ? handleAction('Edit Profile') : router.push('/auth')
            }
            style={styles.editBtn}
          />
        </GlassCard>

        {/* Account Settings */}
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <GlassCard radius="lg" style={styles.menuCard}>
          <SettingsRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => handleAction('Notifications')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="shield-checkmark-outline"
            label="Privacy & Security"
            onPress={() => handleAction('Privacy & Security')}
          />
          <View style={styles.divider} />
          <SettingsRow
            icon="phone-portrait-outline"
            label="Linked Devices"
            onPress={() => handleAction('Linked Devices')}
          />
        </GlassCard>

        {/* Call Preferences */}
        <Text style={styles.sectionTitle}>Call Preferences</Text>
        <GlassCard radius="lg" style={styles.menuCard}>
          <ToggleRow
            icon="sparkles-outline"
            label="HD Video Quality"
            value={hdVideo}
            onValueChange={setHdVideo}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="mic-outline"
            label="AI Noise Cancellation"
            value={noiseCancellation}
            onValueChange={setNoiseCancellation}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="flash-outline"
            label="Auto-Answer Trusted"
            value={autoAnswer}
            onValueChange={setAutoAnswer}
          />
        </GlassCard>

        {/* Logout Button */}
        {user && (
          <Pressable
            onPress={() => logout()}
            style={({ pressed }) => [
              styles.logoutBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons name="log-out-outline" size={20} color={VybeColors.danger} />
            <Text style={styles.logoutText}>Log Out</Text>
          </Pressable>
        )}
      </ScrollView>
    </AmbientBackground>
  );
}

function SettingsRow({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.rowLeft}>
        <View style={styles.rowIconBox}>
          <Ionicons name={icon} size={18} color={VybeColors.primary} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={VybeColors.textMuted}
      />
    </Pressable>
  );
}

function ToggleRow({
  icon,
  label,
  value,
  onValueChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIconBox}>
          <Ionicons name={icon} size={18} color={VybeColors.primary} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#E2E0F0', true: VybeColors.primaryLight }}
        thumbColor={value ? VybeColors.primary : '#FFFFFF'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 18,
  },
  profileCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 26,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    marginTop: 14,
  },
  userHandle: {
    fontSize: 14,
    color: VybeColors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: VybeRadii.full,
    backgroundColor: VybeColors.successSoft,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: VybeColors.online,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: VybeColors.textPrimary,
  },
  editBtn: {
    marginTop: 20,
    width: '100%',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 12,
  },
  menuCard: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(118, 87, 246, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: VybeColors.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(118, 87, 246, 0.08)',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: VybeRadii.xl,
    backgroundColor: VybeColors.dangerSoft,
    borderWidth: 1,
    borderColor: 'rgba(255, 90, 110, 0.22)',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: VybeColors.danger,
  },
});
