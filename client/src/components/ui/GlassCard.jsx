import { clsx } from 'clsx';

export function GlassCard({ children, className, hover = true }) {
  return (
    <div className={clsx(
      'bg-white border border-gray-200 rounded-xl shadow-sm',
      hover && 'transition-all duration-200 hover:shadow-md hover:border-gray-300',
      className
    )}>
      {children}
    </div>
  );
}
