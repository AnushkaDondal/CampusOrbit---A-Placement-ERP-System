import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Loader2, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useVerification } from '../../hooks/useVerification';
import { NeonButton } from './NeonButton';

export function VerificationWidget({ entityType, entityId }) {
  const { verify, steps, status, isVerifying } = useVerification();

  const stepLabels = ['Recomputing hash...', 'Checking Merkle tree...', 'Verifying on-chain...', 'Validating signature...'];

  return (
    <div className="p-4 rounded-xl border border-gray-200 space-y-4">
      {!isVerifying && !status && (
        <NeonButton onClick={() => verify(entityType, entityId)}>
          Verify Integrity
        </NeonButton>
      )}

      {(isVerifying || steps.length > 0) && (
        <div className="space-y-3">
          {stepLabels.map((label, i) => {
            const step = steps[i];
            return (
              <motion.div
                key={i}
                className="flex items-center gap-3 text-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: step || isVerifying && i === steps.length ? 1 : 0.3, x: 0 }}
              >
                {step ? (
                  step.valid !== false ? <Check className="w-4 h-4 text-verified" /> : <X className="w-4 h-4 text-tampered" />
                ) : i === steps.length && isVerifying ? (
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-gray-200" />
                )}
                <span className="text-gray-600">{label}</span>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className={`flex items-center gap-3 p-4 rounded-xl ${status === 'VERIFIED' ? 'bg-verified/10 border border-verified/30' : 'bg-tampered/10 border border-tampered/30'}`}
          >
            {status === 'VERIFIED'
              ? <ShieldCheck className="w-8 h-8 text-verified" />
              : <ShieldAlert className="w-8 h-8 text-tampered" />
            }
            <div>
              <div className={`font-bold text-lg ${status === 'VERIFIED' ? 'text-verified' : 'text-tampered'}`}>{status}</div>
              <div className="text-xs text-gray-400">
                {status === 'VERIFIED' ? 'Record integrity confirmed on blockchain' : 'Record may have been tampered with'}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
