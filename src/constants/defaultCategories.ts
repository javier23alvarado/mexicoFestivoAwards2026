import type { TreePosition } from '@/types/awards.types';

export interface DefaultCategorySeed {
  id: string;
  position: TreePosition;
  name: string;
  description: string;
}

/**
 * Official 23 categories for MexicoFestivo Awards 2026.
 * Deterministic IDs (`cat-01` .. `cat-23`) guarantee idempotent seeding in Cloud Firestore.
 */
export const DEFAULT_CATEGORIES: readonly DefaultCategorySeed[] = [
  {
    id: 'cat-01',
    position: 1,
    name: 'Bailarina del año',
    description: 'Reconocimiento máximo a la bailarina que brilló todo el 2026.',
  },
  {
    id: 'cat-02',
    position: 2,
    name: 'Bailarín del año',
    description: 'Reconocimiento máximo al bailarín más destacado de la temporada.',
  },
  {
    id: 'cat-03',
    position: 3,
    name: 'Mejor presencia escénica',
    description: 'Quien ilumina el escenario desde el primer segundo.',
  },
  {
    id: 'cat-04',
    position: 4,
    name: 'Mejor ejecución de pasos',
    description: 'Técnica, precisión y limpieza en cada coreografía.',
  },
  {
    id: 'cat-05',
    position: 5,
    name: 'El corazón nuevo del ballet',
    description: 'El nuevo integrante que conquistó al grupo con su entrega.',
  },
  {
    id: 'cat-06',
    position: 6,
    name: 'El más entusiasta',
    description: 'Energía inagotable en cada ensayo y presentación.',
  },
  {
    id: 'cat-07',
    position: 7,
    name: 'La más impuntual',
    description: 'Llegar justo cuando empieza el estiramiento ya es tradición.',
  },
  {
    id: 'cat-08',
    position: 8,
    name: 'La más puntual',
    description: 'Siempre lista antes de que se abra el salón.',
  },
  {
    id: 'cat-09',
    position: 9,
    name: 'La caída del año',
    description: 'El tropiezo más épico e inolvidable del escenario o ensayo.',
  },
  {
    id: 'cat-10',
    position: 10,
    name: 'La mamá del año',
    description: 'Apoyo incondicional, porras y cariño en cada función.',
  },
  {
    id: 'cat-11',
    position: 11,
    name: 'El que más faltó a clases',
    description: 'Se le vio más en los mensajes del grupo que en el salón.',
  },
  {
    id: 'cat-12',
    position: 12,
    name: 'Influencer del año',
    description: 'Reels, fotos, historias y contenido viral del ballet.',
  },
  {
    id: 'cat-13',
    position: 13,
    name: 'El más coqueto',
    description: 'Carisma, sonrisas y miradas dentro y fuera del escenario.',
  },
  {
    id: 'cat-14',
    position: 14,
    name: 'El más escandaloso',
    description: 'Su voz y risas se escuchan antes de cruzar la puerta.',
  },
  {
    id: 'cat-15',
    position: 15,
    name: 'Mejor maquillaje',
    description: 'Arte, brillo y perfección impecable para cada presentación.',
  },
  {
    id: 'cat-16',
    position: 16,
    name: 'El más organizado',
    description: 'Vestuario impecable, horarios claros y todo bajo control.',
  },
  {
    id: 'cat-17',
    position: 17,
    name: 'El más olvidadizo',
    description: 'Siempre falta un zapato, un tocado o el paso final.',
  },
  {
    id: 'cat-18',
    position: 18,
    name: 'El más querido',
    description: 'El abrazo favorito y el cariño unánime de todo el ballet.',
  },
  {
    id: 'cat-19',
    position: 19,
    name: 'El más callado',
    description: 'Habla poco, pero deja que su baile lo diga todo.',
  },
  {
    id: 'cat-20',
    position: 20,
    name: 'El más sociable',
    description: 'Amigo de todos, alma de las convivencias y giras.',
  },
  {
    id: 'cat-21',
    position: 21,
    name: 'El más dramático',
    description: 'Cada ensayo merece su propio Óscar de actuación.',
  },
  {
    id: 'cat-22',
    position: 22,
    name: 'El más alegre',
    description: 'Contagia sonrisas y buen humor en cualquier momento.',
  },
  {
    id: 'cat-23',
    position: 23,
    name: 'La mejor boda',
    description: 'La celebración más memorable, festiva e inolvidable del año.',
  },
] as const;
