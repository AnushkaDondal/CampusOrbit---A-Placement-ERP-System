import { clsx } from 'clsx';

const STATUS_CONFIG = {
  applied:     { label: 'Applied',     color: 'bg-gray-100 text-gray-700 border-gray-200' },
  eligible:    { label: 'Eligible',    color: 'bg-green-100 text-green-800 border-green-200' },
  ineligible:  { label: 'Ineligible',  color: 'bg-red-100 text-red-700 border-red-200' },
  shortlisted: { label: 'Shortlisted', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  'in-round':  { label: 'In Round',    color: 'bg-amber-100 text-amber-800 border-amber-200' },
  selected:    { label: 'Selected',    color: 'bg-green-100 text-green-800 border-green-200' },
  rejected:    { label: 'Rejected',    color: 'bg-red-100 text-red-700 border-red-200' },
  'on-hold':   { label: 'On Hold',     color: 'bg-amber-100 text-amber-800 border-amber-200' },
  open:        { label: 'Open',        color: 'bg-green-100 text-green-800 border-green-200' },
  draft:       { label: 'Draft',       color: 'bg-gray-100 text-gray-500 border-gray-200' },
  completed:   { label: 'Completed',   color: 'bg-blue-100 text-blue-800 border-blue-200' },
  cancelled:   { label: 'Cancelled',   color: 'bg-red-100 text-red-700 border-red-200' },
};

export function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || { label: status, color: 'bg-gray-100 text-gray-600 border-gray-200' };
  return (
    <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-medium border', config.color)}>
      {config.label}
    </span>
  );
}
