import React from 'react';

const Spinner = ({ label = 'Loading...' }) => (
  <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-600" role="status" aria-live="polite">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
    <span>{label}</span>
  </div>
);

export default Spinner;
