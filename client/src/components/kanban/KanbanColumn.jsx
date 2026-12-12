import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanCard from './KanbanCard';
import { STATUS_STYLES } from '../../utils/constants';

const KanbanColumn = ({ status, applications }) => {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section ref={setNodeRef} className={`flex min-h-64 w-72 shrink-0 flex-col rounded-2xl border p-3 ${isOver ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-slate-100/70'}`} aria-label={`${status} column`}>
      <header className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-sm font-bold text-slate-900">{status}</h3>
        <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>{applications.length}</span>
      </header>
      <SortableContext items={applications.map((item) => item._id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-1 flex-col gap-2">
          {applications.length ? applications.map((application) => <KanbanCard key={application._id} application={application} />) : (
            <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-500">Drop applications here</p>
          )}
        </div>
      </SortableContext>
    </section>
  );
};

export default KanbanColumn;
