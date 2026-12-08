import { z } from 'zod';

export const castVoteSchema = z.object({
  categoryId: z.string().min(1, 'Categoría requerida.'),
  nomineeId: z.string().min(1, 'Selecciona una de las opciones registradas antes de votar.'),
});

export type CastVoteValues = z.infer<typeof castVoteSchema>;
