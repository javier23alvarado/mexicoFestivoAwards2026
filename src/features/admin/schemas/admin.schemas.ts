import { z } from 'zod';
import { MAX_CATEGORIES, isTreePosition, type TreePosition } from '@/types/awards.types';

export const ACCEPTED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'El nombre debe tener al menos 3 caracteres.')
    .max(80, 'El nombre no puede superar 80 caracteres.'),
  description: z
    .string()
    .trim()
    .max(180, 'La descripción no puede superar 180 caracteres.')
    .optional()
    .transform((v) => v ?? ''),
  position: z.coerce
    .number({ invalid_type_error: 'Selecciona una posición válida en el árbol.' })
    .int('La posición debe ser un número entero.')
    .min(1, 'La posición mínima es 1.')
    .max(MAX_CATEGORIES, `La posición máxima es ${MAX_CATEGORIES}.`)
    .refine(isTreePosition, 'Posición de esfera fuera de rango (1-10).')
    .transform((v): TreePosition => v),
  isOpen: z.boolean().default(true),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormValues = z.output<typeof categoryFormSchema>;

export const nomineePhotoSchema = z
  .custom<File>((value) => value instanceof File, {
    message: 'Debes seleccionar una fotografía del nominado.',
  })
  .refine(
    (file) =>
      (ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type),
    {
      message: 'Formato no permitido. Usa únicamente JPG, PNG o WebP.',
    }
  )
  .refine((file) => file.size <= MAX_IMAGE_SIZE_BYTES, {
    message: 'La imagen supera el límite máximo de 2 MB.',
  });

export const nomineeFormSchema = z.object({
  categoryId: z.string().min(1, 'Selecciona una categoría.'),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre del nominado debe tener al menos 2 caracteres.')
    .max(80, 'El nombre no puede superar 80 caracteres.'),
  subtitle: z
    .string()
    .trim()
    .max(120, 'La reseña breve no puede superar 120 caracteres.')
    .optional()
    .transform((v) => v ?? ''),
  photo: nomineePhotoSchema,
});

export type NomineeFormInput = z.input<typeof nomineeFormSchema>;
export type NomineeFormValues = z.output<typeof nomineeFormSchema>;
