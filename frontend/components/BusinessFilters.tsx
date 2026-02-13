'use client';

import { BusinessFilters as BusinessFiltersType, BusinessStatus } from '@/types';

interface BusinessFiltersProps {
  filters: BusinessFiltersType;
  onChange: (filters: BusinessFiltersType) => void;
}

export function BusinessFilters({ filters, onChange }: BusinessFiltersProps) {
  const handleStatus = (status: string) => {
    onChange({ ...filters, page: 1, status: status as BusinessStatus | '' });
  };

  return (
    <div className="filter-grid">
      <input
        placeholder="Filter by business name"
        value={filters.name ?? ''}
        onChange={(event) => onChange({ ...filters, page: 1, name: event.target.value })}
      />
      <select
        value={filters.status ?? ''}
        onChange={(event) => handleStatus(event.target.value)}
      >
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="in_review">In review</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </select>
      <input
        placeholder="Country (e.g. AR)"
        maxLength={2}
        value={filters.country ?? ''}
        onChange={(event) =>
          onChange({
            ...filters,
            page: 1,
            country: event.target.value.toUpperCase()
          })
        }
      />
      <select
        value={filters.limit}
        onChange={(event) =>
          onChange({
            ...filters,
            page: 1,
            limit: Number(event.target.value)
          })
        }
      >
        <option value={10}>10 / page</option>
        <option value={20}>20 / page</option>
        <option value={50}>50 / page</option>
      </select>
    </div>
  );
}
