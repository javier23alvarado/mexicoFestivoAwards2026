import { z } from 'zod';

export const COUNTRY_CODES = [
  { code: '+52', label: 'MX (+52)', flag: '🇲🇽' },
  { code: '+1', label: 'US/CA (+1)', flag: '🇺🇸' },
  { code: '+34', label: 'ES (+34)', flag: '🇪🇸' },
  { code: '+57', label: 'CO (+57)', flag: '🇨🇴' },
  { code: '+54', label: 'AR (+54)', flag: '🇦🇷' },
] as const;

export const phoneRequestSchema = z.object({
  countryCode: z
    .string()
    .regex(/^\+\d{1,3}$/, 'Selecciona una lada internacional válida.'),
  localNumber: z
    .string()
    .transform((val) => val.replace(/[\s\-()]/g, ''))
    .refine((val) => /^\d{10}$/.test(val), {
      message: 'Ingresa un número celular válido de 10 dígitos.',
    }),
});

export type PhoneRequestInput = z.input<typeof phoneRequestSchema>;
export type PhoneRequestValues = z.output<typeof phoneRequestSchema>;

export const otpVerificationSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'El código SMS debe contener exactamente 6 dígitos.'),
});

export type OtpVerificationValues = z.infer<typeof otpVerificationSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Ingresa un correo electrónico válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

export type AdminLoginValues = z.infer<typeof adminLoginSchema>;
