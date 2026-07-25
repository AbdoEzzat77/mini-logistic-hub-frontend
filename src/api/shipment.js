import { api } from './axios';

export const getShipmentsRequest = () => {
  return api.get('/api/shipments');
};

export const createShipmentRequest = (shipmentData) => {
  return api.post('/api/shipments', shipmentData);
};

export const updateShipmentStatusRequest = (id, status) => {
  return api.patch(`/api/shipments/${id}/status`, { status });
};
