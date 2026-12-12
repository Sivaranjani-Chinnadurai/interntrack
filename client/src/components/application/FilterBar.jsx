import React from 'react';
import { STATUSES } from '../../utils/constants';

const FilterBar = ({ search, status, sort, onSearchChange, onStatusChange, onSortChange }) => (
  <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
    <label className="text-sm font-medium text-slate-700">
      Search
      <input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="Company, role, or notes" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
    </label>
    <label className="text-sm font-medium text-slate-700">
      Status
      <select value={status} onChange={(e) => onStatusChange(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
        <option value="">All statuses</option>
        {STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </label>
    <label className="text-sm font-medium text-slate-700">
      Sort
      <select value={sort} onChange={(e) => onSortChange(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
        <option value="appliedDate">Applied date</option>
        <option value="deadline">Deadline</option>
        <option value="newest">Newest added</option>
      </select>
    </label>
  </div>
);

export default FilterBar;
