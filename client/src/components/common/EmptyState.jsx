import React from 'react';

const EmptyState = ({ title, message, action }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {message ? <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">{message}</p> : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export default EmptyState;
