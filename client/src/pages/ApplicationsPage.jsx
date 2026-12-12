import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApplicationCard from '../components/application/ApplicationCard';
import FilterBar from '../components/application/FilterBar';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Spinner from '../components/common/Spinner';
import { deleteApplication, fetchApplications } from '../api/applicationApi';
import { getApiErrorMessage } from '../api/axiosInstance';

const ApplicationsPage = () => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('appliedDate');
  const [page, setPage] = useState(1);
  const limit = 12;
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplications({ search: search || undefined, status: status || undefined, sort, page, limit });
      setApplications(data.applications || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(load, search ? 350 : 0);
    return () => window.clearTimeout(timer);
  }, [load, search]);

  const handleDelete = async (application) => {
    if (!window.confirm(`Delete ${application.company} — ${application.role}?`)) return;
    setDeletingId(application._id);
    setNotice('');
    try {
      await deleteApplication(application._id);
      setNotice('Application deleted.');
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete this application.'));
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Applications</h1>
          <p className="mt-1 text-sm text-slate-600">{total} result{total === 1 ? '' : 's'} found</p>
        </div>
        <Link to="/applications/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Add application</Link>
      </div>

      <FilterBar
        search={search}
        status={status}
        sort={sort}
        onSearchChange={(value) => { setSearch(value); setPage(1); }}
        onStatusChange={(value) => { setStatus(value); setPage(1); }}
        onSortChange={(value) => { setSort(value); setPage(1); }}
      />

      {notice ? <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p> : null}
      {error ? <div className="mt-4"><ErrorState message={error} onRetry={load} /></div> : null}

      <div className="mt-6">
        {loading ? <Spinner label="Loading applications..." /> : applications.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {applications.map((application) => <ApplicationCard key={application._id} application={application} onDelete={handleDelete} deletingId={deletingId} />)}
          </div>
        ) : !error ? (
          <EmptyState title="No applications match your filters" message="Try a different search term or status, or add a new application." action={<Link to="/applications/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Add application</Link>} />
        ) : null}
      </div>

      {pages > 1 ? (
        <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
          <button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-50">Previous</button>
          <span className="text-sm text-slate-600">Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((current) => Math.min(pages, current + 1))} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-50">Next</button>
        </nav>
      ) : null}
    </section>
  );
};

export default ApplicationsPage;
