import { useEffect, useRef, useState } from 'react';
import { callSignaling, getSocket } from '@/services/socket';

let webrtcModule: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  webrtcModule = require('react-native-webrtc');
} catch {
  webrtcModule = null;
}

export const RTCViewComponent: React.ComponentType<any> | null =
  webrtcModule?.RTCView ?? null;

export const isWebRTCAvailable = Boolean(
  webrtcModule?.RTCPeerConnection && webrtcModule?.mediaDevices,
);

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

interface UseWebRTCParams {
  targetUserId?: string;
  role?: 'caller' | 'receiver';
  isAccepted: boolean;
}

export function useWebRTC({
  targetUserId,
  role,
  isAccepted,
}: UseWebRTCParams) {
  const [localStreamURL, setLocalStreamURL] = useState<string | null>(null);
  const [remoteStreamURL, setRemoteStreamURL] = useState<string | null>(null);
  const peerRef = useRef<any>(null);
  const localStreamRef = useRef<any>(null);
  const remoteStreamRef = useRef<any>(null);
  const offerSentRef = useRef(false);
  const pendingOfferRef = useRef<any>(null);
  const pendingIceRef = useRef<any[]>([]);
  const remoteDescSetRef = useRef(false);

  useEffect(() => {
    if (!isWebRTCAvailable || !targetUserId) return;

    const peerId = targetUserId;
    let mounted = true;
    const {
      RTCPeerConnection,
      RTCSessionDescription,
      RTCIceCandidate,
      MediaStream,
      mediaDevices,
    } = webrtcModule;

    const socket = getSocket();

    const flushPendingIce = async (pc: any) => {
      while (pendingIceRef.current.length > 0) {
        const candidate = pendingIceRef.current.shift();
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch {
          // Ignore stale ICE candidates
        }
      }
    };

    const handleIncomingOffer = async (pc: any, offer: any) => {
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        remoteDescSetRef.current = true;
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        callSignaling.sendAnswer(peerId, answer);
      } catch (err) {
        console.warn('Failed to handle webrtc:offer:', err);
      }
    };

    // Register signaling listeners immediately BEFORE async getUserMedia
    // so offers/candidates arriving early are buffered instead of dropped.
    const onOffer = async ({ callerId, offer }: any) => {
      if (callerId !== peerId || !offer) return;
      if (!peerRef.current) {
        pendingOfferRef.current = offer;
        return;
      }
      await handleIncomingOffer(peerRef.current, offer);
    };

    const onAnswer = async ({ receiverId, answer }: any) => {
      if (receiverId !== peerId || !answer || !peerRef.current) return;
      try {
        await peerRef.current.setRemoteDescription(
          new RTCSessionDescription(answer),
        );
        remoteDescSetRef.current = true;
        await flushPendingIce(peerRef.current);
      } catch (err) {
        console.warn('Failed to handle webrtc:answer:', err);
      }
    };

    const onIceCandidate = async ({ fromUserId, candidate }: any) => {
      if (fromUserId !== peerId || !candidate) return;
      if (!peerRef.current || !remoteDescSetRef.current) {
        pendingIceRef.current.push(candidate);
        return;
      }
      try {
        await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // Ignore stale ICE candidates
      }
    };

    socket?.on('webrtc:offer', onOffer);
    socket?.on('webrtc:answer', onAnswer);
    socket?.on('webrtc:ice-candidate', onIceCandidate);

    async function initPeer() {
      try {
        const stream = await mediaDevices.getUserMedia({
          audio: true,
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 30 },
          },
        });

        if (!mounted) {
          stream.getTracks().forEach((t: any) => t.stop());
          return;
        }

        localStreamRef.current = stream;
        setLocalStreamURL(stream.toURL());

        const pc = new RTCPeerConnection(ICE_SERVERS);
        peerRef.current = pc;

        stream.getTracks().forEach((track: any) => {
          pc.addTrack(track, stream);
        });

        pc.ontrack = (event: any) => {
          if (!mounted) return;
          if (event.streams && event.streams[0]) {
            remoteStreamRef.current = event.streams[0];
            setRemoteStreamURL(event.streams[0].toURL());
          } else if (event.track && MediaStream) {
            if (!remoteStreamRef.current) {
              remoteStreamRef.current = new MediaStream();
            }
            remoteStreamRef.current.addTrack(event.track);
            setRemoteStreamURL(remoteStreamRef.current.toURL());
          }
        };

        pc.onicecandidate = (event: any) => {
          if (event.candidate) {
            callSignaling.sendIceCandidate(peerId, event.candidate);
          }
        };

        // Process any offer that arrived while getUserMedia was initializing
        if (pendingOfferRef.current) {
          const bufferedOffer = pendingOfferRef.current;
          pendingOfferRef.current = null;
          await handleIncomingOffer(pc, bufferedOffer);
        }
      } catch (err) {
        console.warn('WebRTC media init failed:', err);
      }
    }

    initPeer();

    return () => {
      mounted = false;
      offerSentRef.current = false;
      remoteDescSetRef.current = false;
      pendingOfferRef.current = null;
      pendingIceRef.current = [];
      socket?.off('webrtc:offer', onOffer);
      socket?.off('webrtc:answer', onAnswer);
      socket?.off('webrtc:ice-candidate', onIceCandidate);
      localStreamRef.current?.getTracks().forEach((t: any) => t.stop());
      peerRef.current?.close();
      peerRef.current = null;
      localStreamRef.current = null;
      remoteStreamRef.current = null;
      setLocalStreamURL(null);
      setRemoteStreamURL(null);
    };
  }, [targetUserId]);

  // Caller sends SDP offer once the receiver accepts AND local peer is ready
  useEffect(() => {
    if (
      !isWebRTCAvailable ||
      role !== 'caller' ||
      !isAccepted ||
      !targetUserId ||
      !localStreamURL ||
      offerSentRef.current
    ) {
      return;
    }

    const pc = peerRef.current;
    if (!pc) return;

    offerSentRef.current = true;
    (async () => {
      try {
        const offer = await pc.createOffer({
          offerToReceiveAudio: true,
          offerToReceiveVideo: true,
        });
        await pc.setLocalDescription(offer);
        callSignaling.sendOffer(targetUserId, offer);
      } catch (err) {
        offerSentRef.current = false;
        console.warn('Failed to create WebRTC offer:', err);
      }
    })();
  }, [role, isAccepted, targetUserId, localStreamURL]);

  const setMicEnabled = (enabled: boolean) => {
    localStreamRef.current
      ?.getAudioTracks()
      .forEach((track: any) => (track.enabled = enabled));
  };

  const setCameraEnabled = (enabled: boolean) => {
    localStreamRef.current
      ?.getVideoTracks()
      .forEach((track: any) => (track.enabled = enabled));
  };

  return {
    localStreamURL,
    remoteStreamURL,
    setMicEnabled,
    setCameraEnabled,
  };
}
