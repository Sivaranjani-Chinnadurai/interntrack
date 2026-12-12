import React, { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Spinner from '../components/common/Spinner';
import { fetchStats } from '../api/applicationApi';
import { getApiErrorMessage } from '../api/axiosInstance';
import { STATUSES } from '../utils/constants';

const STATUS_COLORS = {
  Wishlist: '#94a3b8',
  Applied: '#0ea5e9',
  Interview: '#f59e0b',
  Offer: '#10b981',
  Rejected: '#f43f5e',
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setStats(await fetchStats());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load analytics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const statusData = useMemo(() => {
    const counts = new Map((stats?.byStatus || []).map((item) => [item.status, item.count]));
    return STATUSES.map((status) => ({ status, count: counts.get(status) || 0 }));
  }, [stats]);

  const monthData = useMemo(() => (stats?.byMonth || []).map((item) => ({
    label: `${MONTH_NAMES[(item.month || 1) - 1]} ${item.year}`,
    count: item.count,
  })), [stats]);

  if (loading) return <Spinner label="Loading analytics..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats || !stats.totalApplications) {
    return (
      <section>
        <h1 className="mb-6 text-2xl font-bold text-slate-950">Analytics</h1>
        <EmptyState title="No analytics yet" message="Add applications to see status distribution, monthly trends, and your response rate." />
      </section>
    );
  }

  const responseRate = Number(stats.responseRate?.responseRate || 0).toFixed(1);

  return (
    <section>
      <h1 className="text-2xl font-bold text-slate-950">Analytics</h1>
      <p className="mt-1 text-sm text-slate-600">All figures come from the authenticated user's applications.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Total applications</p><p className="mt-2 text-3xl font-bold">{stats.totalApplications}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Responses received</p><p className="mt-2 text-3xl font-bold">{stats.responseRate?.responded || 0}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Response rate</p><p className="mt-2 text-3xl font-bold">{responseRate}%</p></div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="status-heading">
          <h2 id="status-heading" className="font-semibold text-slate-950">Applications by status</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" outerRadius={95} label>
                  {statusData.map((entry) => <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="month-heading">
          <h2 id="month-heading" className="font-semibold text-slate-950">Applications by month</h2>
          {monthData.length ? (
            <div className="mt-4 h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#0f766e" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="mt-4 text-sm text-slate-500">No monthly application data is available yet.</p>}
          <p className="mt-4 text-sm text-slate-600">Response rate counts Interview, Offer, and Rejected applications as responses.</p>
        </section>
      </div>
    </section>
  );
};

export default AnalyticsPage;
