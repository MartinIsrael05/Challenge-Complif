import { StatusTimelineEntry } from '@/types';
import { StatusBadge } from './StatusBadge';

export function Timeline({ entries }: { entries: StatusTimelineEntry[] }) {
  if (!entries.length) {
    return <p>No status transitions available.</p>;
  }

  return (
    <ul className="timeline">
      {entries.map((entry) => (
        <li key={entry.id}>
          <div className="timeline-marker" />
          <div className="timeline-content">
            <p>
              <StatusBadge status={entry.newStatus} />
            </p>
            <p className="timeline-date">{new Date(entry.changedAt).toLocaleString()}</p>
            <p>
              Changed by: {entry.changedBy?.email ?? 'system'}
              {entry.note ? ` | Note: ${entry.note}` : ''}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
