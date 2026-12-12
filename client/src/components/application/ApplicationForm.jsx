import React, { useEffect, useState } from 'react';
import { COMPENSATION_TYPES, CURRENCIES, STATUSES } from '../../utils/constants';
import { toDateInputValue } from '../../utils/dateHelpers';
import { validateApplicationForm } from '../../utils/validation';

const emptyForm = {
  company: '',
  role: '',
  link: '',
  status: 'Wishlist',
  appliedDate: new Date().toISOString().slice(0, 10),
  deadline: '',
  followUpDate: '',
  notes: '',
  compensationAmount: '',
  compensationCurrency: 'USD',
  compensationType: 'Other',
};

const toFormValues = (application) => application ? {
  company: application.company || '',
  role: application.role || '',
  link: application.link || '',
  status: application.status || 'Wishlist',
  appliedDate: toDateInputValue(application.appliedDate),
  deadline: toDateInputValue(application.deadline),
  followUpDate: toDateInputValue(application.followUpDate),
  notes: application.notes || '',
  compensationAmount: application.compensation?.amount ?? '',
  compensationCurrency: application.compensation?.currency || 'USD',
  compensationType: application.compensation?.type || 'Other',
} : emptyForm;

const toPayload = (values) => {
  const payload = {
    company: values.company.trim(),
    role: values.role.trim(),
    link: values.link.trim(),
    status: values.status,
    appliedDate: values.appliedDate ? new Date(values.appliedDate).toISOString() : undefined,
    deadline: values.deadline ? new Date(values.deadline).toISOString() : null,
    followUpDate: values.followUpDate ? new Date(values.followUpDate).toISOString() : null,
    notes: values.notes.trim(),
  };

  if (values.compensationAmount !== '') {
    payload.compensation = {
      amount: Number(values.compensationAmount),
      currency: values.compensationCurrency,
      type: values.compensationType,
    };
  } else {
    payload.compensation = null;
  }
  return payload;
};

const ApplicationForm = ({ initialApplication, onSubmit, submitting = false, submitLabel = 'Save application' }) => {
  const [values, setValues] = useState(() => toFormValues(initialApplication));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(toFormValues(initialApplication));
  }, [initialApplication]);

  const set = (field, value) => setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const candidate = {
      ...values,
      compensation: { amount: values.compensationAmount },
    };
    const nextErrors = validateApplicationForm(candidate);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    await onSubmit(toPayload(values));
  };

  const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Company *
          <input aria-label="Company" value={values.company} onChange={(e) => set('company', e.target.value)} className={inputClass} />
          {errors.company ? <span className="mt-1 block text-sm text-rose-600">{errors.company}</span> : null}
        </label>
        <label className="text-sm font-medium text-slate-700">Role *
          <input aria-label="Role" value={values.role} onChange={(e) => set('role', e.target.value)} className={inputClass} />
          {errors.role ? <span className="mt-1 block text-sm text-rose-600">{errors.role}</span> : null}
        </label>
      </div>

      <label className="block text-sm font-medium text-slate-700">Job posting link
        <input aria-label="Job posting link" value={values.link} onChange={(e) => set('link', e.target.value)} placeholder="https://..." className={inputClass} />
        {errors.link ? <span className="mt-1 block text-sm text-rose-600">{errors.link}</span> : null}
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium text-slate-700">Status
          <select aria-label="Status" value={values.status} onChange={(e) => set('status', e.target.value)} className={inputClass}>
            {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">Applied date
          <input aria-label="Applied date" type="date" value={values.appliedDate} onChange={(e) => set('appliedDate', e.target.value)} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-slate-700">Deadline
          <input aria-label="Deadline" type="date" value={values.deadline} onChange={(e) => set('deadline', e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Follow-up date
          <input aria-label="Follow-up date" type="date" value={values.followUpDate} onChange={(e) => set('followUpDate', e.target.value)} className={inputClass} />
        </label>
        <label className="text-sm font-medium text-slate-700">Notes
          <textarea aria-label="Notes" value={values.notes} onChange={(e) => set('notes', e.target.value)} rows="3" className={inputClass} />
        </label>
      </div>

      <fieldset className="rounded-xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-semibold text-slate-800">Compensation</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">Amount
            <input aria-label="Compensation amount" type="number" min="0" step="any" value={values.compensationAmount} onChange={(e) => set('compensationAmount', e.target.value)} className={inputClass} />
            {errors['compensation.amount'] ? <span className="mt-1 block text-sm text-rose-600">{errors['compensation.amount']}</span> : null}
          </label>
          <label className="text-sm font-medium text-slate-700">Currency
            <select aria-label="Compensation currency" value={values.compensationCurrency} onChange={(e) => set('compensationCurrency', e.target.value)} className={inputClass}>
              {CURRENCIES.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">Type
            <select aria-label="Compensation type" value={values.compensationType} onChange={(e) => set('compensationType', e.target.value)} className={inputClass}>
              {COMPENSATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
        </div>
      </fieldset>

      <button disabled={submitting} type="submit" className="rounded-lg bg-slate-900 px-5 py-2.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
};

export default ApplicationForm;
