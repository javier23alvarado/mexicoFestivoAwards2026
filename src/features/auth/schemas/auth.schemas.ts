import { z } from 'zod';

export const adminLoginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'Ingresa tu usuario de administrador.'),
  password: z.string().min(6, 'Ingresa tu contraseña de administrador.'),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
