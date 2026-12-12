import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import KanbanBoard from '../components/kanban/KanbanBoard';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Spinner from '../components/common/Spinner';
import { fetchApplications, fetchStats, updateApplicationStatus } from '../api/applicationApi';
import { getApiErrorMessage } from '../api/axiosInstance';
import { formatDate } from '../utils/dateHelpers';

const DashboardPage = () => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [applicationData, statsData] = await Promise.all([
        fetchApplications({ limit: 100, page: 1 }),
        fetchStats(),
      ]);
      setApplications(applicationData.applications || []);
      setStats(statsData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const handleStatusChange = useCallback(async (id, status) => {
    const previous = applications;
    setApplications((current) => current.map((item) => (item._id === id ? { ...item, status } : item)));
    try {
      const updated = await updateApplicationStatus(id, status);
      setApplications((current) => current.map((item) => (item._id === id ? updated : item)));
      fetchStats().then(setStats).catch(() => {});
    } catch (err) {
      setApplications(previous);
      throw err;
    }
  }, [applications]);

  const deadlines = useMemo(() => stats?.upcomingDeadlines || [], [stats]);
  const followups = useMemo(() => stats?.dueFollowups || [], [stats]);

  if (loading) return <Spinner label="Loading dashboard..." />;

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Application pipeline</h1>
          <p className="mt-1 text-sm text-slate-600">Drag cards between columns to update progress.</p>
        </div>
        <Link to="/applications/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Add application</Link>
      </div>

      {error ? <div className="mb-5"><ErrorState message={error} onRetry={loadDashboard} /></div> : null}

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="deadlines-heading">
          <h2 id="deadlines-heading" className="font-semibold text-slate-950">Upcoming deadlines</h2>
          {deadlines.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {deadlines.map((item) => <li key={item._id} className="flex justify-between gap-3"><span className="truncate">{item.company} — {item.role}</span><span className="shrink-0 font-medium text-rose-700">{formatDate(item.deadline)}</span></li>)}
            </ul>
          ) : <p className="mt-3 text-sm text-slate-500">No deadlines in the next 30 days.</p>}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="followups-heading">
          <h2 id="followups-heading" className="font-semibold text-slate-950">Follow-ups due</h2>
          {followups.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {followups.map((item) => <li key={item._id} className="flex justify-between gap-3"><span className="truncate">{item.company} — {item.role}</span><span className="shrink-0 font-medium text-amber-700">{formatDate(item.followUpDate)}</span></li>)}
            </ul>
          ) : <p className="mt-3 text-sm text-slate-500">No follow-ups due in the next 30 days.</p>}
        </section>
      </div>

      {!applications.length && !error ? (
        <EmptyState
          title="No applications yet"
          message="Add your first internship or job application to start building your pipeline."
          action={<Link to="/applications/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Add application</Link>}
        />
      ) : (
        <KanbanBoard applications={applications} onStatusChange={handleStatusChange} onError={setError} />
      )}
    </section>
  );
};

export default DashboardPage;
