import { z } from 'zod';
import { Sex } from '../../common/types/enums';

export const registerSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(7).max(20).optional(),
  age: z.coerce.number().int().min(0).max(120).optional(),
  sex: z.nativeEnum(Sex).optional(),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
