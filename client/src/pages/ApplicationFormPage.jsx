import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ApplicationForm from '../components/application/ApplicationForm';
import ErrorState from '../components/common/ErrorState';
import Spinner from '../components/common/Spinner';
import { createApplication, fetchApplication, updateApplication } from '../api/applicationApi';
import { getApiErrorMessage } from '../api/axiosInstance';
import { useApplications } from '../hooks/useApplications';

const ApplicationFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refresh } = useApplications();
  const [initialApplication, setInitialApplication] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchApplication(id)
      .then((application) => { if (!cancelled) setInitialApplication(application); })
      .catch((err) => { if (!cancelled) setError(getApiErrorMessage(err, 'Unable to load this application.')); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (id) await updateApplication(id, payload);
      else await createApplication(payload);
      if (typeof refresh === 'function') await refresh();
      navigate(id ? '/applications' : '/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save this application.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading application..." />;

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-950">{id ? 'Edit application' : 'Add application'}</h1>
        <p className="mt-1 text-sm text-slate-600">Track the role, dates, link, and compensation in one record.</p>
      </div>
      {error ? <div className="mb-4"><ErrorState message={error} /></div> : null}
      <ApplicationForm initialApplication={initialApplication} onSubmit={handleSubmit} submitting={submitting} submitLabel={id ? 'Save changes' : 'Create application'} />
    </section>
  );
};

export default ApplicationFormPage;
