import { z } from 'zod';

const objectIdSchema = z.string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, 'Assigned driver must have a valid identifier.');

export const createShipmentSchema = z.object({
  shipmentNumber: z.string()
    .trim()
    .min(3, 'Shipment number must be at least 3 characters.')
    .max(100, 'Shipment number must not exceed 100 characters.')
    .regex(/^[a-z\d]+$/i, 'Shipment number may contain only letters and numbers.'),
  pickupAddress: z.string()
    .trim()
    .min(5, 'Pickup address must be at least 5 characters.')
    .max(500, 'Pickup address must not exceed 500 characters.'),
  deliveryAddress: z.string()
    .trim()
    .min(5, 'Delivery address must be at least 5 characters.')
    .max(500, 'Delivery address must not exceed 500 characters.'),
  assignedDriver: objectIdSchema.optional(),
}).strict();
