import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../common/Spinner';

const AuthLayout = () => {
  const { loading } = useAuth();
  if (loading) return <Spinner label="Loading InternTrack..." />;
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <Outlet />
    </main>
  );
};

export default AuthLayout;
