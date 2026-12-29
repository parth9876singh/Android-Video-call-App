import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './api';

let socketInstance: Socket | null = null;

export interface IncomingCallPayload {
  callId: string;
  callType: 'video' | 'audio';
  caller: {
    id: string;
    name: string;
    avatar?: string;
    email?: string;
  };
}

export function connectSocket(token: string): Socket {
  if (socketInstance?.connected) {
    return socketInstance;
  }

  socketInstance = io(API_BASE_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
  });

  return socketInstance;
}

export function getSocket(): Socket | null {
  return socketInstance;
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export const callSignaling = {
  initiate: (targetUserId: string, callType: 'video' | 'audio' = 'video') => {
    socketInstance?.emit('call:initiate', { targetUserId, callType });
  },
  accept: (callId: string) => {
    socketInstance?.emit('call:accept', { callId });
  },
  reject: (callId: string) => {
    socketInstance?.emit('call:reject', { callId });
  },
  cancel: (callId: string) => {
    socketInstance?.emit('call:cancel', { callId });
  },
  end: (callId: string) => {
    socketInstance?.emit('call:end', { callId });
  },
  sendOffer: (targetUserId: string, offer: unknown) => {
    socketInstance?.emit('webrtc:offer', { targetUserId, offer });
  },
  sendAnswer: (targetUserId: string, answer: unknown) => {
    socketInstance?.emit('webrtc:answer', { targetUserId, answer });
  },
  sendIceCandidate: (targetUserId: string, candidate: unknown) => {
    socketInstance?.emit('webrtc:ice-candidate', { targetUserId, candidate });
  },
};
