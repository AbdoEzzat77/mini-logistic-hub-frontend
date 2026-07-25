import { useEffect, useMemo, useRef, useState } from 'react';
import { refreshAuthRequest } from '../api/auth';
import { socket } from '../api/socket';
import { useAuth } from '../hooks/useAuth';
import { SocketContext } from './socketContext';

export function SocketProvider({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [connectionError, setConnectionError] = useState('');
  const [isConnected, setIsConnected] = useState(socket.connected);
  const isRefreshing = useRef(false);

  useEffect(() => {
    const handleConnect = () => {
      setConnectionError('');
      setIsConnected(true);
    };
    const handleConnectError = async (error) => {
      setConnectionError(error.message || 'Real-time connection failed.');
      setIsConnected(false);

      if (
        error.data?.statusCode !== 401
        || !isAuthenticated
        || isRefreshing.current
      ) {
        return;
      }

      isRefreshing.current = true;

      try {
        await refreshAuthRequest();
        socket.connect();
      } catch {
        setConnectionError('Your session has expired. Please sign in again.');
      } finally {
        isRefreshing.current = false;
      }
    };
    const handleDisconnect = () => {
      setIsConnected(false);
    };

    socket.on('connect', handleConnect);
    socket.on('connect_error', handleConnectError);
    socket.on('disconnect', handleDisconnect);

    if (!isLoading && isAuthenticated) {
      socket.connect();
    } else if (!isLoading) {
      socket.disconnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('connect_error', handleConnectError);
      socket.off('disconnect', handleDisconnect);
    };
  }, [isAuthenticated, isLoading]);

  useEffect(() => () => {
    socket.disconnect();
  }, []);

  const value = useMemo(() => ({
    connectionError,
    isConnected,
    socket,
  }), [connectionError, isConnected]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
