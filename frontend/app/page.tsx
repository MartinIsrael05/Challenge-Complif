'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { AuthPanel } from '@/components/AuthPanel';
import { BusinessFilters } from '@/components/BusinessFilters';
import { BusinessTable } from '@/components/BusinessTable';
import { listBusinesses, parseUser } from '@/lib/api';
import { getAccessToken, getUser } from '@/lib/auth';
import { getSocket } from '@/lib/socket';
import { Business, BusinessFilters as FiltersType, User } from '@/types';

export default function DashboardPage() {
  const [token, setToken] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [filters, setFilters] = useState<FiltersType>({
    page: 1,
    limit: 10,
    name: '',
    status: '',
    country: ''
  });
  const [items, setItems] = useState<Business[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canRead = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    const storedToken = getAccessToken();
    const storedUser = parseUser(getUser());
    setToken(storedToken);
    setUser(storedUser);
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    setLoading(true);
    setError('');

    listBusinesses(token, filters)
      .then((response) => {
        if (cancelled) return;
        setItems(response.data);
        setTotalPages(response.pagination.totalPages || 1);
        setTotal(response.pagination.total);
      })
      .catch((fetchError) => {
        if (cancelled) return;
        setError(fetchError instanceof Error ? fetchError.message : 'Unable to load businesses');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters, token]);

  useEffect(() => {
    if (!token) return;

    const socket = getSocket();
    const handler = () => {
      listBusinesses(token, filters)
        .then((response) => {
          setItems(response.data);
          setTotalPages(response.pagination.totalPages || 1);
          setTotal(response.pagination.total);
        })
        .catch(() => undefined);
    };

    socket.on('business.status.changed', handler);

    return () => {
      socket.off('business.status.changed', handler);
    };
  }, [token, filters]);

  return (
    <main className="page-shell">
      <header className="page-header">
        <h1>Complif KYB Dashboard</h1>
        <p>Business onboarding monitor with live status updates.</p>
        <div className="top-actions">
          <Link href="/businesses/new">Create Business</Link>
          <Link href="/form-builder">Form Builder</Link>
        </div>
      </header>

      <AuthPanel token={token} user={user} onAuthChange={(nextToken, nextUser) => {
        setToken(nextToken);
        setUser(nextUser);
      }} />

      <section className="card">
        <h2>Filters</h2>
        <BusinessFilters filters={filters} onChange={setFilters} />
      </section>

      <section className="card">
        <h2>Businesses ({total})</h2>
        {!canRead ? <p className="error-text">Please login to access businesses.</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
        {loading ? <p>Loading...</p> : <BusinessTable items={items} />}
        <div className="pager">
          <button
            className="btn btn-secondary"
            disabled={filters.page <= 1}
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
          >
            Prev
          </button>
          <span>
            Page {filters.page} of {totalPages}
          </span>
          <button
            className="btn btn-secondary"
            disabled={filters.page >= totalPages}
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
          >
            Next
          </button>
        </div>
      </section>
    </main>
  );
}
