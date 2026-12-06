import { motion } from 'framer-motion';

export function TreeStar() {
  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Radial ambient halo */}
      <motion.div
        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-24 w-24 rounded-full bg-gold-300/60 blur-xl"
      />

      {/* Star SVG */}
      <motion.div
        initial={{ scale: 0.7, rotate: -15, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16 }}
        className="relative z-10"
      >
        <svg
          width="68"
          height="68"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_18px_rgba(212,175,55,0.65)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="star-gold-grad" x1="12" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF6F0" />
              <stop offset="32%" stopColor="#F3E5AB" />
              <stop offset="68%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#B89225" />
            </linearGradient>
          </defs>
          <path
            d="M32 3L38.8 21.8L58.5 23L43.2 35.4L48.2 54.6L32 43.8L15.8 54.6L20.8 35.4L5.5 23L25.2 21.8L32 3Z"
            fill="url(#star-gold-grad)"
            stroke="#B89225"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="4.5" fill="#FAF6F0" fillOpacity="0.85" />
        </svg>
      </motion.div>
    </div>
  );
}
