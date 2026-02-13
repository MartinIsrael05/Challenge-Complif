'use client';

import Link from 'next/link';
import { useState } from 'react';
import formSchema from '@/data/business-form.schema.json';
import { DynamicForm } from '@/components/DynamicForm';
import { createBusiness } from '@/lib/api';
import { getAccessToken } from '@/lib/auth';
import { DynamicFieldSchema } from '@/types';

export default function CreateBusinessPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (payload: Record<string, unknown>) => {
    setMessage('');
    setError('');

    const token = getAccessToken();
    if (!token) {
      setError('You need to login first from dashboard.');
      return;
    }

    const normalizedPayload = {
      ...payload,
      country: String(payload.country ?? '').toUpperCase()
    };

    try {
      const response = await createBusiness(token, normalizedPayload);
      setMessage(`Business created with id ${response.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create business');
    }
  };

  return (
    <main className="page-shell">
      <header className="page-header">
        <h1>Create Business</h1>
        <p>Dynamic form rendered from external JSON schema.</p>
        <div className="top-actions">
          <Link href="/">Back to dashboard</Link>
        </div>
      </header>

      <section className="card">
        <DynamicForm
          schema={formSchema as DynamicFieldSchema[]}
          onSubmit={handleSubmit}
          submitLabel="Create"
        />
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}
