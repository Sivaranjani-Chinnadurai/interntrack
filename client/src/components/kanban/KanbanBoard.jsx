import React, { useMemo, useState } from 'react';
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import { STATUSES } from '../../utils/constants';
import { getApiErrorMessage } from '../../api/axiosInstance';

const KanbanBoard = ({ applications = [], onStatusChange, onError }) => {
  const [activeApplication, setActiveApplication] = useState(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const grouped = useMemo(() => STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter((item) => item.status === status);
    return acc;
  }, {}), [applications]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveApplication(null);
    if (!over || active.id === over.id) return;

    const application = applications.find((item) => item._id === active.id);
    if (!application) return;
    const targetStatus = STATUSES.includes(over.id)
      ? over.id
      : applications.find((item) => item._id === over.id)?.status;

    if (!targetStatus || targetStatus === application.status) return;

    try {
      await onStatusChange(application._id, targetStatus);
    } catch (error) {
      onError?.(getApiErrorMessage(error, 'Unable to move this application.'));
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={(e) => setActiveApplication(applications.find((item) => item._id === e.active.id) || null)} onDragEnd={handleDragEnd} onDragCancel={() => setActiveApplication(null)}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => <KanbanColumn key={status} status={status} applications={grouped[status] || []} />)}
      </div>
      <DragOverlay>
        {activeApplication ? (
          <div className="w-64 rounded-xl border border-emerald-300 bg-white p-3 shadow-xl">
            <p className="truncate text-sm font-semibold">{activeApplication.company}</p>
            <p className="truncate text-xs text-slate-600">{activeApplication.role}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default KanbanBoard;
