import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientBackground } from '@/components/vybe/AmbientBackground';
import { GlassCard } from '@/components/vybe/GlassCard';
import { GradientButton } from '@/components/vybe/GradientButton';
import { useAuth } from '@/context/AuthContext';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim() || (mode === 'register' && !name.trim())) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
      router.back();
    } catch (err: any) {
      Alert.alert(
        mode === 'login' ? 'Sign In Failed' : 'Registration Failed',
        err?.message || 'Unable to connect to the server.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AmbientBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top + 16, 32),
              paddingBottom: Math.max(insets.bottom + 24, 36),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Close Button */}
          <Pressable
            onPress={() => router.back()}
            style={styles.closeBtn}
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={22} color={VybeColors.textPrimary} />
          </Pressable>

          {/* Logo Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={VybeColors.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoBadge}
            >
              <Ionicons name="videocam" size={26} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.title}>
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'login'
                ? 'Sign in to connect with your friends on VYBE'
                : 'Join VYBE for crystal-clear video calls'}
            </Text>
          </View>

          {/* Form Card */}
          <GlassCard intensity="strong" radius="xl" style={styles.formCard}>
            {mode === 'register' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name</Text>
                <View style={styles.inputBox}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={VybeColors.textSecondary}
                  />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Alex Morgan"
                    placeholderTextColor={VybeColors.textMuted}
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputBox}>
                <Ionicons
                  name="mail-outline"
                  size={18}
                  color={VybeColors.textSecondary}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="alex@vybe.app"
                  placeholderTextColor={VybeColors.textMuted}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputBox}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={VybeColors.textSecondary}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={VybeColors.textMuted}
                  style={styles.input}
                  secureTextEntry
                />
              </View>
            </View>

            {submitting ? (
              <View style={styles.loadingBtn}>
                <ActivityIndicator color={VybeColors.primary} />
              </View>
            ) : (
              <GradientButton
                title={mode === 'login' ? 'Sign In' : 'Create Account'}
                onPress={handleSubmit}
                style={styles.submitBtn}
              />
            )}
          </GlassCard>

          {/* Switch Mode */}
          <Pressable
            onPress={() =>
              setMode((prev) => (prev === 'login' ? 'register' : 'login'))
            }
            style={styles.switchRow}
          >
            <Text style={styles.switchText}>
              {mode === 'login'
                ? "Don't have an account? "
                : 'Already have an account? '}
              <Text style={styles.switchLink}>
                {mode === 'login' ? 'Sign Up' : 'Sign In'}
              </Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </AmbientBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 22,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: VybeColors.glassSurfaceStrong,
    borderWidth: 1,
    borderColor: VybeColors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...VybeShadows.glass,
  },
  header: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 28,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...VybeShadows.softButton,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: VybeColors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  formCard: {
    padding: 22,
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: VybeColors.textPrimary,
    marginLeft: 4,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(248, 249, 255, 0.9)',
    borderRadius: VybeRadii.md,
    borderWidth: 1,
    borderColor: VybeColors.glassBorderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: VybeColors.textPrimary,
  },
  submitBtn: {
    marginTop: 8,
  },
  loadingBtn: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  switchRow: {
    marginTop: 22,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 14,
    color: VybeColors.textSecondary,
  },
  switchLink: {
    color: VybeColors.primary,
    fontWeight: '700',
  },
});
