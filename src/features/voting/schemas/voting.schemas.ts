import { z } from 'zod';

export const castVoteSchema = z.object({
  categoryId: z.string().min(1, 'Categoría requerida.'),
  nomineeId: z.string().min(1, 'Debes seleccionar un nominado antes de votar.'),
});

export type CastVoteValues = z.infer<typeof castVoteSchema>;
