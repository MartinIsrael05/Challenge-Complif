'use client';

import Link from 'next/link';
import { Business } from '@/types';
import { StatusBadge } from './StatusBadge';

interface BusinessTableProps {
  items: Business[];
}

export function BusinessTable({ items }: BusinessTableProps) {
  if (!items.length) {
    return (
      <div className="empty-box">
        <p>No businesses found with current filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Country</th>
            <th>Industry</th>
            <th>Status</th>
            <th>Risk</th>
            <th>Created</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {items.map((business) => (
            <tr key={business.id}>
              <td>{business.name}</td>
              <td>{business.country}</td>
              <td>{business.industry}</td>
              <td>
                <StatusBadge status={business.status} />
              </td>
              <td>{business.riskScore}</td>
              <td>{new Date(business.createdAt).toLocaleDateString()}</td>
              <td>
                <Link href={`/businesses/${business.id}`} className="table-link">
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
