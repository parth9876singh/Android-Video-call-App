import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import {
  ApiUser,
  authApi,
  getStoredToken,
  setStoredToken,
} from '@/services/api';
import {
  callSignaling,
  connectSocket,
  disconnectSocket,
  IncomingCallPayload,
} from '@/services/socket';

export interface ActiveCallState {
  callId: string;
  targetUserId: string;
  name: string;
  avatar?: string;
  role: 'caller' | 'receiver';
  status: 'ringing' | 'accepted';
}

interface AuthContextValue {
  user: ApiUser | null;
  isConnected: boolean;
  isLoading: boolean;
  activeCall: ActiveCallState | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  startCall: (contact: ApiUser) => void;
  acceptIncomingCall: (callId: string, name: string, avatar?: string) => void;
  declineIncomingCall: (callId?: string) => void;
  endCurrentCall: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isConnected: false,
  isLoading: false,
  activeCall: null,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  startCall: () => {},
  acceptIncomingCall: () => {},
  declineIncomingCall: () => {},
  endCurrentCall: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCall, setActiveCall] = useState<ActiveCallState | null>(null);
  const pendingContactRef = useRef<ApiUser | null>(null);

  const setupSocket = useCallback((token: string) => {
    const socket = connectSocket(token);

    socket.off('connect');
    socket.off('disconnect');
    socket.off('connect_error');
    socket.off('call:incoming');
    socket.off('call:ringing');
    socket.off('call:accepted');
    socket.off('call:rejected');
    socket.off('call:ended');
    socket.off('call:cancelled');
    socket.off('call:peer_disconnected');
    socket.off('call:error');

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('connect_error', (err) => {
      setIsConnected(false);
      console.warn('Socket connection error:', err?.message);
    });

    socket.on('call:incoming', (payload: IncomingCallPayload) => {
      setActiveCall({
        callId: payload.callId,
        targetUserId: payload.caller.id,
        name: payload.caller.name,
        avatar: payload.caller.avatar,
        role: 'receiver',
        status: 'ringing',
      });
      router.push({
        pathname: '/incoming-call',
        params: {
          callId: payload.callId,
          name: payload.caller.name,
          avatar: payload.caller.avatar || '',
        },
      });
    });

    socket.on('call:ringing', ({ callId }: { callId: string }) => {
      const target = pendingContactRef.current;
      if (!target) return;
      setActiveCall({
        callId,
        targetUserId: target._id,
        name: target.name,
        avatar: target.avatar,
        role: 'caller',
        status: 'ringing',
      });
      pendingContactRef.current = null;
      router.push({
        pathname: '/active-call',
        params: {
          callId,
          name: target.name,
          avatar: target.avatar || '',
        },
      });
    });

    socket.on('call:accepted', () => {
      setActiveCall((prev) =>
        prev ? { ...prev, status: 'accepted' } : prev,
      );
    });

    socket.on('call:rejected', () => {
      setActiveCall(null);
      pendingContactRef.current = null;
      if (router.canGoBack()) router.back();
      Alert.alert('Call Declined', 'The user declined your video call.');
    });

    socket.on('call:cancelled', () => {
      setActiveCall(null);
      pendingContactRef.current = null;
      if (router.canGoBack()) router.back();
    });

    socket.on('call:ended', () => {
      setActiveCall(null);
      pendingContactRef.current = null;
      if (router.canGoBack()) router.back();
    });

    socket.on('call:peer_disconnected', () => {
      setActiveCall(null);
      pendingContactRef.current = null;
      if (router.canGoBack()) router.back();
      Alert.alert('Call Ended', 'The other participant disconnected.');
    });

    socket.on('call:error', (data: { message?: string }) => {
      pendingContactRef.current = null;
      setActiveCall(null);
      Alert.alert(
        'Cannot Start Call',
        data?.message || 'Unable to place the call right now.',
      );
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const token = await getStoredToken();
        if (!token) {
          if (mounted) setIsLoading(false);
          return;
        }
        const res = await authApi.me();
        if (mounted && res.user) {
          setUser(res.user);
          setupSocket(token);
        }
      } catch {
        await setStoredToken(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    restoreSession();
    return () => {
      mounted = false;
      disconnectSocket();
    };
  }, [setupSocket]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    await setStoredToken(res.token);
    setUser(res.user);
    setupSocket(res.token);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await authApi.register(name, email, password);
    await setStoredToken(res.token);
    setUser(res.user);
    setupSocket(res.token);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    }
    await setStoredToken(null);
    disconnectSocket();
    setUser(null);
    setIsConnected(false);
    setActiveCall(null);
  };

  const startCall = (contact: ApiUser) => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in before placing a call.');
      router.push('/auth');
      return;
    }
    if (!isConnected) {
      Alert.alert(
        'Not Connected',
        'Still connecting to the VYBE call server. Please check that the backend is running and try again.',
      );
      return;
    }
    pendingContactRef.current = contact;
    callSignaling.initiate(contact._id, 'video');
  };

  const acceptIncomingCall = (callId: string, name: string, avatar?: string) => {
    callSignaling.accept(callId);
    setActiveCall((prev) =>
      prev
        ? { ...prev, status: 'accepted' }
        : { callId, targetUserId: '', name, avatar, role: 'receiver', status: 'accepted' },
    );
    router.replace({
      pathname: '/active-call',
      params: { callId, name, avatar: avatar || '' },
    });
  };

  const declineIncomingCall = (callId?: string) => {
    if (callId) {
      callSignaling.reject(callId);
    }
    setActiveCall(null);
    if (router.canGoBack()) router.back();
  };

  const endCurrentCall = () => {
    if (activeCall?.callId) {
      if (activeCall.status === 'ringing') {
        callSignaling.cancel(activeCall.callId);
      } else {
        callSignaling.end(activeCall.callId);
      }
    }
    setActiveCall(null);
    if (router.canGoBack()) router.back();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isConnected,
        isLoading,
        activeCall,
        login,
        register,
        logout,
        startCall,
        acceptIncomingCall,
        declineIncomingCall,
        endCurrentCall,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
