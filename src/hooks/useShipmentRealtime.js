import { useCallback, useEffect, useMemo, useState } from 'react';
import { playNotificationSound } from '../utils/notificationSound';
import { useSocket } from './useSocket';

const NOTIFICATION_DURATION = 4000;
const SHIPMENT_CREATED_EVENT = 'shipment:created';
const SHIPMENT_UPDATED_EVENT = 'shipment:updated';

const getShipmentId = (shipment) => shipment._id || shipment.id;

const upsertShipment = (shipments, incomingShipment) => {
  const incomingId = getShipmentId(incomingShipment);
  const exists = shipments.some((shipment) => getShipmentId(shipment) === incomingId);

  if (!exists) return [incomingShipment, ...shipments];

  return shipments.map((shipment) => (
    getShipmentId(shipment) === incomingId ? incomingShipment : shipment
  ));
};

const getNotificationMessage = (action, shipment) => (
  `Shipment ${shipment.shipmentNumber || ''} was ${action}.`
);

export const useShipmentRealtime = (setShipments) => {
  const { connectionError, isConnected, socket } = useSocket();
  const [notification, setNotification] = useState('');

  const clearNotification = useCallback(() => {
    setNotification('');
  }, []);

  const applyShipmentEvent = useCallback((shipment, action) => {
    setShipments((currentShipments) => upsertShipment(currentShipments, shipment));
    setNotification(getNotificationMessage(action, shipment));
    playNotificationSound().catch(() => undefined);
  }, [setShipments]);

  const handleShipmentCreated = useCallback((shipment) => {
    applyShipmentEvent(shipment, 'created');
  }, [applyShipmentEvent]);

  const handleShipmentUpdated = useCallback((shipment) => {
    applyShipmentEvent(shipment, 'updated');
  }, [applyShipmentEvent]);

  useEffect(() => {
    socket.on(SHIPMENT_CREATED_EVENT, handleShipmentCreated);
    socket.on(SHIPMENT_UPDATED_EVENT, handleShipmentUpdated);

    return () => {
      socket.off(SHIPMENT_CREATED_EVENT, handleShipmentCreated);
      socket.off(SHIPMENT_UPDATED_EVENT, handleShipmentUpdated);
    };
  }, [handleShipmentCreated, handleShipmentUpdated, socket]);

  useEffect(() => {
    if (!notification) return undefined;

    const timeoutId = window.setTimeout(clearNotification, NOTIFICATION_DURATION);
    return () => window.clearTimeout(timeoutId);
  }, [clearNotification, notification]);

  return useMemo(() => ({
    clearNotification,
    connectionError,
    isConnected,
    notification,
  }), [clearNotification, connectionError, isConnected, notification]);
};
