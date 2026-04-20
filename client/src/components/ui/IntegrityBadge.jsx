import { ShieldCheck, ShieldAlert, Loader2, Link2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

const STATES = {
  VERIFIED:   { icon: ShieldCheck, label: 'Verified',    color: 'text-green-700',  bg: 'bg-green-50 border-green-200' },
  TAMPERED:   { icon: ShieldAlert, label: 'Tampered',    color: 'text-red-700',    bg: 'bg-red-50 border-red-200' },
  PENDING:    { icon: Loader2,     label: 'Pending',     color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-200' },
  ANCHORED:   { icon: Link2,       label: 'Anchored',    color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200' },
  NOT_HASHED: { icon: Loader2,     label: 'Not Hashed',  color: 'text-gray-500',   bg: 'bg-gray-50 border-gray-200' },
  HASH_ONLY:  { icon: ShieldCheck, label: 'Hash Valid',  color: 'text-green-700',  bg: 'bg-green-50 border-green-200' },
};

export function IntegrityBadge({ status = 'PENDING', hash }) {
  const config = STATES[status] || STATES.PENDING;
  const Icon = config.icon;

  return (
    <motion.div
      className={clsx('flex flex-col items-center gap-2 p-4 rounded-xl border', config.bg)}
      animate={status === 'TAMPERED' ? { x: [0, -4, 4, -4, 0] } : {}}
      transition={{ duration: 0.4 }}
    >
      <Icon
        className={clsx('w-8 h-8', config.color, status === 'PENDING' && 'animate-spin')}
        strokeWidth={1.5}
      />
      <span className={clsx('text-sm font-semibold', config.color)}>{config.label}</span>
      {hash && (
        <span className="text-xs text-gray-400 font-mono">
          {hash.slice(0, 10)}...{hash.slice(-8)}
        </span>
      )}
    </motion.div>
  );
}
