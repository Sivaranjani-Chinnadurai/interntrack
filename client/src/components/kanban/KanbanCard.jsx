import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/dateHelpers';

const KanbanCard = ({ application }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: application._id });

  return (
    <article
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`cursor-grab rounded-xl border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing ${isDragging ? 'opacity-50 ring-2 ring-emerald-400' : ''}`}
      aria-label={`${application.company} ${application.role}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-slate-950">{application.company}</h4>
          <p className="truncate text-xs text-slate-600">{application.role}</p>
        </div>
        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">Drag</span>
      </div>
      <div className="mt-3 space-y-1 text-[11px] text-slate-500">
        <p>Applied: {formatDate(application.appliedDate)}</p>
        {application.deadline ? <p>Deadline: {formatDate(application.deadline)}</p> : null}
        {application.followUpDate ? <p>Follow-up: {formatDate(application.followUpDate)}</p> : null}
      </div>
      {application.link ? <a href={application.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="mt-2 inline-block text-xs font-medium text-emerald-700 hover:underline">Posting</a> : null}
      <Link to={`/applications/${application._id}/edit`} onClick={(e) => e.stopPropagation()} className="mt-2 block text-xs font-medium text-slate-600 hover:text-slate-950 hover:underline">Edit details</Link>
    </article>
  );
};

export default KanbanCard;
