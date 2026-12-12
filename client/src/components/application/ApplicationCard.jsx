import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/dateHelpers';

const compensationLabel = (compensation) => {
  if (!compensation?.amount) return null;
  return `${compensation.currency || ''} ${compensation.amount}${compensation.type ? ` · ${compensation.type}` : ''}`.trim();
};

const ApplicationCard = ({ application, onDelete, deletingId }) => {
  if (!application) return null;
  const compensation = compensationLabel(application.compensation);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-950">{application.company}</h3>
          <p className="truncate text-sm text-slate-600">{application.role}</p>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
        <div><dt className="font-semibold text-slate-500">Applied</dt><dd className="mt-0.5">{formatDate(application.appliedDate)}</dd></div>
        <div><dt className="font-semibold text-slate-500">Deadline</dt><dd className="mt-0.5">{formatDate(application.deadline)}</dd></div>
        <div><dt className="font-semibold text-slate-500">Follow-up</dt><dd className="mt-0.5">{formatDate(application.followUpDate)}</dd></div>
        <div><dt className="font-semibold text-slate-500">Compensation</dt><dd className="mt-0.5">{compensation || 'Not set'}</dd></div>
      </dl>

      {application.notes ? <p className="mt-3 line-clamp-3 text-sm text-slate-600">{application.notes}</p> : null}
      {application.link ? <a href={application.link} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline">View posting</a> : null}

      <div className="mt-4 flex gap-2">
        <Link to={`/applications/${application._id}/edit`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Edit</Link>
        {onDelete ? (
          <button type="button" disabled={deletingId === application._id} onClick={() => onDelete(application)} className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50">
            {deletingId === application._id ? 'Deleting...' : 'Delete'}
          </button>
        ) : null}
      </div>
    </article>
  );
};

export default ApplicationCard;
