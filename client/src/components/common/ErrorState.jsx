import React from 'react';

const ErrorState = ({ message, onRetry }) => (
  <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center" role="alert">
    <h3 className="font-semibold text-rose-900">Something went wrong</h3>
    <p className="mt-2 text-sm text-rose-700">{message || 'Please try again.'}</p>
    {onRetry ? (
      <button type="button" onClick={onRetry} className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700">
        Try again
      </button>
    ) : null}
  </div>
);

export default ErrorState;
