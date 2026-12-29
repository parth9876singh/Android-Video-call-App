import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { AmbientBackground } from '@/components/vybe/AmbientBackground';
import { GlassCard } from '@/components/vybe/GlassCard';
import { GradientButton } from '@/components/vybe/GradientButton';
import { Avatar } from '@/components/vybe/Avatar';
import { useAuth } from '@/context/AuthContext';
import { ApiCall, ApiUser, userApi } from '@/services/api';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, isConnected, startCall } = useAuth();
  const [contacts, setContacts] = useState<ApiUser[]>([]);
  const [recentCalls, setRecentCalls] = useState<ApiCall[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDashboardData = useCallback(async () => {
    if (!user) {
      setContacts([]);
      setRecentCalls([]);
      return;
    }
    setLoading(true);
    try {
      const [usersRes, callsRes] = await Promise.all([
        userApi.searchUsers(''),
        userApi.getRecentCalls(),
      ]);
      setContacts(usersRes.users || []);
      setRecentCalls(callsRes.calls || []);
    } catch {
      // Keep current state on transient network error
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const firstName = user?.name?.split(' ')[0] || 'there';

  const startCallWith = (contact: ApiUser) => {
    startCall(contact);
  };

  const formatDuration = (seconds: number, status: ApiCall['status']) => {
    if (status === 'missed' || status === 'rejected') return 'Missed';
    if (!seconds) return '00m 00s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  return (
    <AmbientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadDashboardData}
            tintColor={VybeColors.primary}
          />
        }
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 12, 24), paddingBottom: 120 },
        ]}
      >
        {/* Top Header: VYBE Logo + User Avatar */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <LinearGradient
              colors={VybeColors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Ionicons name="videocam" size={18} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.logoText}>VYBE</Text>
          </View>

          <Pressable
            onPress={() => router.push(user ? '/(tabs)/profile' : '/auth')}
            accessibilityLabel="Open profile"
          >
            <Avatar
              uri={user?.avatar}
              name={user?.name}
              size={46}
              online={isConnected}
            />
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>Hey, {firstName} 👋</Text>
          <Text style={styles.greetingSubtitle}>Stay close, wherever.</Text>
        </View>

        {/* Hero Glass Card */}
        <GlassCard intensity="strong" radius="xl" style={styles.heroCard}>
          <View style={styles.heroIconRow}>
            <LinearGradient
              colors={['rgba(118, 87, 246, 0.16)', 'rgba(120, 183, 255, 0.18)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroIconCircle}
            >
              <Ionicons name="videocam" size={30} color={VybeColors.primary} />
            </LinearGradient>

            {!user && (
              <Pressable
                onPress={() => router.push('/auth')}
                style={styles.signInPill}
              >
                <Ionicons
                  name="log-in-outline"
                  size={14}
                  color={VybeColors.primary}
                />
                <Text style={styles.signInPillText}>Sign In</Text>
              </Pressable>
            )}
          </View>

          <Text style={styles.heroTitle}>Crystal-clear video calls</Text>
          <Text style={styles.heroSubtitle}>
            {user
              ? 'Connect face-to-face with your contacts in one tap.'
              : 'Sign in with your VYBE account to see your contacts and call history.'}
          </Text>

          <GradientButton
            title={user ? 'Start a Video Call' : 'Sign In to Start Calling'}
            icon={user ? 'videocam' : 'log-in-outline'}
            onPress={() => router.push(user ? '/(tabs)/calls' : '/auth')}
            style={styles.heroCta}
          />
        </GlassCard>

        {/* Quick Connect Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Connect</Text>
          {user && (
            <Pressable onPress={() => router.push('/(tabs)/calls')}>
              <Text style={styles.sectionAction}>See all</Text>
            </Pressable>
          )}
        </View>

        {!user ? (
          <GlassCard radius="lg" style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Sign in to view your contacts from the database.
            </Text>
          </GlassCard>
        ) : loading && contacts.length === 0 ? (
          <ActivityIndicator
            color={VybeColors.primary}
            style={{ marginBottom: 24 }}
          />
        ) : contacts.length === 0 ? (
          <GlassCard radius="lg" style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No other users registered in the database yet.
            </Text>
          </GlassCard>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickConnectList}
          >
            {contacts.map((friend) => (
              <Pressable
                key={friend._id}
                onPress={() => startCallWith(friend)}
                style={({ pressed }) => [
                  styles.quickConnectItem,
                  pressed && { transform: [{ scale: 0.96 }] },
                ]}
              >
                <Avatar
                  uri={friend.avatar}
                  name={friend.name}
                  size={64}
                  online={Boolean(friend.isOnline)}
                />
                <Text style={styles.quickConnectName} numberOfLines={1}>
                  {friend.name.split(' ')[0]}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Recent Calls Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Calls</Text>
        </View>

        {!user ? (
          <GlassCard radius="lg" style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Your call history will appear here once signed in.
            </Text>
          </GlassCard>
        ) : recentCalls.length === 0 ? (
          <GlassCard radius="lg" style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No recent calls yet. Start your first video call!
            </Text>
          </GlassCard>
        ) : (
          <View style={styles.recentList}>
            {recentCalls.map((call) => {
              const isOutgoing = call.caller?._id === user._id;
              const peer = isOutgoing ? call.receiver : call.caller;
              if (!peer) return null;
              const isMissed =
                call.status === 'missed' || call.status === 'rejected';
              const dateLabel = new Date(call.createdAt).toLocaleDateString();

              return (
                <GlassCard key={call._id} radius="md" style={styles.recentCard}>
                  <Avatar
                    uri={peer.avatar}
                    name={peer.name}
                    size={50}
                    online={Boolean(peer.isOnline)}
                  />
                  <View style={styles.recentInfo}>
                    <Text style={styles.recentName}>{peer.name}</Text>
                    <View style={styles.recentMetaRow}>
                      <Ionicons
                        name={
                          isMissed
                            ? 'close-circle-outline'
                            : isOutgoing
                              ? 'arrow-up-outline'
                              : 'arrow-down-outline'
                        }
                        size={13}
                        color={isMissed ? VybeColors.danger : VybeColors.online}
                      />
                      <Text
                        style={[
                          styles.recentMetaText,
                          isMissed && { color: VybeColors.danger },
                        ]}
                      >
                        {formatDuration(call.duration, call.status)} • {dateLabel}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => startCallWith(peer)}
                    style={({ pressed }) => [
                      styles.callBackBtn,
                      pressed && { opacity: 0.8, transform: [{ scale: 0.94 }] },
                    ]}
                    accessibilityLabel={`Call back ${peer.name}`}
                  >
                    <Ionicons
                      name="videocam"
                      size={18}
                      color={VybeColors.primary}
                    />
                  </Pressable>
                </GlassCard>
              );
            })}
          </View>
        )}
      </ScrollView>
    </AmbientBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...VybeShadows.softButton,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: VybeColors.textPrimary,
  },
  greetingSection: {
    marginBottom: 22,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    letterSpacing: -0.4,
  },
  greetingSubtitle: {
    fontSize: 15,
    color: VybeColors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  heroCard: {
    padding: 22,
    marginBottom: 28,
  },
  heroIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  heroIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: VybeRadii.full,
    backgroundColor: 'rgba(118, 87, 246, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(118, 87, 246, 0.18)',
  },
  signInPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: VybeColors.primary,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: VybeColors.textSecondary,
    marginBottom: 20,
  },
  heroCta: {
    width: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: VybeColors.textPrimary,
  },
  sectionAction: {
    fontSize: 14,
    fontWeight: '600',
    color: VybeColors.primary,
  },
  quickConnectList: {
    gap: 18,
    paddingVertical: 4,
    marginBottom: 28,
  },
  quickConnectItem: {
    alignItems: 'center',
    width: 70,
  },
  quickConnectName: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: VybeColors.textPrimary,
  },
  recentList: {
    gap: 12,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
  },
  recentInfo: {
    flex: 1,
  },
  recentName: {
    fontSize: 16,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 4,
  },
  recentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  recentMetaText: {
    fontSize: 13,
    color: VybeColors.textSecondary,
    fontWeight: '500',
  },
  callBackBtn: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: 'rgba(118, 87, 246, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(118, 87, 246, 0.16)',
  },
  emptyCard: {
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 14,
    color: VybeColors.textSecondary,
    textAlign: 'center',
  },
});
