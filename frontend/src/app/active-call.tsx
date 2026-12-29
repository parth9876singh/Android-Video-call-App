import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
} from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/vybe/GlassCard';
import { Avatar } from '@/components/vybe/Avatar';
import { useAuth } from '@/context/AuthContext';
import { useCallSound } from '@/hooks/use-ringtone';
import {
  isWebRTCAvailable,
  RTCViewComponent,
  useWebRTC,
} from '@/hooks/use-webrtc';
import { VybeColors, VybeRadii, VybeShadows } from '@/constants/vybe-theme';

export default function ActiveCallScreen() {
  const insets = useSafeAreaInsets();
  const { user, activeCall, endCurrentCall } = useAuth();
  const params = useLocalSearchParams<{
    callId?: string;
    name?: string;
    avatar?: string;
  }>();

  const participantName = activeCall?.name || params.name || 'Video Call';
  const participantAvatar = activeCall?.avatar || params.avatar || undefined;
  const isRinging = activeCall?.status === 'ringing';

  useCallSound('outgoing', isRinging);

  const [cameraPerm, requestCameraPerm] = useCameraPermissions();
  const [micPerm, requestMicPerm] = useMicrophonePermissions();

  const [seconds, setSeconds] = useState(0);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  const { localStreamURL, remoteStreamURL, setMicEnabled, setCameraEnabled } =
    useWebRTC({
      targetUserId: activeCall?.targetUserId,
      role: activeCall?.role,
      isAccepted: !isRinging,
    });

  useEffect(() => {
    if (cameraPerm && !cameraPerm.granted && cameraPerm.canAskAgain) {
      requestCameraPerm();
    }
    if (micPerm && !micPerm.granted && micPerm.canAskAgain) {
      requestMicPerm();
    }
  }, [cameraPerm, micPerm, requestCameraPerm, requestMicPerm]);

  useEffect(() => {
    if (isRinging) {
      setSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRinging]);

  const formatDuration = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleToggleMic = () => {
    const nextMuted = !micMuted;
    setMicMuted(nextMuted);
    setMicEnabled(!nextMuted);
  };

  const handleToggleCamera = () => {
    const nextOff = !cameraOff;
    setCameraOff(nextOff);
    setCameraEnabled(!nextOff);
  };

  return (
    <View style={styles.container}>
      {/* Full-screen Remote Participant Video or Ringing View */}
      {!isRinging && remoteStreamURL && RTCViewComponent ? (
        <RTCViewComponent
          streamURL={remoteStreamURL}
          style={StyleSheet.absoluteFill}
          objectFit="cover"
        />
      ) : (
        <LinearGradient
          colors={['#F8F9FF', '#EFEAFF', '#E3EFFF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.remoteFallback}
        >
          <View style={styles.ringingHalo}>
            <Avatar
              uri={participantAvatar}
              name={participantName}
              size={132}
              showRing
            />
          </View>
          <Text style={styles.centerName}>{participantName}</Text>
          <Text style={styles.centerStatus}>
            {isRinging
              ? 'Calling...'
              : isWebRTCAvailable
                ? 'Connecting video & audio...'
                : 'Connected (Dev Build required for P2P WebRTC)'}
          </Text>
        </LinearGradient>
      )}

      {/* Top Bar: Participant Name + Duration + Self-Camera Preview */}
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(insets.top + 12, 24) },
        ]}
      >
        <GlassCard intensity="strong" radius="lg" style={styles.callerPill}>
          <View
            style={[
              styles.liveDot,
              isRinging && { backgroundColor: VybeColors.warning },
            ]}
          />
          <View>
            <Text style={styles.participantName}>{participantName}</Text>
            <Text style={styles.durationText}>
              {isRinging ? 'Ringing...' : formatDuration(seconds)}
            </Text>
          </View>
        </GlassCard>

        {/* Small floating self-camera preview in top-right */}
        <View style={styles.selfPreviewWrapper}>
          {cameraOff ? (
            <View style={styles.cameraOffPlaceholder}>
              <Ionicons
                name="videocam-off"
                size={24}
                color={VybeColors.primary}
              />
            </View>
          ) : localStreamURL && RTCViewComponent ? (
            <RTCViewComponent
              streamURL={localStreamURL}
              style={styles.selfPreviewImage}
              objectFit="cover"
              mirror
            />
          ) : cameraPerm?.granted ? (
            <CameraView
              style={styles.selfPreviewImage}
              facing="front"
              mute={micMuted}
            />
          ) : (
            <View style={styles.cameraOffPlaceholder}>
              <Avatar name={user?.name || 'You'} size={48} showRing={false} />
            </View>
          )}
        </View>
      </View>

      {/* Bottom Translucent White Glass Panel for Call Controls */}
      <View
        style={[
          styles.bottomWrapper,
          { paddingBottom: Math.max(insets.bottom + 18, 30) },
        ]}
      >
        <GlassCard intensity="strong" radius="xl" style={styles.controlsPanel}>
          <ControlButton
            icon={micMuted ? 'mic-off' : 'mic'}
            active={!micMuted}
            onPress={handleToggleMic}
            label="Mic"
          />
          <ControlButton
            icon={cameraOff ? 'videocam-off' : 'videocam'}
            active={!cameraOff}
            onPress={handleToggleCamera}
            label="Camera"
          />
          <ControlButton
            icon={speakerOn ? 'volume-high' : 'volume-mute'}
            active={speakerOn}
            onPress={() => setSpeakerOn((prev) => !prev)}
            label="Speaker"
          />

          <Pressable
            onPress={endCurrentCall}
            style={({ pressed }) => [
              styles.endCallBtn,
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityLabel="End call"
          >
            <Ionicons name="call" size={24} color="#FFFFFF" />
          </Pressable>
        </GlassCard>
      </View>
    </View>
  );
}

function ControlButton({
  icon,
  active,
  onPress,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.controlBtn,
        !active && styles.controlBtnInactive,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={active ? VybeColors.primary : VybeColors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: VybeColors.bgMain,
    justifyContent: 'space-between',
  },
  remoteFallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  ringingHalo: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(118, 87, 246, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  centerName: {
    fontSize: 26,
    fontWeight: '800',
    color: VybeColors.textPrimary,
    marginBottom: 6,
  },
  centerStatus: {
    fontSize: 15,
    fontWeight: '500',
    color: VybeColors.textSecondary,
    textAlign: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  callerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: VybeColors.online,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '700',
    color: VybeColors.textPrimary,
  },
  durationText: {
    fontSize: 13,
    fontWeight: '600',
    color: VybeColors.textSecondary,
    marginTop: 1,
  },
  selfPreviewWrapper: {
    width: 100,
    height: 140,
    borderRadius: VybeRadii.md,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: VybeColors.bgSecondary,
    ...VybeShadows.glass,
  },
  selfPreviewImage: {
    width: '100%',
    height: '100%',
  },
  cameraOffPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: VybeColors.bgSecondary,
  },
  bottomWrapper: {
    paddingHorizontal: 20,
  },
  controlsPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  controlBtn: {
    width: 52,
    height: 52,
    borderRadius: 20,
    backgroundColor: 'rgba(118, 87, 246, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlBtnInactive: {
    backgroundColor: 'rgba(133, 132, 154, 0.14)',
  },
  endCallBtn: {
    width: 58,
    height: 52,
    borderRadius: 20,
    backgroundColor: VybeColors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '135deg' }],
    ...VybeShadows.softButton,
  },
});
