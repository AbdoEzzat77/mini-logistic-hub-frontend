import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(50, 'Username must not exceed 50 characters.'),
  email: z.string()
    .trim()
    .email('Please enter a valid email address.')
    .toLowerCase(),
  password: z.string()
    .min(6, 'Password must be at least 6 characters.')
    .max(128, 'Password must not exceed 128 characters.'),
}).strict();
