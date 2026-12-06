import { motion } from 'framer-motion';

interface BokehOrb {
  id: number;
  size: number;
  left: string;
  top: string;
  color: string;
  duration: number;
  delay: number;
}

const BOKEH_ORBS: readonly BokehOrb[] = [
  { id: 1, size: 220, left: '6%', top: '8%', color: 'rgba(243, 229, 171, 0.36)', duration: 11, delay: 0 },
  { id: 2, size: 160, left: '84%', top: '12%', color: 'rgba(212, 175, 55, 0.22)', duration: 14, delay: 1.4 },
  { id: 3, size: 120, left: '22%', top: '34%', color: 'rgba(229, 211, 179, 0.38)', duration: 9, delay: 0.7 },
  { id: 4, size: 260, left: '72%', top: '48%', color: 'rgba(243, 229, 171, 0.28)', duration: 15, delay: 2.1 },
  { id: 5, size: 95, left: '12%', top: '68%', color: 'rgba(212, 175, 55, 0.18)', duration: 10, delay: 1.2 },
  { id: 6, size: 190, left: '88%', top: '76%', color: 'rgba(229, 211, 179, 0.32)', duration: 13, delay: 0.4 },
  { id: 7, size: 70, left: '48%', top: '18%', color: 'rgba(243, 229, 171, 0.42)', duration: 8, delay: 1.8 },
];

export function AmbientBokeh() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-beach-gala"
      aria-hidden="true"
    >
      {BOKEH_ORBS.map((orb) => (
        <motion.div
          key={orb.id}
          initial={{ opacity: 0.4, scale: 0.95, y: 0 }}
          animate={{
            opacity: [0.35, 0.72, 0.35],
            scale: [0.95, 1.08, 0.95],
            y: [0, -18, 0],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            width: orb.size,
            height: orb.size,
            left: orb.left,
            top: orb.top,
            background: `radial-gradient(circle, ${orb.color} 0%, transparent 70%)`,
          }}
          className="absolute rounded-full blur-2xl"
        />
      ))}
    </div>
  );
}
