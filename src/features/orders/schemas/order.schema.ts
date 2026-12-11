import { z } from 'zod';

const KARACHI_PHONE_REGEX = /^(\+92|0)?3[0-9]{2}[-\s]?[0-9]{7}$/;

export const orderItemInputSchema = z.object({
  batchId: z.string().min(1),
  cutOptionId: z.string().min(1),
  weightGrams: z.number().int().min(250).max(20000),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.uuid(),
  customerName: z.string().trim().min(2, 'Please enter your full name.').max(100),
  customerPhone: z
    .string()
    .trim()
    .regex(KARACHI_PHONE_REGEX, 'Enter a valid Pakistani mobile number (e.g. 03001234567).'),
  deliveryZoneId: z.string().min(1, 'Please select your Karachi delivery area.'),
  deliveryAddress: z
    .string()
    .trim()
    .min(10, 'Please enter your complete street, block, or phase address.')
    .max(300),
  deliverySlot: z.string().trim().min(1, 'Select a delivery slot.'),
  paymentMethod: z.string().trim().min(1, 'Select a payment method.').max(60),
  notes: z.string().trim().max(300).optional(),
  items: z.array(orderItemInputSchema).min(1, 'Your catch basket is empty.'),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
