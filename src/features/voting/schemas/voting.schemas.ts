import { z } from 'zod';

export const castVoteSchema = z
  .object({
    categoryId: z.string().min(1, 'Categoría requerida.'),
    nomineeId: z.string().optional(),
    customNomineeName: z
      .string()
      .trim()
      .max(80, 'El nombre no puede superar 80 caracteres.')
      .optional(),
  })
  .refine(
    (data) =>
      Boolean(data.nomineeId && data.nomineeId.length > 0) ||
      Boolean(data.customNomineeName && data.customNomineeName.trim().length >= 2),
    {
      message: 'Selecciona un nominado o escribe tu propuesta (mínimo 2 caracteres).',
      path: ['nomineeId'],
    }
  );

export type CastVoteValues = z.infer<typeof castVoteSchema>;
