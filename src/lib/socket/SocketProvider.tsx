import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { env } from '@/app/config/env';
import { tokenStorage } from '@/lib/auth/storage';
import { useAuthUser } from '@/features/auth/hooks';
import { ticketKeys } from '@/features/tickets/hooks';
import { conversationKeys } from '@/features/conversations/hooks';
import { notificationKeys } from '@/features/notifications/hooks';
import { SOCKET_EVENTS } from '@/lib/socket/events';

export type SocketStatus = 'disconnected' | 'connecting' | 'connected' | 'polling';

interface SocketContextValue {
  socket: Socket | null;
  status: SocketStatus;
  connected: boolean;
  joinTicket: (ticketId: string) => void;
  joinConversation: (conversationId: string) => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { data: user } = useAuthUser();
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);
  const [status, setStatus] = useState<SocketStatus>('disconnected');

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setStatus('disconnected');
      return;
    }

    const token = tokenStorage.getAccessToken();
    if (!token) return;

    if (!env.socketEnabled) {
      setStatus('polling');
      const poll = () => {
        queryClient.invalidateQueries({ queryKey: ticketKeys.all });
        queryClient.invalidateQueries({ queryKey: conversationKeys.all });
        queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      };
      poll();
      const interval = window.setInterval(poll, env.pollingIntervalMs);
      return () => {
        window.clearInterval(interval);
        setStatus('disconnected');
      };
    }

    setStatus('connecting');

    const socket = io(env.socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setStatus('connected');
      socket.emit('join:organization', user.organizationId);
      socket.emit('join:user', user.id);
    });

    socket.io.on('reconnect_attempt', () => setStatus('connecting'));
    socket.on('disconnect', () => setStatus('disconnected'));

    const invalidateTickets = () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    };

    const invalidateMessages = (payload: { conversation?: { id?: string } }) => {
      const conversationId = payload?.conversation?.id;
      if (conversationId) {
        queryClient.invalidateQueries({ queryKey: conversationKeys.messages(conversationId) });
      }
    };

    socket.on(SOCKET_EVENTS.TICKET_NEW, invalidateTickets);
    socket.on(SOCKET_EVENTS.TICKET_UPDATED, invalidateTickets);
    socket.on(SOCKET_EVENTS.TICKET_ASSIGNED, invalidateTickets);
    socket.on(SOCKET_EVENTS.TICKET_STATUS_CHANGED, invalidateTickets);
    socket.on(SOCKET_EVENTS.TICKET_COMMENT_ADDED, (payload: { ticketId?: string }) => {
      invalidateTickets();
      if (payload?.ticketId) {
        queryClient.invalidateQueries({ queryKey: ticketKeys.timeline(payload.ticketId) });
      }
    });
    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (payload) => {
      invalidateMessages(payload);
      invalidateTickets();
      queryClient.invalidateQueries({ queryKey: conversationKeys.all });
    });
    socket.on(SOCKET_EVENTS.MESSAGE_UPDATED, invalidateMessages);
    socket.on(SOCKET_EVENTS.CONVERSATION_NEW, invalidateTickets);

    return () => {
      socket.removeAllListeners();
      socket.io.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
      setStatus('disconnected');
    };
  }, [user, queryClient]);

  const value = useMemo<SocketContextValue>(
    () => ({
      socket: socketRef.current,
      status,
      connected: status === 'connected',
      joinTicket: (ticketId: string) => {
        socketRef.current?.emit('join:ticket', ticketId);
      },
      joinConversation: (conversationId: string) => {
        socketRef.current?.emit('join:conversation', conversationId);
      },
    }),
    [status],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
}
