import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { ApiUser, userApi } from '@/services/api';
import { VybeColors, VybeRadii } from '@/constants/vybe-theme';

export default function ContactsScreen() {
  const insets = useSafeAreaInsets();
  const { user, startCall } = useAuth();
  const [search, setSearch] = useState('');
  const [contacts, setContacts] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setContacts([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await userApi.searchUsers(search.trim());
        setContacts(res.users || []);
      } catch {
        setContacts([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, user]);

  const onlineFriends = useMemo(
    () => contacts.filter((c) => c.isOnline),
    [contacts],
  );

  const startCallWith = (contact: ApiUser) => {
    startCall(contact);
  };

  return (
    <AmbientBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top + 12, 24), paddingBottom: 120 },
        ]}
      >
        <Text style={styles.screenTitle}>Contacts</Text>
        <Text style={styles.screenSubtitle}>
          {user
            ? `${onlineFriends.length} friends online right now`
            : 'Sign in to view your contacts'}
        </Text>

        {!user ? (
          <GlassCard intensity="strong" radius="xl" style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons
                name="lock-closed-outline"
                size={32}
                color={VybeColors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>Sign in required</Text>
            <Text style={styles.emptySubtitle}>
              Connect your VYBE account to search users and start real-time
              video calls.
            </Text>
            <GradientButton
              title="Sign In / Create Account"
              onPress={() => router.push('/auth')}
              style={{ width: '100%' }}
            />
          </GlassCard>
        ) : (
          <>
            {/* Search Input */}
            <GlassCard intensity="strong" radius="lg" style={styles.searchCard}>
              <Ionicons
                name="search-outline"
                size={20}
                color={VybeColors.textSecondary}
              />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search friends by name or email..."
                placeholderTextColor={VybeColors.textMuted}
                style={styles.searchInput}
              />
              {search.length > 0 && (
                <Pressable onPress={() => setSearch('')}>
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={VybeColors.textMuted}
                  />
                </Pressable>
              )}
            </GlassCard>

            {/* Online Friends Section */}
            {search.trim().length === 0 && onlineFriends.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Online Friends</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.onlineStrip}
                >
                  {onlineFriends.map((friend) => (
                    <Pressable
                      key={friend._id}
                      onPress={() => startCallWith(friend)}
                      style={({ pressed }) => [
                        styles.onlineItem,
                        pressed && { transform: [{ scale: 0.96 }] },
                      ]}
                    >
                      <Avatar uri={friend.avatar} name={friend.name} size={62} online />
                      <Text style={styles.onlineName} numberOfLines={1}>
                        {friend.name.split(' ')[0]}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </>
            )}

            {/* All Contacts List */}
            <Text style={styles.sectionTitle}>
              {search.trim().length > 0 ? 'Search Results' : 'All Contacts'}
            </Text>

            {loading ? (
              <ActivityIndicator
                color={VybeColors.primary}
                style={{ marginTop: 24 }}
              />
            ) : contacts.length === 0 ? (
              <GlassCard intensity="strong" radius="xl" style={styles.emptyCard}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons
                    name="people-outline"
                    size={34}
                    color={VybeColors.primary}
                  />
                </View>
                <Text style={styles.emptyTitle}>No contacts found</Text>
                <Text style={styles.emptySubtitle}>
                  {search.trim()
                    ? `No users matched "${search}".`
                    : 'No other users registered in the database yet.'}
                </Text>
                {search.trim().length > 0 && (
                  <Pressable
                    onPress={() => setSearch('')}
                    style={styles.clearSearchBtn}
                  >
                    <Text style={styles.clearSearchText}>Clear Search</Text>
                  </Pressable>
                )}
              </GlassCard>
            ) : (
              <View style={styles.contactsList}>
                {contacts.map((contact) => (
                  <GlassCard
                    key={contact._id}
                    radius="md"
                    style={styles.contactCard}
                  >
                    <Avatar
                      uri={contact.avatar}
                      name={contact.name}
                      size={52}
                      online={Boolean(contact.isOnline)}
                    />
                    <View style={styles.contactInfo}>
                      <Text style={styles.contactName}>{contact.name}</Text>
                      <Text style={styles.contactStatus}>
                        {contact.isOnline ? 'Online now' : contact.email}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => startCallWith(contact)}
                      style={({ pressed }) => [
                        styles.videoCallBtn,
                        pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] },
                      ]}
                      accessibilityLabel={`Video call ${contact.name}`}
                    >
                      <Ionicons name="videocam" size={19} color="#FFFFFF" />
                    </Pressable>
                  </GlassCard>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </AmbientBackground>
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
  },
  screenSubtitle: {
    fontSize: 14,
    color: VybeColors.textSecondary,
    marginTop: 4,
    marginBottom: 18,
    fontWeight: '500',
  },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: VybeColors.textPrimary,
    paddingVertical: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 14,
  },
  onlineStrip: {
    gap: 16,
    paddingVertical: 4,
    marginBottom: 26,
  },
  onlineItem: {
    alignItems: 'center',
    width: 68,
  },
  onlineName: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
    color: VybeColors.textPrimary,
  },
  contactsList: {
    gap: 12,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 3,
  },
  contactStatus: {
    fontSize: 13,
    color: VybeColors.textSecondary,
    fontWeight: '500',
  },
  videoCallBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: VybeColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    padding: 30,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(118, 87, 246, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: VybeColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  clearSearchBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: VybeRadii.full,
    backgroundColor: 'rgba(118, 87, 246, 0.12)',
  },
  clearSearchText: {
    fontSize: 14,
    fontWeight: '700',
    color: VybeColors.primary,
  },
});
