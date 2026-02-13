import { BusinessStatus } from '@/types';

const labelMap: Record<BusinessStatus, string> = {
  pending: 'Pending',
  in_review: 'In Review',
  approved: 'Approved',
  rejected: 'Rejected'
};

const classMap: Record<BusinessStatus, string> = {
  pending: 'badge badge-pending',
  in_review: 'badge badge-review',
  approved: 'badge badge-approved',
  rejected: 'badge badge-rejected'
};

export function StatusBadge({ status }: { status: BusinessStatus }) {
  return <span className={classMap[status]}>{labelMap[status]}</span>;
}
