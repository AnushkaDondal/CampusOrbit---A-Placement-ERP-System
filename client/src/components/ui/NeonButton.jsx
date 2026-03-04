import { clsx } from 'clsx';

export function NeonButton({ children, onClick, type = 'button', variant = 'primary', disabled, className }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'px-4 py-2.5 rounded-lg font-medium text-sm transition-colors duration-150',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'primary' && 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800',
        variant === 'secondary' && 'border border-indigo-600 text-indigo-600 hover:bg-indigo-50 bg-white',
        variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
        className
      )}
    >
      {children}
    </button>
  );
}
