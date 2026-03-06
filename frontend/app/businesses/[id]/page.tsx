'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { Timeline } from '@/components/Timeline';
import { getBusiness, updateBusinessStatus, uploadBusinessDocument, parseUser } from '@/lib/api';
import { getAccessToken, getUser } from '@/lib/auth';
import { BusinessDetail, User } from '@/types';

export default function BusinessDetailPage() {
  const params = useParams<{ id: string }>();
  const businessId = params.id;

  const [token, setToken] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<BusinessDetail | null>(null);
  const [status, setStatus] = useState('approved');
  const [note, setNote] = useState('');
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('tax_certificate');
  const [docUrl, setDocUrl] = useState('');
  const [docMimeType, setDocMimeType] = useState('application/pdf');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const selectedPdf = useMemo(
    () => data?.documents.find((doc) => doc.mimeType === 'application/pdf')?.url ?? '',
    [data?.documents]
  );

  const canManage = user?.role === 'admin';

  const refresh = async (authToken: string) => {
    const response = await getBusiness(authToken, businessId);
    setData(response);
    setStatus(response.status);
  };

  useEffect(() => {
    const authToken = getAccessToken();
    const authUser = parseUser(getUser());
    setToken(authToken);
    setUser(authUser);

    if (!authToken) return;
    refresh(authToken).catch((fetchError) => {
      setError(fetchError instanceof Error ? fetchError.message : 'Unable to load business');
    });
  }, [businessId]);

  const handleStatusUpdate = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError('');
    setMessage('');

    try {
      await updateBusinessStatus(token, businessId, status, note || undefined);
      await refresh(token);
      setMessage('Status updated successfully.');
      setNote('');
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update status');
    }
  };

  const handleDocumentUpload = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    setError('');
    setMessage('');

    try {
      await uploadBusinessDocument(token, businessId, {
        name: docName,
        documentType: docType,
        url: docUrl,
        mimeType: docMimeType
      });
      await refresh(token);
      setMessage('Document uploaded successfully.');
      setDocName('');
      setDocUrl('');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload document');
    }
  };

  return (
    <main className="page-shell">
      <header className="page-header">
        <h1>Business Detail</h1>
        <p>Track risk, status timeline, and supporting documents.</p>
        <div className="top-actions">
          <Link href="/">Back to dashboard</Link>
        </div>
      </header>

      {error ? <p className="error-text">{error}</p> : null}
      {message ? <p className="success-text">{message}</p> : null}

      {!data ? (
        <section className="card">Loading...</section>
      ) : (
        <>
          <section className="card">
            <h2>{data.name}</h2>
            <p>
              <strong>Status:</strong> <StatusBadge status={data.status} />
            </p>
            <p>
              <strong>Risk Score:</strong> {data.riskScore}
            </p>
            <p>
              <strong>Country:</strong> {data.country} | <strong>Industry:</strong> {data.industry}
            </p>
            <p>
              <strong>Tax ID:</strong> {data.taxId}
            </p>
          </section>

          <div className="grid-2">
            <section className="card">
              <h3>Status Timeline</h3>
              <Timeline entries={data.statusHistory} />
            </section>

            <section className="card">
              <h3>Documents</h3>
              {data.documents.length === 0 ? <p>No documents uploaded.</p> : null}
              <ul>
                {data.documents.map((doc) => (
                  <li key={doc.id}>
                    {doc.name} ({doc.documentType}) -{' '}
                    <a href={doc.url} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {selectedPdf ? (
            <section className="card">
              <h3>PDF Preview</h3>
              <iframe src={selectedPdf} className="preview-frame" title="PDF Preview" />
            </section>
          ) : null}

          {canManage ? (
            <div className="grid-2">
              <section className="card">
                <h3>Update Status</h3>
                <form onSubmit={handleStatusUpdate} className="dynamic-form">
                  <select value={status} onChange={(event) => setStatus(event.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="in_review">In review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Optional note"
                  />
                  <button className="btn" type="submit">
                    Save status
                  </button>
                </form>
              </section>

              <section className="card">
                <h3>Upload Document</h3>
                <form onSubmit={handleDocumentUpload} className="dynamic-form">
                  <input
                    value={docName}
                    onChange={(event) => setDocName(event.target.value)}
                    placeholder="Document name"
                    required
                  />
                  <select value={docType} onChange={(event) => setDocType(event.target.value)}>
                    <option value="incorporation_certificate">Incorporation certificate</option>
                    <option value="tax_certificate">Tax certificate</option>
                    <option value="insurance_policy">Insurance policy</option>
                    <option value="bank_statement">Bank statement</option>
                    <option value="shareholder_registry">Shareholder registry</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    value={docMimeType}
                    onChange={(event) => setDocMimeType(event.target.value)}
                    placeholder="Mime type"
                    required
                  />
                  <input
                    value={docUrl}
                    onChange={(event) => setDocUrl(event.target.value)}
                    placeholder="Document URL"
                    required
                  />
                  <button className="btn" type="submit">
                    Upload document
                  </button>
                </form>
              </section>
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}
