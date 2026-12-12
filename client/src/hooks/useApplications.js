import { useCallback, useEffect, useState } from 'react';
import {
  createApplication,
  deleteApplication,
  fetchApplication,
  fetchApplications,
  updateApplication,
  updateApplicationStatus,
} from '../api/applicationApi';
import { getApiErrorMessage } from '../api/axiosInstance';

export const useApplications = (initialParams = {}) => {
  const [applications, setApplications] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(initialParams.page || 1);
  const [limit] = useState(initialParams.limit || 20);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchApplications({ page, limit, ...params });
      setApplications(data.applications || []);
      setTotal(data.total || 0);
      setPage(data.page || page);
      setPages(data.pages || 1);
      return data;
    } catch (err) {
      const message = getApiErrorMessage(err, 'Unable to load applications.');
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    load({ page, limit, ...initialParams }).catch(() => {});
    // initialParams are intentionally treated as an initial query snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addApplication = useCallback(async (payload) => {
    const application = await createApplication(payload);
    await load();
    return application;
  }, [load]);

  const editApplication = useCallback(async (id, payload) => {
    const application = await updateApplication(id, payload);
    setApplications((current) => current.map((item) => (item._id === id ? application : item)));
    return application;
  }, []);

  const removeApplication = useCallback(async (id) => {
    await deleteApplication(id);
    await load();
  }, [load]);

  const changeStatus = useCallback(async (id, status) => {
    const previous = applications;
    setApplications((current) => current.map((item) => (item._id === id ? { ...item, status } : item)));
    try {
      const application = await updateApplicationStatus(id, status);
      setApplications((current) => current.map((item) => (item._id === id ? application : item)));
      return application;
    } catch (err) {
      setApplications(previous);
      throw err;
    }
  }, [applications]);

  return {
    applications,
    total,
    page,
    limit,
    pages,
    loading,
    error,
    setPage,
    load,
    refresh: () => load(),
    refetch: () => load(),
    fetchApplication,
    addApplication,
    editApplication,
    removeApplication,
    changeStatus,
  };
};

export default useApplications;
